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

  // ../tmp/pf-build-phaser-shim-prrwLA/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-prrwLA/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/archivesData.ts
  var VOCAB_GLOSSARY = {
    hydrological: {
      id: "hydrological",
      term: "Hydrological",
      definition: "Relating to the movement, timing, and careful engineering of water\u2014such as using river tides, canals, and gates to irrigate crops.",
      realWorldLink: "Modern civil engineers still use tidal gates and wetland hydrology to protect coastal cities and farms."
    },
    trunk_gate: {
      id: "trunk_gate",
      term: "Trunk Gate (Sluice)",
      definition: "A hollow-log water gate built into an earthen dike with hanging doors on each end. Farmers raised or lowered it to let freshwater river tides flood or drain rice fields.",
      realWorldLink: "Designed in West Africa centuries ago, wooden trunk gates became the backbone of Carolina Lowcountry agriculture."
    },
    embankment: {
      id: "embankment",
      term: "Embankment / Dike",
      definition: "A sturdy raised wall of packed clay and earth built along rivers and marshes to hold back saltwater and divide wetlands into manageable growing fields.",
      realWorldLink: "Many historic Lowcountry embankments built by enslaved engineers are still visible in South Carolina and Georgia wildlife refuges today."
    },
    mutual_aid: {
      id: "mutual_aid",
      term: "Mutual Aid",
      definition: "People voluntarily sharing food, shelter, knowledge, and protection with one another so the whole community can survive and thrive together.",
      realWorldLink: "From shipmate bonds to vigilance committees, mutual aid laid the foundation for neighborhood cooperatives and community support networks today."
    },
    primary_source: {
      id: "primary_source",
      term: "Primary Source",
      definition: "An original record created during the historical period being studied\u2014such as a ledger, map, letter, woven basket, or eyewitness testimony.",
      realWorldLink: "Museum curators and historians examine primary sources closely before writing exhibition plaques so stories stay grounded in evidence."
    },
    gullah_geechee: {
      id: "gullah_geechee",
      term: "Gullah Geechee",
      definition: "A vibrant African American culture and Creole language developed by enslaved West and Central Africans and their descendants along the Sea Islands of South Carolina, Georgia, North Carolina, and Florida.",
      realWorldLink: "The Gullah Geechee Cultural Heritage Corridor is a federally recognized National Heritage Area preserving living traditions, foodways, and art."
    },
    fanner_basket: {
      id: "fanner_basket",
      term: "Fanner Basket",
      definition: "A wide, flat coiled sweetgrass basket used to toss threshed rice into the breeze so the light husks blow away while the heavy grain falls back in.",
      realWorldLink: "Descended from West African shukublay baskets, Lowcountry sweetgrass basketry is passed down across generations and exhibited in museums worldwide."
    },
    maroon: {
      id: "maroon",
      term: "Maroon Community",
      definition: "A self-liberated community formed by people who escaped enslavement and built independent settlements in wetlands, swamps, mountains, or forests.",
      realWorldLink: "Archaeologists studying the Great Dismal Swamp have uncovered tools, ceramics, and timber cabins showing decades of organized Maroon life."
    },
    self_liberation: {
      id: "self_liberation",
      term: "Self-Liberation",
      definition: "Taking direct, courageous action to claim one\u2019s own freedom\u2014whether by escaping to Maroon sanctuaries, navigating secret routes, or organizing collective resistance.",
      realWorldLink: 'Historians use "self-liberation" to highlight the agency, planning, and leadership of people who freed themselves.'
    },
    archival_ledger: {
      id: "archival_ledger",
      term: "Archival Ledger",
      definition: "A bound record book used to track accounts, journeys, supplies, or passengers. In abolitionist networks, ledgers often used coded merchant terms to keep travelers safe.",
      realWorldLink: "Archivists preserve fragile ledgers in climate-controlled vaults and transcribe them so families and students can research history."
    },
    oral_tradition: {
      id: "oral_tradition",
      term: "Oral Tradition",
      definition: "History, songs, proverbs, and practical knowledge preserved and passed from generation to generation through spoken stories, music, and craft.",
      realWorldLink: "When written records were denied or destroyed, oral tradition preserved family lineages, work songs, and cultural memory."
    },
    vigilance_committee: {
      id: "vigilance_committee",
      term: "Vigilance Committee",
      definition: "An organized local network of Black and allied abolitionists who funded safe houses, provided clothing and legal aid, and guarded freedom seekers traveling north.",
      realWorldLink: "Vigilance committees kept careful financial records and coordinated across cities like Philadelphia, Boston, and New York."
    }
  };
  var HISTORICAL_NODES = [
    {
      id: "west_africa_rice",
      title: "West African Rice Coast",
      shortTitle: "West African\nRice Coast",
      era: "era1",
      eraLabel: "Era I \xB7 Origins & Crossing",
      years: "c. 1500s\u20131700s",
      region: "Senegambia to Sierra Leone",
      spriteKey: "node_west_africa",
      spritePath: "assets/sprites/node_west_africa.png",
      nx: 0.83,
      ny: 0.64,
      catalogNumber: "ARC-1680-WA",
      primarySourceQuote: "\u201CAlong the tidal estuaries, villagers construct earthen bunds and hollowed wooden sluices that admit fresh river water at high tide and release brackish water with remarkable precision.\u201D",
      primarySourceCitation: "Coastal Agricultural Survey, Senegambia Estuary Archive (Composite Primary Observation)",
      contextParagraphs: [
        "Long before the Transatlantic slave trade began, communities along the West African Rice Coast domesticated African rice (Oryza glaberrima) and perfected [[hydrological|hydrological]] wetland farming across mangrove estuaries and river floodplains.",
        "Farmers engineered clay [[embankment|embankments]] to hold back salty ocean water and carved wooden [[trunk_gate|trunk gates]] to control freshwater tides. When European planters later targeted this exact region for enslaved labor, they sought not just physical work, but centuries of specialized agricultural science."
      ],
      featuredVocabIds: ["hydrological", "embankment", "trunk_gate", "primary_source"],
      puzzleType: "field_notes",
      puzzleTitle: "Primary Source Field Notes: Match the Innovation",
      puzzleInstructions: "Review the archival field notes below and identify the agricultural purpose of each West African engineering practice.",
      questions: [
        {
          id: "wa_q1",
          prompt: "1. Packed clay embankments (bunds) built along coastal mangrove rivers:",
          choices: [
            { id: "salt", label: "Block saltwater tides & enclose fertile fields" },
            { id: "shade", label: "Provide shade for livestock herds" },
            { id: "roads", label: "Serve only as stone trade highways" }
          ],
          correctChoiceId: "salt",
          explanation: "Correct! Clay embankments kept salty ocean water out while trapping rain and freshwater river silt inside the rice paddies."
        },
        {
          id: "wa_q2",
          prompt: "2. Hollowed-out palm or timber sluice pipes set through the earthen wall:",
          choices: [
            { id: "music", label: "Amplify drum signals across villages" },
            { id: "water", label: "Regulate exact water depth as tides rise and fall" },
            { id: "grain", label: "Store harvested grain underground" }
          ],
          correctChoiceId: "water",
          explanation: "Well reasoned! Wooden sluice pipes allowed farmers to flood fields to suppress weeds and drain them cleanly before harvest."
        },
        {
          id: "wa_q3",
          prompt: "3. Selecting diverse rice seed varieties for upland hills and lowland swamps:",
          choices: [
            { id: "resilience", label: "Protect harvests against drought and flooding" },
            { id: "dye", label: "Produce blue indigo pigment from rice stalks" },
            { id: "single", label: "Restrict farming to one season every five years" }
          ],
          correctChoiceId: "resilience",
          explanation: "Preserved! Planting multiple adapted rice varieties created food security across changing rainfall patterns."
        }
      ],
      unlocks: ["middle_passage", "carolina_rice"],
      preservationNote: "Documented indigenous West African wetland agronomy and tidal engineering traditions that later transformed Atlantic agriculture.",
      realWorldConnection: "Historians cross-check botanical records, linguistic terms, and colonial advertisements to prove how African knowledge shaped American farming."
    },
    {
      id: "middle_passage",
      title: "Middle Passage Survival & Mutual Aid",
      shortTitle: "Middle Passage\nMutual Aid",
      era: "era1",
      eraLabel: "Era I \xB7 Origins & Crossing",
      years: "1600s\u20131807",
      region: "Atlantic Crossing",
      spriteKey: "node_compass",
      spritePath: "assets/sprites/node_compass.png",
      nx: 0.56,
      ny: 0.48,
      catalogNumber: "ARC-1739-MP",
      primarySourceQuote: "\u201CThose who survived the crossing called one another shipmate\u2014a bond held as sacred as kinship\u2014sharing whispered songs, remembered names, and grains braided into hair for the unknown shore.\u201D",
      primarySourceCitation: "Atlantic Maritime Oral & Archival Testimony Collection",
      contextParagraphs: [
        "The Transatlantic system reduced human lives to ledger entries and brutal maritime economics. Yet even inside the darkest passages of history, enslaved Africans forged extraordinary networks of [[mutual_aid|mutual aid]] and cultural survival.",
        "Across different West and Central African languages, captives created new kinship bonds\u2014known in various ports as shipmates or malungo\u2014and carried memory through [[oral_tradition|oral tradition]], polyrhythmic cadence, and heirloom seeds concealed for planting upon arrival."
      ],
      featuredVocabIds: ["mutual_aid", "oral_tradition", "primary_source"],
      puzzleType: "witness_ledger",
      puzzleTitle: "Archival Witness Classification",
      puzzleInstructions: "Examine each preserved testimony and classify the form of resilience it records for the museum catalog.",
      questions: [
        {
          id: "mp_q1",
          prompt: "1. Captives from different regions pledging lifelong \u201Cshipmate\u201D kinship to care for one another\u2019s children:",
          choices: [
            { id: "kinship", label: "Chosen Kinship & Mutual-Aid Network" },
            { id: "trade", label: "Mercantile Shipping Contract" },
            { id: "tax", label: "Port Customs Tariff" }
          ],
          correctChoiceId: "kinship",
          explanation: "Correct. Shipmate bonds created durable families and mutual-aid communities across plantations and ports."
        },
        {
          id: "mp_q2",
          prompt: "2. Braiding rice, okra, and sesame seeds into hair before forced embarkation:",
          choices: [
            { id: "decoration", label: "Purely ceremonial shipboard attire" },
            { id: "agri", label: "Botanical Preservation & Food Sovereignty" },
            { id: "currency", label: "Coinage minted by shipping companies" }
          ],
          correctChoiceId: "agri",
          explanation: "Accurate! Oral histories across the Americas preserve accounts of women braiding seeds into hair to carry nourishment and ancestral crops."
        },
        {
          id: "mp_q3",
          prompt: "3. Preserving call-and-response melodies and shared proverbs across language barriers:",
          choices: [
            { id: "culture", label: "Cultural Memory & Communal Solidarity" },
            { id: "census", label: "Colonial Census Accounting" },
            { id: "navigation", label: "European Compass Calibration" }
          ],
          correctChoiceId: "culture",
          explanation: "Preserved! Shared rhythms and call-and-response forms became a bridge across languages and a cornerstone of Black American music."
        }
      ],
      unlocks: ["gullah_geechee", "maroon_communities"],
      preservationNote: "Cataloged how shipmate kinship, botanical memory, and oral tradition sustained human dignity across the Atlantic crossing.",
      realWorldConnection: "Curators pair cold shipping ledgers with oral histories and descendant testimony so exhibitions honor human lives rather than only numbers."
    },
    {
      id: "carolina_rice",
      title: "Carolina Lowcountry Hydrological Rice Cultivation",
      shortTitle: "Carolina\nRice Hydrology",
      era: "era2",
      eraLabel: "Era II \xB7 Lowcountry Genius & Sanctuary",
      years: "1700s\u20131830s",
      region: "South Carolina & Georgia Lowcountry",
      spriteKey: "node_rice",
      spritePath: "assets/sprites/node_rice.png",
      nx: 0.14,
      ny: 0.68,
      catalogNumber: "ARC-1765-LC",
      primarySourceQuote: "\u201CBy opening the wooden trunk at the turn of the freshwater tide, the field is bathed to the exact inch; at ebb tide the hinged gate closes itself against the returning salt.\u201D",
      primarySourceCitation: "Lowcountry Tidal Plantation Engineering Memorandum, c. 1780s",
      contextParagraphs: [
        "In the coastal rivers of South Carolina and Georgia, enslaved West African engineers transformed tangled cypress swamps into one of the most profitable agricultural economies in North America through [[hydrological|hydrological]] mastery.",
        "Using river tides that push lighter freshwater upstream above heavier ocean saltwater, engineers built miles of [[embankment|embankments]], canals, and automatic [[trunk_gate|trunk gates]]. This African-origin water system generated vast regional wealth while also shaping the task-labor system that gave Lowcountry communities space to sustain cultural traditions."
      ],
      featuredVocabIds: ["hydrological", "trunk_gate", "embankment"],
      puzzleType: "hydrological",
      puzzleTitle: "Hydrological Rice-Farming Diagram",
      puzzleInstructions: "Inspect the tidal cross-section diagram below and calibrate all 4 stages of the West African-engineered Lowcountry rice water system.",
      questions: [
        {
          id: "cr_q1",
          prompt: "Stage 1 \xB7 Outer River Wall: What stops salty ocean surges from ruining the rice field?",
          choices: [
            { id: "dike", label: "Packed Clay Embankment (Dike)" },
            { id: "fence", label: "Open Wooden Picket Fence" },
            { id: "sail", label: "Canvas Windbreak Sail" }
          ],
          correctChoiceId: "dike",
          explanation: "Stage 1 locked! The packed clay embankment shields the low-lying rice field from brackish saltwater."
        },
        {
          id: "cr_q2",
          prompt: "Stage 2 \xB7 High Freshwater Tide: How do engineers admit river water into the paddy without breaking the bank?",
          choices: [
            { id: "buckets", label: "Hand-carrying water across the entire marsh" },
            { id: "trunk", label: "Lift the River-Side Hollow-Log Trunk Gate" },
            { id: "cut", label: "Dig away the outer clay embankment" }
          ],
          correctChoiceId: "trunk",
          explanation: "Stage 2 active! Raising the wooden trunk gate lets rising freshwater glide cleanly into the canals."
        },
        {
          id: "cr_q3",
          prompt: "Stage 3 \xB7 Weed Control & Nourishment: Why is the field flooded to a shallow depth after seedlings sprout?",
          choices: [
            { id: "weeds", label: "Drowns dry-land weeds while aquatic rice thrives" },
            { id: "freeze", label: "Freezes the soil solid in summer" },
            { id: "salt", label: "Adds ocean salt to cure the grain early" }
          ],
          correctChoiceId: "weeds",
          explanation: "Stage 3 calibrated! Controlled flooding suppresses competing weeds and deposits nutrient-rich river silt."
        },
        {
          id: "cr_q4",
          prompt: "Stage 4 \xB7 Low Tide Drainage: How is the field dried out just before harvest?",
          choices: [
            { id: "drain", label: "Open the Field-Side Gate at Low Tide to Drain" },
            { id: "pump", label: "Wait six months for evaporation alone" },
            { id: "dam", label: "Seal both gates permanently shut" }
          ],
          correctChoiceId: "drain",
          explanation: "Hydrological system complete! Opening the inner gate at low tide drains the field smoothly by gravity alone."
        }
      ],
      unlocks: ["gullah_geechee"],
      preservationNote: "Reconstructed the 4-stage tidal trunk-gate hydrology pioneered by enslaved West African engineers in the Carolina Lowcountry.",
      realWorldConnection: "Museum educators use interactive flow diagrams like this to show students that enslaved workers were skilled engineers and scientists."
    },
    {
      id: "gullah_geechee",
      title: "Gullah Geechee Language, Music & Craft",
      shortTitle: "Gullah Geechee\nCraft & Voice",
      era: "era2",
      eraLabel: "Era II \xB7 Lowcountry Genius & Sanctuary",
      years: "1700s\u2013Present",
      region: "Sea Islands Cultural Corridor",
      spriteKey: "node_basket",
      spritePath: "assets/sprites/node_basket.png",
      nx: 0.33,
      ny: 0.77,
      catalogNumber: "ARC-1812-GG",
      primarySourceQuote: "\u201CCoiled tight from marsh sweetgrass, palmetto, and pine needle, the wide fanner basket carries both the grain of the harvest and the rhythm of our ancestors\u2019 hands.\u201D",
      primarySourceCitation: "Sea Islands Living Heritage Oral Archive",
      contextParagraphs: [
        "On the coastal Sea Islands stretching from North Carolina to Florida, [[gullah_geechee|Gullah Geechee]] communities preserved an extraordinary tapestry of West and Central African heritage\u2014blending languages into a rich Creole tongue, sustaining ring-shout spirituals, and mastering indigo dyeing and sweetgrass basketry.",
        "Artisans coiled marsh sweetgrass into wide [[fanner_basket|fanner baskets]] directly descended from West African shukublay baskets, while [[oral_tradition|oral tradition]] and praise-house music nurtured collective strength across generations."
      ],
      featuredVocabIds: ["gullah_geechee", "fanner_basket", "oral_tradition"],
      puzzleType: "cultural_match",
      puzzleTitle: "Cultural Continuity Archive: Link Craft to Heritage",
      puzzleInstructions: "Connect each Gullah Geechee artifact or practice to its historical role in community life and cultural preservation.",
      questions: [
        {
          id: "gg_q1",
          prompt: "1. Wide coiled sweetgrass fanner basket:",
          choices: [
            { id: "winnow", label: "Winnowing rice husks in the coastal breeze" },
            { id: "anchor", label: "Weighing down iron ship anchors" },
            { id: "roof", label: "Thatching lighthouse domes" }
          ],
          correctChoiceId: "winnow",
          explanation: "Correct! Tossing rice in a flat fanner basket separated chaff from grain and remains an iconic living art form."
        },
        {
          id: "gg_q2",
          prompt: "2. The Ring Shout (counter-clockwise sacred circle with handclaps and stick rhythms):",
          choices: [
            { id: "dance", label: "Preserved African polyrhythm & communal worship" },
            { id: "auction", label: "A colonial harbor bell schedule" },
            { id: "map", label: "A surveying tool for timber roads" }
          ],
          correctChoiceId: "dance",
          explanation: "Preserved! The Ring Shout maintained ancestral rhythm and spiritual unity, influencing gospel, jazz, and blues."
        },
        {
          id: "gg_q3",
          prompt: "3. Gullah Creole grammar and vocabulary (blending West African syntax with English):",
          choices: [
            { id: "lang", label: "Unified people from diverse African nations into one voice" },
            { id: "code", label: "Written only by European governors" },
            { id: "extinct", label: "Disappeared completely before 1750" }
          ],
          correctChoiceId: "lang",
          explanation: "Well documented! Gullah Geechee remains a proud living language and cultural identity today."
        }
      ],
      unlocks: ["underground_ledger"],
      preservationNote: "Preserved primary connections between West African craft lineages and living Gullah Geechee language, music, and sweetgrass artistry.",
      realWorldConnection: "Living-history museums collaborate directly with Gullah Geechee tradition-bearers so communities tell their own stories."
    },
    {
      id: "maroon_communities",
      title: "Self-Liberated Maroon Communities",
      shortTitle: "Maroon\nSanctuaries",
      era: "era2",
      eraLabel: "Era II \xB7 Lowcountry Genius & Sanctuary",
      years: "1600s\u20131860s",
      region: "Great Dismal Swamp & Coastal Wetlands",
      spriteKey: "node_maroon",
      spritePath: "assets/sprites/node_maroon.png",
      nx: 0.21,
      ny: 0.49,
      catalogNumber: "ARC-1824-MR",
      primarySourceQuote: "\u201CDeep within the cypress hammocks where no patrol horse can pass, families raise cabins on high peat islands, tend hidden gardens, and live by their own counsel.\u201D",
      primarySourceCitation: "Great Dismal Swamp Historical & Archaeological Field Report",
      contextParagraphs: [
        "Across the Americas\u2014and deep inside North America\u2019s Great Dismal Swamp along the Virginia\u2013North Carolina border\u2014self-liberated people established [[maroon|Maroon communities]] that endured for generations.",
        "Through deep ecological knowledge and [[self_liberation|self-liberation]], Maroon residents transformed landscapes outsiders feared into autonomous sanctuaries. They built elevated timber shelters, carved cypress shingles for discreet trade, and shared [[mutual_aid|mutual aid]] with nearby enslaved communities and freedom seekers."
      ],
      featuredVocabIds: ["maroon", "self_liberation", "mutual_aid"],
      puzzleType: "sanctuary_survey",
      puzzleTitle: "Sanctuary Geography Survey",
      puzzleInstructions: "Survey 3 archaeological features of a Great Dismal Swamp Maroon settlement to document how geography enabled self-determination.",
      questions: [
        {
          id: "mr_q1",
          prompt: '1. Elevated dry "mesic" islands deep inside dense cypress wetlands:',
          choices: [
            { id: "defense", label: "Natural defense against patrols & dry ground for cabins" },
            { id: "port", label: "Deep-water docks for ocean warships" },
            { id: "mine", label: "Open-pit marble quarries" }
          ],
          correctChoiceId: "defense",
          explanation: "Correct! Archaeologists found post-holes and hearth sites on remote high-ground islands inaccessible to mounted patrols."
        },
        {
          id: "mr_q2",
          prompt: "2. Hand-split cypress shingles and medicinal herbs traded quietly at swamp edges:",
          choices: [
            { id: "economy", label: "Sustained an independent cooperative economy for tools & salt" },
            { id: "tax", label: "Paid royal duties to European crowns" },
            { id: "waste", label: "Discarded as unusable brush" }
          ],
          correctChoiceId: "economy",
          explanation: "Accurate! Maroon artisans exchanged hand-crafted timber goods for iron tools, cloth, and vital supplies."
        },
        {
          id: "mr_q3",
          prompt: "3. Secret canoe channels and lantern signals guiding newcomers through the marsh:",
          choices: [
            { id: "sanctuary", label: "Connected Maroon communities to wider freedom networks" },
            { id: "tour", label: "Marked public stagecoach turnpikes" },
            { id: "canal", label: "Drained the entire swamp dry" }
          ],
          correctChoiceId: "sanctuary",
          explanation: "Preserved! The Great Dismal Swamp served both as permanent home and as a vital sanctuary waypoint along freedom routes."
        }
      ],
      unlocks: ["underground_ledger"],
      preservationNote: "Recorded how Maroon communities combined wetland ecology, craftsmanship, and cooperative governance to sustain self-liberation.",
      realWorldConnection: "Modern wetland archaeology combines soil mapping, oral history, and artifact analysis to uncover communities left out of official maps."
    },
    {
      id: "underground_ledger",
      title: "Underground Railroad Ledger & Coded Networks",
      shortTitle: "Coded Ledger &\nFreedom Network",
      era: "era3",
      eraLabel: "Era III \xB7 Coded Networks & Living Archive",
      years: "1830s\u20131865",
      region: "Mid-Atlantic & Northern Corridor",
      spriteKey: "node_ledger",
      spritePath: "assets/sprites/node_ledger.png",
      nx: 0.34,
      ny: 0.25,
      catalogNumber: "ARC-1854-UR",
      primarySourceQuote: "\u201CReceived by evening steamboat: two \u2018large bales of wool\u2019 and one \u2018small parcel\u2019 from the Southern Depot; forwarded safely to the North Star station with provisions and winter coats.\u201D",
      primarySourceCitation: "Vigilance Committee Coded Dispatch Ledger, c. 1854",
      contextParagraphs: [
        "As freedom seekers journeyed north by river, rail, and footpath, [[vigilance_committee|vigilance committees]] coordinated a vast [[mutual_aid|mutual-aid]] network. Because open lists could endanger travelers, stationmasters kept each [[archival_ledger|archival ledger]] in disguised merchant language.",
        "Alongside written codes, [[oral_tradition|oral tradition]] celebrated geometric textile and quilt motifs\u2014like the North Star, Crossroads, and Log Cabin\u2014as memorable visual emblems teaching navigation, readiness, and safe harbor."
      ],
      featuredVocabIds: ["archival_ledger", "vigilance_committee", "oral_tradition", "mutual_aid"],
      puzzleType: "textile_ledger",
      puzzleTitle: "Textile Motif & Encrypted Ledger Decoder",
      puzzleInstructions: "Decode both the symbolic textile motifs and the encrypted merchant ledger entries to reconstruct the safe-route dispatch.",
      questions: [
        {
          id: "ur_q1",
          prompt: "Textile Motif A \xB7 Eight-Pointed \u201CNorth Star\u201D Quilt Block:",
          visualType: "textile_star",
          visualCaption: "Geometric indigo & gold compass star stitched on linen",
          choices: [
            { id: "north", label: "Follow the North Star (Polaris) toward northern freedom" },
            { id: "harvest", label: "Signal the start of autumn tobacco planting" },
            { id: "storm", label: "Warn fishing boats of winter ice" }
          ],
          correctChoiceId: "north",
          explanation: "Decoded! The North Star motif symbolizes celestial navigation north by night."
        },
        {
          id: "ur_q2",
          prompt: "Textile Motif B \xB7 \u201CLog Cabin\u201D Block with Indigo/Gold Center Square:",
          visualType: "textile_cabin",
          visualCaption: "Concentric framed strips surrounding a warm hearth center",
          choices: [
            { id: "safe", label: "Marks a welcoming safe house and shelter along the route" },
            { id: "bridge", label: "Indicates a collapsed river ferry" },
            { id: "market", label: "Advertises a town lumber auction" }
          ],
          correctChoiceId: "safe",
          explanation: "Decoded! In oral tradition, the Log Cabin motif represented hearth, shelter, and a trusted safe-house station."
        },
        {
          id: "ur_q3",
          prompt: "Ledger Entry #42 \xB7 \u201CForwarded 3 \u2018parcels of hardware\u2019 by night \u2018conductor\u2019 to \u2018Station B\u2019\u201D:",
          visualType: "ledger_entry",
          visualCaption: "Ink ledger line \xB7 14 Nov 1854 \xB7 Vigilance Account Book",
          choices: [
            { id: "travelers", label: "3 freedom seekers guided by an escort to the next safe house" },
            { id: "iron", label: "A commercial shipment of iron plows to a foundry" },
            { id: "mail", label: "Three sealed letters sent to a colonial governor" }
          ],
          correctChoiceId: "travelers",
          explanation: "Ledger decoded! Merchant words like \u201Cparcels,\u201D \u201Cbales,\u201D and \u201Cconductors\u201D protected freedom seekers\u2019 identities in written correspondence."
        },
        {
          id: "ur_q4",
          prompt: "Textile Motif C \xB7 \u201CCrossroads\u201D Diamond Pattern:",
          visualType: "textile_crossroads",
          visualCaption: "Four intersecting indigo triangles meeting at a central junction",
          choices: [
            { id: "hub", label: "A major junction city where routes split toward Canada or coastal sanctuaries" },
            { id: "anchor", label: "A deep-sea fishing boundary" },
            { id: "clock", label: "A sundial pattern for noon bells" }
          ],
          correctChoiceId: "hub",
          explanation: "Archive complete! The Crossroads emblem represented major meeting hubs where vigilance committees coordinated onward travel."
        }
      ],
      unlocks: [],
      preservationNote: "Decoded symbolic textile traditions and encrypted vigilance-committee merchant ledgers documenting collective mutual-aid routes.",
      realWorldConnection: "Real archivists like William Still secretly preserved detailed freedom-seeker ledgers so separated families could reunite after emancipation."
    }
  ];
  var ROUTE_CONNECTIONS = [
    {
      from: "west_africa_rice",
      to: "middle_passage",
      label: "Atlantic Crossing & Seed Memory",
      curveOffset: -42
    },
    {
      from: "west_africa_rice",
      to: "carolina_rice",
      label: "Hydrological Rice Engineering",
      curveOffset: 68
    },
    {
      from: "middle_passage",
      to: "gullah_geechee",
      label: "Shipmate Kinship & Oral Tradition",
      curveOffset: 38
    },
    {
      from: "middle_passage",
      to: "maroon_communities",
      label: "Self-Liberation & Sanctuary",
      curveOffset: -36
    },
    {
      from: "carolina_rice",
      to: "gullah_geechee",
      label: "Lowcountry Heritage Corridor",
      curveOffset: 16
    },
    {
      from: "gullah_geechee",
      to: "underground_ledger",
      label: "Coastal Mutual-Aid Network",
      curveOffset: 44
    },
    {
      from: "maroon_communities",
      to: "underground_ledger",
      label: "Swamp Waypoints to Northern Routes",
      curveOffset: -24
    }
  ];
  var TUTORIAL_STEPS = [
    {
      title: "Welcome, Public-History Curator",
      body: "Your mission is to investigate primary sources across this Crisis Timeline Map\u2014documenting how enslaved and self-liberated Africans preserved agricultural science, language, craft, and mutual-aid networks.",
      focusNodeId: "west_africa_rice"
    },
    {
      title: "Archival Glow & Connected Routes",
      body: "Notice the warm sepia-gold glow around the West African Rice Coast medallion. Hovering or tapping any unlocked medallion illuminates its connected cultural-preservation routes across the Atlantic.",
      focusNodeId: "west_africa_rice"
    },
    {
      title: "Plain-Language Vocabulary & Timeline",
      body: "Inside every record, underlined indigo terms open plain-language K\u201312 definitions. Use the Crisis Timeline bar at the bottom anytime to filter Eras I, II, and III.",
      focusNodeId: "west_africa_rice"
    },
    {
      title: "Investigate Your First Record",
      body: "Click or tap the glowing West African Rice Coast medallion on the right side of the map to open your first Primary Source Record and begin unlocking the archive.",
      focusNodeId: "west_africa_rice"
    }
  ];
  var WIZARD_GUIDES = {
    hydrological: {
      id: "hydrological",
      eyebrow: "New System \xB7 Hydrological Engineering",
      title: "How Tidal Rice Hydrology Works",
      intro: "Before solving this diagram, here is how West African engineers harnessed ocean tides to grow freshwater rice:",
      steps: [
        "1. River vs. Ocean: Twice a day, rising ocean tides push lighter freshwater upstream along coastal rivers.",
        "2. Clay Embankment: A sturdy earthen wall surrounds the rice field so salty water cannot flood the crops.",
        "3. Trunk Gate (Sluice): A hollow wooden tunnel with hinged doors lets freshwater flow in at high tide and drain out at low tide."
      ],
      realWorldNote: "Real-World Museum Skill: Curators build visual system diagrams to make complex historical engineering clear for students and families."
    },
    textile_ledger: {
      id: "textile_ledger",
      eyebrow: "New System \xB7 Archival Decoding",
      title: "Decoding Hidden Motifs & Encrypted Ledgers",
      intro: "Freedom networks protected travelers by combining visual symbolism with disguised business writing:",
      steps: [
        "1. Visual Textile Motifs: Geometric patterns like the North Star, Log Cabin, and Crossroads helped pass along navigation and safe-house concepts in oral tradition.",
        "2. Coded Merchant Ledgers: Abolitionist stationmasters wrote words like \u201Cparcels,\u201D \u201Cbales,\u201D and \u201Cconductors\u201D instead of names so seized books would not expose families.",
        "3. Your Task: Inspect each visual swatch or ledger excerpt and choose the plain-language historical meaning."
      ],
      realWorldNote: "Real-World Museum Skill: Archivists cross-reference coded diaries with newspaper notices and descendant stories to verify safe-house networks."
    },
    curator_folio: {
      id: "curator_folio",
      eyebrow: "New System \xB7 Curator\u2019s Folio",
      title: "Artifact Preserved in Your Museum Archive!",
      intro: "You just cataloged your first Primary Source Record! Here is how your Curator\u2019s Folio tracks your exhibition:",
      steps: [
        "1. Catalog Numbers: Every preserved record receives a real-style museum catalog ID (like ARC-1680-WA) so researchers can cite it.",
        "2. Unlocking Routes: Completing an archive illuminates and unlocks adjacent historical nodes along the Crisis Timeline Map.",
        "3. Exhibition Goal: Preserve all 6 interconnected archives to complete the full Archives of Resilience exhibition."
      ],
      realWorldNote: "Real-World Museum Skill: Public historians organize artifacts into connected themes so visitors see how past resilience shapes our world today."
    }
  };
  function getNodeById(id) {
    const found = HISTORICAL_NODES.find((n) => n.id === id);
    if (!found) {
      throw new Error(`Unknown node id: ${id}`);
    }
    return found;
  }

  // src/scenes/MapScene.ts
  var MapScene = class extends import_phaser.default.Scene {
    store;
    audio;
    mapImage;
    routeGraphics;
    glowGraphics;
    routeLabels = [];
    nodeVisuals = /* @__PURE__ */ new Map();
    dustMotes = [];
    mapRect = { x: 0, y: 0, width: 1280, height: 720 };
    elapsedTime = 0;
    resizeHandler;
    storeChangeHandler;
    nodeCompletedHandler;
    constructor(store, audio) {
      super({ key: "MapScene" });
      if (store) this.store = store;
      if (audio) this.audio = audio;
    }
    init(data) {
      if (data?.store) this.store = data.store;
      if (data?.audio) this.audio = data.audio;
      this.elapsedTime = 0;
      this.nodeVisuals.clear();
      this.routeLabels = [];
      this.dustMotes = [];
    }
    preload() {
      if (!this.textures.exists("archival_map")) {
        this.load.image("archival_map", "assets/backgrounds/archival_map.png");
      }
      for (const node of HISTORICAL_NODES) {
        if (!this.textures.exists(node.spriteKey)) {
          this.load.image(node.spriteKey, node.spritePath);
        }
      }
    }
    create() {
      this.cameras.main.setBackgroundColor("#2b2218");
      this.mapImage = this.add.image(0, 0, "archival_map").setOrigin(0.5, 0.5);
      this.routeGraphics = this.add.graphics();
      this.glowGraphics = this.add.graphics();
      for (let i = 0; i < 24; i++) {
        const dot = this.add.circle(
          Math.random() * this.scale.width,
          Math.random() * this.scale.height,
          1.2 + Math.random() * 1.8,
          16244644,
          0.2
        );
        this.dustMotes.push({
          dot,
          vx: (Math.random() - 0.5) * 9,
          vy: -3 - Math.random() * 6,
          baseAlpha: 0.12 + Math.random() * 0.2,
          phase: Math.random() * Math.PI * 2
        });
      }
      for (const node of HISTORICAL_NODES) {
        const container = this.add.container(0, 0);
        const outerHalo = this.add.circle(0, 0, 56, 14726231, 0);
        const glowRing = this.add.circle(0, 0, 44, 15911275, 0);
        glowRing.setStrokeStyle(2.5, 14726231, 0.7);
        const sprite = this.add.image(0, 0, node.spriteKey).setOrigin(0.5, 0.5);
        const sealCircle = this.add.circle(0, 0, 12, 2972227, 1).setStrokeStyle(2, 15913339, 1);
        const sealCheck = this.add.text(0, 0, "\u2713", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#fdf6e6"
        }).setOrigin(0.5, 0.5);
        const sealBadge = this.add.container(28, -26, [sealCircle, sealCheck]);
        sealBadge.setVisible(false);
        const labelText = this.add.text(0, 48, node.shortTitle, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#fdf6e6",
          align: "center",
          lineSpacing: -1
        }).setOrigin(0.5, 0);
        const padX = 12;
        const padY = 5;
        const labelBg = this.add.rectangle(
          0,
          48 + labelText.height / 2,
          labelText.width + padX * 2,
          labelText.height + padY * 2,
          2044754,
          0.9
        ).setStrokeStyle(1.2, 13936202, 0.85);
        container.add([outerHalo, glowRing, sprite, sealBadge, labelBg, labelText]);
        const hitRadius = 46;
        container.setInteractive(
          new import_phaser.default.Geom.Circle(0, 0, hitRadius),
          import_phaser.default.Geom.Circle.Contains
        );
        if (container.input) {
          container.input.cursor = "pointer";
        }
        const visual = {
          node,
          container,
          glowRing,
          outerHalo,
          sprite,
          sealBadge,
          labelBg,
          labelText,
          worldX: 0,
          worldY: 0,
          baseScale: 0.28,
          hoverScale: 1
        };
        container.on("pointerover", () => {
          if (this.store.getSnapshot().modalOpen !== "none") return;
          this.store.setHoveredNode(node.id);
          this.audio.playHover();
        });
        container.on("pointerout", () => {
          if (this.store.getSnapshot().hoveredNode === node.id) {
            this.store.setHoveredNode(null);
          }
        });
        container.on("pointerup", () => {
          const snap = this.store.getSnapshot();
          if (snap.screen !== "playing" || snap.modalOpen !== "none") return;
          this.audio.unlockAndStartBgm();
          if (this.store.isUnlocked(node.id)) {
            this.audio.playParchment();
            this.store.selectNode(node.id);
          } else {
            this.audio.playRetry();
            this.store.setHoveredNode(node.id);
          }
        });
        this.nodeVisuals.set(node.id, visual);
      }
      for (const route of ROUTE_CONNECTIONS) {
        const txt = this.add.text(0, 0, route.label, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#fdf6e6",
          backgroundColor: "rgba(31, 51, 82, 0.88)",
          padding: { x: 7, y: 3 }
        }).setOrigin(0.5, 0.5).setDepth(8).setVisible(false);
        this.routeLabels.push(txt);
      }
      this.layoutMap();
      this.syncVisualStates();
      this.resizeHandler = () => {
        this.layoutMap();
      };
      this.scale.on("resize", this.resizeHandler);
      this.storeChangeHandler = () => {
        this.syncVisualStates();
      };
      this.store.on("change", this.storeChangeHandler);
      this.nodeCompletedHandler = (_id, newlyUnlocked) => {
        for (const unlockedId of newlyUnlocked) {
          const vis = this.nodeVisuals.get(unlockedId);
          if (vis) {
            this.tweens.add({
              targets: vis.container,
              scale: { from: 1.24, to: 1 },
              duration: 520,
              ease: "Back.easeOut"
            });
          }
        }
      };
      this.store.on("nodeCompleted", this.nodeCompletedHandler);
      const onKeyDown = (ev) => {
        const snap = this.store.getSnapshot();
        if (snap.screen !== "playing" || snap.modalOpen !== "none") return;
        const ids = HISTORICAL_NODES.map((n) => n.id);
        if (ev.key === "ArrowRight" || ev.key === "ArrowDown" || ev.key === "d" || ev.key === "D") {
          const cur = snap.hoveredNode ? ids.indexOf(snap.hoveredNode) : -1;
          const next = ids[(cur + 1) % ids.length];
          this.store.setHoveredNode(next);
          this.audio.playHover();
        } else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp" || ev.key === "a" || ev.key === "A") {
          const cur = snap.hoveredNode ? ids.indexOf(snap.hoveredNode) : 0;
          const next = ids[(cur - 1 + ids.length) % ids.length];
          this.store.setHoveredNode(next);
          this.audio.playHover();
        } else if (ev.key === "Enter" || ev.key === " ") {
          const target = snap.hoveredNode ?? "west_africa_rice";
          if (this.store.isUnlocked(target)) {
            this.audio.unlockAndStartBgm();
            this.audio.playParchment();
            this.store.selectNode(target);
          }
        }
      };
      window.addEventListener("keydown", onKeyDown);
      this.events.once("shutdown", () => {
        window.removeEventListener("keydown", onKeyDown);
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.storeChangeHandler) {
          this.store.off("change", this.storeChangeHandler);
        }
        if (this.nodeCompletedHandler) {
          this.store.off("nodeCompleted", this.nodeCompletedHandler);
        }
      });
    }
    layoutMap() {
      const vw = this.scale.width;
      const vh = this.scale.height;
      const isPortrait = vh > vw;
      const isCompactHeight = vh < 460;
      const topSafe = isCompactHeight ? 52 : 76;
      const bottomSafe = isCompactHeight ? 54 : 84;
      const sideSafe = isPortrait ? 18 : 28;
      const availW = Math.max(240, vw - sideSafe * 2);
      const availH = Math.max(200, vh - topSafe - bottomSafe);
      const texW = 2048;
      const texH = 1024;
      const coverScale = Math.max(vw / texW, vh / texH);
      this.mapImage.setPosition(vw / 2, vh / 2).setDisplaySize(texW * coverScale, texH * coverScale);
      const targetAspect = isPortrait ? 1.05 : 1.75;
      let projW = availW;
      let projH = projW / targetAspect;
      if (projH > availH) {
        projH = availH;
        projW = projH * targetAspect;
      }
      this.mapRect = {
        x: (vw - projW) / 2,
        y: topSafe + (availH - projH) / 2,
        width: projW,
        height: projH
      };
      const medallionPx = import_phaser.default.Math.Clamp(
        Math.min(projW, projH) * (isPortrait ? 0.175 : 0.155),
        54,
        82
      );
      const baseSpriteScale = medallionPx / 256;
      const fontSize = isPortrait || isCompactHeight ? "11px" : "13px";
      for (const vis of this.nodeVisuals.values()) {
        const nx = isPortrait ? import_phaser.default.Math.Linear(0.16, 0.84, (vis.node.nx - 0.16) / 0.72) : vis.node.nx;
        const ny = vis.node.ny;
        vis.worldX = this.mapRect.x + nx * this.mapRect.width;
        vis.worldY = this.mapRect.y + ny * this.mapRect.height;
        vis.baseScale = baseSpriteScale;
        vis.container.setPosition(vis.worldX, vis.worldY);
        vis.sprite.setScale(baseSpriteScale);
        const radius = medallionPx * 0.52;
        vis.glowRing.setRadius(radius + 6);
        vis.outerHalo.setRadius(radius + 18);
        vis.sealBadge.setPosition(radius * 0.72, -radius * 0.68);
        vis.labelText.setFontSize(fontSize);
        vis.labelText.setPosition(0, radius + 7);
        const padX = isPortrait ? 7 : 10;
        const padY = 4;
        vis.labelBg.setPosition(0, radius + 7 + vis.labelText.height / 2);
        vis.labelBg.setSize(
          vis.labelText.width + padX * 2,
          vis.labelText.height + padY * 2
        );
      }
    }
    getActiveFocusNodeId() {
      const snap = this.store.getSnapshot();
      if (snap.hoveredNode) return snap.hoveredNode;
      if (snap.selectedNode) return snap.selectedNode;
      if (snap.tutorialActive) return "west_africa_rice";
      return null;
    }
    getAdjacentNodeIds(focusId) {
      const set = /* @__PURE__ */ new Set();
      if (!focusId) return set;
      for (const r of ROUTE_CONNECTIONS) {
        if (r.from === focusId) set.add(r.to);
        if (r.to === focusId) set.add(r.from);
      }
      return set;
    }
    matchesEra(node, activeEra) {
      return activeEra === "all" || node.era === activeEra;
    }
    syncVisualStates() {
      const snap = this.store.getSnapshot();
      const focusId = this.getActiveFocusNodeId();
      const adjacent = this.getAdjacentNodeIds(focusId);
      for (const [id, vis] of this.nodeVisuals.entries()) {
        const unlocked = this.store.isUnlocked(id);
        const completed = this.store.isCompleted(id);
        const inEra = this.matchesEra(vis.node, snap.activeEra);
        const isFocused = focusId === id;
        const isAdjacent = adjacent.has(id);
        vis.sealBadge.setVisible(completed);
        if (!inEra) {
          vis.container.setAlpha(0.32);
        } else if (!unlocked) {
          vis.container.setAlpha(isAdjacent ? 0.78 : 0.52);
          vis.sprite.setTint(10127472);
        } else {
          vis.container.setAlpha(1);
          vis.sprite.clearTint();
        }
        if (completed) {
          vis.glowRing.setStrokeStyle(2.5, 5875322, 0.9);
        } else if (isFocused || isAdjacent) {
          vis.glowRing.setStrokeStyle(3, 15911275, 0.95);
        } else if (unlocked) {
          vis.glowRing.setStrokeStyle(2, 13936202, 0.65);
        } else {
          vis.glowRing.setStrokeStyle(1.5, 8219476, 0.35);
        }
        vis.labelBg.setFillStyle(
          isFocused ? 3034232 : completed ? 2377526 : 2044754,
          isFocused ? 0.96 : 0.86
        );
      }
    }
    update(_time, delta) {
      this.simStep(Math.min(delta / 1e3, 0.05));
    }
    simStep(dt) {
      this.elapsedTime += dt;
      const t = this.elapsedTime;
      const snap = this.store.getSnapshot();
      const focusId = this.getActiveFocusNodeId();
      const adjacent = this.getAdjacentNodeIds(focusId);
      const vw = this.scale.width;
      const vh = this.scale.height;
      for (const mote of this.dustMotes) {
        mote.dot.x += mote.vx * dt;
        mote.dot.y += mote.vy * dt;
        if (mote.dot.y < -10) {
          mote.dot.y = vh + 10;
          mote.dot.x = Math.random() * vw;
        }
        if (mote.dot.x < -10) mote.dot.x = vw + 10;
        if (mote.dot.x > vw + 10) mote.dot.x = -10;
        mote.dot.setAlpha(
          mote.baseAlpha * (0.65 + 0.35 * Math.sin(t * 1.4 + mote.phase))
        );
      }
      for (const [id, vis] of this.nodeVisuals.entries()) {
        const unlocked = this.store.isUnlocked(id);
        const completed = this.store.isCompleted(id);
        const isFocused = focusId === id;
        const isAdjacent = adjacent.has(id);
        const inEra = this.matchesEra(vis.node, snap.activeEra);
        const targetScale = isFocused ? 1.11 : isAdjacent ? 1.05 : 1;
        vis.hoverScale = import_phaser.default.Math.Linear(vis.hoverScale, targetScale, Math.min(1, dt * 10));
        vis.container.setScale(vis.hoverScale);
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + vis.node.nx * 5);
        if (!inEra) {
          vis.outerHalo.setAlpha(0);
          vis.glowRing.setAlpha(0.15);
        } else if (isFocused) {
          vis.outerHalo.setFillStyle(15252829, 0.24 + 0.14 * pulse);
          vis.outerHalo.setAlpha(1);
          vis.glowRing.setAlpha(0.95);
        } else if (isAdjacent) {
          vis.outerHalo.setFillStyle(14726231, 0.18 + 0.14 * pulse);
          vis.outerHalo.setAlpha(1);
          vis.glowRing.setAlpha(0.85);
        } else if (unlocked && !completed) {
          vis.outerHalo.setFillStyle(14265164, 0.08 + 0.09 * pulse);
          vis.outerHalo.setAlpha(1);
          vis.glowRing.setAlpha(0.65);
        } else {
          vis.outerHalo.setAlpha(0);
          vis.glowRing.setAlpha(completed ? 0.7 : 0.25);
        }
      }
      this.routeGraphics.clear();
      this.glowGraphics.clear();
      ROUTE_CONNECTIONS.forEach((route, idx) => {
        const fromVis = this.nodeVisuals.get(route.from);
        const toVis = this.nodeVisuals.get(route.to);
        if (!fromVis || !toVis) return;
        const isIlluminated = focusId === route.from || focusId === route.to;
        const bothUnlocked = this.store.isUnlocked(route.from) && this.store.isUnlocked(route.to);
        const eraVisible = this.matchesEra(fromVis.node, snap.activeEra) || this.matchesEra(toVis.node, snap.activeEra);
        const midX = (fromVis.worldX + toVis.worldX) / 2;
        const midY = (fromVis.worldY + toVis.worldY) / 2 + route.curveOffset;
        const curve = new import_phaser.default.Curves.QuadraticBezier(
          new import_phaser.default.Math.Vector2(fromVis.worldX, fromVis.worldY),
          new import_phaser.default.Math.Vector2(midX, midY),
          new import_phaser.default.Math.Vector2(toVis.worldX, toVis.worldY)
        );
        if (!eraVisible) {
          this.routeGraphics.lineStyle(1.5, 7034946, 0.14);
          curve.draw(this.routeGraphics, 24);
          this.routeLabels[idx]?.setVisible(false);
          return;
        }
        if (isIlluminated) {
          this.glowGraphics.lineStyle(12, 15252829, 0.16);
          curve.draw(this.glowGraphics, 32);
          this.glowGraphics.lineStyle(6, 15912308, 0.34);
          curve.draw(this.glowGraphics, 32);
          this.routeGraphics.lineStyle(2.5, 16773314, 0.92);
          curve.draw(this.routeGraphics, 32);
          const u = (t * 0.36 + idx * 0.23) % 1;
          const pt = curve.getPoint(u);
          this.glowGraphics.fillStyle(16774351, 0.9);
          this.glowGraphics.fillCircle(pt.x, pt.y, 4.5);
          this.glowGraphics.fillStyle(15252829, 0.35);
          this.glowGraphics.fillCircle(pt.x, pt.y, 10);
          const labelPt = curve.getPoint(0.5);
          const label = this.routeLabels[idx];
          if (label) {
            label.setPosition(labelPt.x, labelPt.y - 12);
            label.setVisible(this.scale.width >= 520);
          }
        } else {
          this.routeGraphics.lineStyle(
            bothUnlocked ? 2.2 : 1.5,
            bothUnlocked ? 2770027 : 7034946,
            bothUnlocked ? 0.62 : 0.32
          );
          curve.draw(this.routeGraphics, 28);
          this.routeLabels[idx]?.setVisible(false);
        }
      });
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

  // src/systems/audio.ts
  var MuseumAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.6,
        muteStorageKey: "archives_resilience_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/museum_ambient.mp3",
        click: "assets/audio/sfx_click.wav",
        parchment: "assets/audio/sfx_parchment.wav",
        chime: "assets/audio/sfx_chime.wav",
        hover: "assets/audio/sfx_hover.wav",
        retry: "assets/audio/sfx_retry.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.04 });
    }
    playParchment() {
      this.audio.playSfx("parchment", { volume: 0.52, jitter: 0.05 });
    }
    playChime() {
      this.audio.playSfx("chime", { volume: 0.72 });
    }
    playHover() {
      this.audio.playSfx("hover", { volume: 0.25, minGapMs: 160 });
    }
    playRetry() {
      this.audio.playSfx("retry", { volume: 0.48 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/systems/state.ts
  var SAVE_KEY = "archives_resilience_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedNodes: ["west_africa_rice"],
    completedNodes: [],
    tutorialCompleted: false,
    seenWizards: [],
    preservationScore: 0
  };
  var VALID_NODE_IDS = new Set(HISTORICAL_NODES.map((n) => n.id));
  var VALID_WIZARDS = /* @__PURE__ */ new Set([
    "hydrological",
    "textile_ledger",
    "curator_folio"
  ]);
  var ExhibitionStore = class extends eventemitter3_default {
    screen = "title";
    save = structuredClone(DEFAULT_SAVE);
    activeEra = "all";
    selectedNode = null;
    hoveredNode = null;
    tutorialActive = false;
    tutorialStep = 0;
    modalOpen = "none";
    hasExistingProgress = false;
    unsubscribeAutoSave = null;
    async hydrate() {
      const raw = await loadState(SAVE_KEY, null);
      if (raw && typeof raw === "object") {
        const unlocked = Array.isArray(raw.unlockedNodes) ? raw.unlockedNodes.filter(
          (id) => VALID_NODE_IDS.has(id)
        ) : [...DEFAULT_SAVE.unlockedNodes];
        if (!unlocked.includes("west_africa_rice")) {
          unlocked.unshift("west_africa_rice");
        }
        const completed = Array.isArray(raw.completedNodes) ? raw.completedNodes.filter(
          (id) => VALID_NODE_IDS.has(id)
        ) : [];
        const seenWizards = Array.isArray(raw.seenWizards) ? raw.seenWizards.filter(
          (id) => VALID_WIZARDS.has(id)
        ) : [];
        this.save = {
          schemaVersion: 1,
          unlockedNodes: Array.from(new Set(unlocked)),
          completedNodes: Array.from(new Set(completed)),
          tutorialCompleted: Boolean(raw.tutorialCompleted),
          seenWizards: Array.from(new Set(seenWizards)),
          preservationScore: Number.isFinite(raw.preservationScore) ? Number(raw.preservationScore) : completed.length * 100
        };
        this.hasExistingProgress = this.save.completedNodes.length > 0 || this.save.tutorialCompleted;
      }
      this.unsubscribeAutoSave = registerAutoSave(() => this.save, {
        intervalMs: 12e3,
        key: SAVE_KEY
      });
      this.emitChange();
    }
    getHasExistingProgress() {
      return this.hasExistingProgress;
    }
    getSave() {
      return this.save;
    }
    isUnlocked(id) {
      return this.save.unlockedNodes.includes(id);
    }
    isCompleted(id) {
      return this.save.completedNodes.includes(id);
    }
    hasSeenWizard(id) {
      return this.save.seenWizards.includes(id);
    }
    markWizardSeen(id) {
      if (!this.save.seenWizards.includes(id)) {
        this.save.seenWizards.push(id);
        void saveState(SAVE_KEY, this.save);
      }
    }
    startExhibition() {
      this.screen = "playing";
      if (!this.save.tutorialCompleted) {
        this.tutorialActive = true;
        this.tutorialStep = 0;
      } else {
        this.tutorialActive = false;
      }
      this.emitChange();
    }
    async resetArchive() {
      await deleteState(SAVE_KEY);
      this.save = structuredClone(DEFAULT_SAVE);
      this.hasExistingProgress = false;
      this.activeEra = "all";
      this.selectedNode = null;
      this.hoveredNode = null;
      this.modalOpen = "none";
      this.screen = "playing";
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.emitChange();
    }
    setActiveEra(era) {
      this.activeEra = era;
      this.emitChange();
    }
    setHoveredNode(id) {
      if (this.hoveredNode === id) return;
      this.hoveredNode = id;
      this.emitChange();
    }
    selectNode(id) {
      this.selectedNode = id;
      if (id && this.isUnlocked(id)) {
        if (this.tutorialActive && id === "west_africa_rice") {
          this.completeTutorial();
        }
        this.modalOpen = "investigation";
        this.emit("openInvestigation", id);
        const node = getNodeById(id);
        if (node.puzzleType === "hydrological" && !this.hasSeenWizard("hydrological")) {
          this.markWizardSeen("hydrological");
          this.emit("openWizard", "hydrological");
        } else if (node.puzzleType === "textile_ledger" && !this.hasSeenWizard("textile_ledger")) {
          this.markWizardSeen("textile_ledger");
          this.emit("openWizard", "textile_ledger");
        }
      }
      this.emitChange();
    }
    setModalOpen(modal) {
      this.modalOpen = modal;
      if (modal === "none") {
        this.selectedNode = null;
      }
      this.emitChange();
    }
    advanceTutorial() {
      if (!this.tutorialActive) return;
      if (this.tutorialStep + 1 >= TUTORIAL_STEPS.length) {
        this.completeTutorial();
      } else {
        this.tutorialStep += 1;
        this.emitChange();
      }
    }
    replayTutorial() {
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.modalOpen = "none";
      this.emitChange();
    }
    completeTutorial() {
      this.tutorialActive = false;
      this.save.tutorialCompleted = true;
      this.hasExistingProgress = true;
      void saveState(SAVE_KEY, this.save);
      this.emitChange();
    }
    completeNode(id) {
      const node = getNodeById(id);
      const newlyUnlocked = [];
      const wasFirstCompletion = this.save.completedNodes.length === 0;
      if (!this.save.completedNodes.includes(id)) {
        this.save.completedNodes.push(id);
        this.save.preservationScore += 150;
      }
      for (const target of node.unlocks) {
        if (!this.save.unlockedNodes.includes(target)) {
          this.save.unlockedNodes.push(target);
          newlyUnlocked.push(target);
        }
      }
      this.hasExistingProgress = true;
      void saveState(SAVE_KEY, this.save);
      this.emit("nodeCompleted", id, newlyUnlocked);
      if (wasFirstCompletion && !this.hasSeenWizard("curator_folio")) {
        this.markWizardSeen("curator_folio");
        this.emit("openWizard", "curator_folio");
      }
      this.emitChange();
      return newlyUnlocked;
    }
    getCuratorRank() {
      const count = this.save.completedNodes.length;
      if (count >= HISTORICAL_NODES.length) return "Master Exhibition Curator";
      if (count >= 4) return "Senior Archivist";
      if (count >= 2) return "Field Historian";
      if (count >= 1) return "Associate Curator";
      return "Curator Apprentice";
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.save.preservationScore,
        lives: 3,
        preservedCount: this.save.completedNodes.length,
        totalNodes: HISTORICAL_NODES.length,
        activeEra: this.activeEra,
        selectedNode: this.selectedNode,
        hoveredNode: this.hoveredNode,
        tutorialActive: this.tutorialActive,
        tutorialStep: this.tutorialStep,
        modalOpen: this.modalOpen,
        player: {
          rank: this.getCuratorRank(),
          unlockedCount: this.save.unlockedNodes.length
        }
      };
    }
    emitChange() {
      this.emit("change", this.getSnapshot());
    }
    dispose() {
      this.unsubscribeAutoSave?.();
      this.unsubscribeAutoSave = null;
      this.removeAllListeners();
    }
  };

  // src/ui/ExhibitionUI.ts
  var ExhibitionUI = class {
    store;
    audio;
    // Root overlays
    uiOverlay;
    titleOverlay;
    btnStart;
    btnReset;
    hudRankLabel;
    hudProgressText;
    hudProgressFill;
    btnFolio;
    btnGlossary;
    btnGuide;
    btnMute;
    previewBanner;
    previewEra;
    previewName;
    previewHint;
    tutorialDock;
    tutorialStepTag;
    tutorialTitle;
    tutorialBody;
    btnTutorialNext;
    btnTutorialSkip;
    timelineBtns;
    // Modals
    invModal;
    invMedallion;
    invEyebrow;
    invTitle;
    invBody;
    btnInvClose;
    wizModal;
    wizEyebrow;
    wizTitle;
    wizBody;
    btnWizClose;
    folioModal;
    folioEyebrow;
    folioTitle;
    folioBody;
    btnFolioClose;
    activePuzzleSolved = /* @__PURE__ */ new Set();
    activeQuestionIndex = 0;
    currentInvestigationId = null;
    queuedWizard = null;
    constructor(store, audio) {
      this.store = store;
      this.audio = audio;
      this.uiOverlay = this.el("ui-overlay");
      this.titleOverlay = this.el("title-overlay");
      this.btnStart = this.el("btn-start-exhibition");
      this.btnReset = this.el("btn-reset-archive");
      this.hudRankLabel = this.el("hud-rank-label");
      this.hudProgressText = this.el("hud-progress-text");
      this.hudProgressFill = this.el("hud-progress-fill");
      this.btnFolio = this.el("btn-folio");
      this.btnGlossary = this.el("btn-glossary");
      this.btnGuide = this.el("btn-guide");
      this.btnMute = this.el("btn-mute");
      this.previewBanner = this.el("node-preview-banner");
      this.previewEra = this.el("preview-era");
      this.previewName = this.el("preview-name");
      this.previewHint = this.el("preview-hint");
      this.tutorialDock = this.el("tutorial-dock");
      this.tutorialStepTag = this.el("tutorial-step-tag");
      this.tutorialTitle = this.el("tutorial-title");
      this.tutorialBody = this.el("tutorial-body");
      this.btnTutorialNext = this.el("btn-tutorial-next");
      this.btnTutorialSkip = this.el("btn-tutorial-skip");
      this.timelineBtns = Array.from(
        document.querySelectorAll(".era-btn")
      );
      this.invModal = this.el("investigation-modal");
      this.invMedallion = this.el("inv-medallion");
      this.invEyebrow = this.el("inv-eyebrow");
      this.invTitle = this.el("inv-title");
      this.invBody = this.el("inv-body");
      this.btnInvClose = this.el("btn-inv-close");
      this.wizModal = this.el("wizard-modal");
      this.wizEyebrow = this.el("wiz-eyebrow");
      this.wizTitle = this.el("wiz-title");
      this.wizBody = this.el("wiz-body");
      this.btnWizClose = this.el("btn-wiz-close");
      this.folioModal = this.el("folio-modal");
      this.folioEyebrow = this.el("folio-eyebrow");
      this.folioTitle = this.el("folio-title");
      this.folioBody = this.el("folio-body");
      this.btnFolioClose = this.el("btn-folio-close");
      this.bindEvents();
      this.renderState(this.store.getSnapshot());
    }
    el(id) {
      const node = document.getElementById(id);
      if (!node) throw new Error(`Missing required element #${id}`);
      return node;
    }
    bindEvents() {
      for (const el of [this.tutorialDock, this.uiOverlay]) {
        el.addEventListener("pointerdown", (e) => {
          if (e.target?.closest(".interactive")) {
            e.stopPropagation();
          }
        });
        el.addEventListener("pointerup", (e) => {
          if (e.target?.closest(".interactive")) {
            e.stopPropagation();
          }
        });
      }
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.store.startExhibition();
      });
      this.btnReset.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        void this.store.resetArchive();
      });
      this.btnFolio.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playParchment();
        this.openFolioModal("folio");
      });
      this.btnGlossary.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playParchment();
        this.openFolioModal("glossary");
      });
      this.btnGuide.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.store.replayTutorial();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncMuteButton();
      });
      this.btnTutorialNext.addEventListener("click", (e) => {
        e.stopPropagation();
        this.audio.playClick();
        this.store.advanceTutorial();
      });
      this.btnTutorialSkip.addEventListener("click", (e) => {
        e.stopPropagation();
        this.audio.playClick();
        this.store.completeTutorial();
      });
      for (const btn of this.timelineBtns) {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const era = btn.dataset.era ?? "all";
          this.audio.unlockAndStartBgm();
          this.audio.playClick();
          this.store.setActiveEra(era);
        });
      }
      this.btnInvClose.addEventListener("click", () => {
        this.audio.playClick();
        this.closeInvestigation();
      });
      this.btnWizClose.addEventListener("click", () => {
        this.audio.playClick();
        this.closeWizard();
      });
      this.btnFolioClose.addEventListener("click", () => {
        this.audio.playClick();
        this.closeFolioModal();
      });
      this.store.on("change", (snap) => this.renderState(snap));
      this.store.on(
        "openInvestigation",
        (nodeId) => this.openInvestigationModal(nodeId)
      );
      this.store.on("openWizard", (wizardId) => {
        if (!this.wizModal.classList.contains("hidden")) {
          this.queuedWizard = wizardId;
        } else {
          this.openWizardModal(wizardId);
        }
      });
    }
    syncMuteButton() {
      const muted = this.audio.isMuted();
      this.btnMute.textContent = muted ? "Muted" : "Sound On";
    }
    renderState(snap) {
      const hideHud = snap.screen === "title" || snap.modalOpen !== "none";
      this.uiOverlay.classList.toggle("hidden", hideHud);
      if (snap.screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        const hasProgress = this.store.getHasExistingProgress();
        this.btnStart.textContent = hasProgress ? "Continue Exhibition" : "Enter Exhibition";
        this.btnReset.classList.toggle("hidden", !hasProgress);
      } else {
        this.titleOverlay.classList.add("hidden");
      }
      this.hudRankLabel.textContent = snap.player.rank;
      this.hudProgressText.textContent = `${snap.preservedCount} / ${snap.totalNodes} Preserved`;
      const pct = Math.round(snap.preservedCount / snap.totalNodes * 100);
      this.hudProgressFill.style.width = `${pct}%`;
      this.btnFolio.textContent = `Folio (${snap.preservedCount})`;
      this.syncMuteButton();
      for (const btn of this.timelineBtns) {
        btn.classList.toggle("active", btn.dataset.era === snap.activeEra);
      }
      if (snap.screen === "playing" && snap.tutorialActive && snap.modalOpen === "none") {
        const step = TUTORIAL_STEPS[snap.tutorialStep] ?? TUTORIAL_STEPS[0];
        this.tutorialDock.classList.remove("hidden");
        this.tutorialStepTag.textContent = `CURATOR ORIENTATION \xB7 ${snap.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
        this.tutorialTitle.textContent = step.title;
        this.tutorialBody.textContent = step.body;
        this.btnTutorialNext.textContent = snap.tutorialStep + 1 >= TUTORIAL_STEPS.length ? "Begin Investigation" : "Next";
      } else {
        this.tutorialDock.classList.add("hidden");
      }
      if (snap.screen === "playing" && snap.hoveredNode && snap.modalOpen === "none") {
        const node = getNodeById(snap.hoveredNode);
        const unlocked = this.store.isUnlocked(node.id);
        const completed = this.store.isCompleted(node.id);
        const routes = ROUTE_CONNECTIONS.filter(
          (r) => r.from === node.id || r.to === node.id
        ).length;
        this.previewEra.textContent = `${node.eraLabel} \xB7 ${node.years}`;
        this.previewName.textContent = node.title;
        if (completed) {
          this.previewHint.textContent = `Preserved in Folio (${node.catalogNumber}) \xB7 ${routes} illuminated connections \xB7 Click to revisit`;
        } else if (unlocked) {
          this.previewHint.textContent = `Unlocked Primary Source \xB7 ${routes} connected routes glowing \xB7 Click to investigate`;
        } else {
          this.previewHint.textContent = "Locked Archive \xB7 Investigate earlier connected nodes to unlock this record";
        }
        this.previewBanner.classList.remove("hidden");
      } else {
        this.previewBanner.classList.add("hidden");
      }
    }
    renderFormattedText(raw) {
      return raw.replace(
        /\[\[([a-z0-9_]+)\|([^\]]+)\]\]/gi,
        (_match, termId, label) => `<button type="button" class="vocab-term" data-vocab="${termId}">${label}</button>`
      );
    }
    openInvestigationModal(nodeId) {
      const node = getNodeById(nodeId);
      this.currentInvestigationId = nodeId;
      this.activePuzzleSolved = /* @__PURE__ */ new Set();
      this.activeQuestionIndex = 0;
      if (this.store.isCompleted(nodeId)) {
        for (const q of node.questions) {
          this.activePuzzleSolved.add(q.id);
        }
      }
      this.invMedallion.src = node.spritePath;
      this.invMedallion.alt = node.title;
      this.invEyebrow.textContent = `${node.eraLabel} \xB7 ${node.years} \xB7 ${node.region} \xB7 ${node.catalogNumber}`;
      this.invTitle.textContent = node.title;
      this.renderInvestigationBody(node);
      this.invModal.classList.remove("hidden");
    }
    renderInvestigationBody(node) {
      const isCompleted = this.store.isCompleted(node.id);
      const contextHtml = node.contextParagraphs.map((p) => `<p class="context-text">${this.renderFormattedText(p)}</p>`).join("");
      const hydroSvg = node.puzzleType === "hydrological" ? this.buildHydrologicalDiagramSvg() : "";
      const allSolved = this.activePuzzleSolved.size >= node.questions.length;
      const clampedIdx = Math.min(
        this.activeQuestionIndex,
        Math.max(0, node.questions.length - 1)
      );
      const activeQ = node.questions[clampedIdx];
      const activeQuestionHtml = !allSolved && activeQ ? this.buildQuestionHtml(activeQ) : "";
      this.invBody.innerHTML = `
      <div>
        <blockquote class="source-quote">
          ${node.primarySourceQuote}
          <span class="source-citation">\u2014 ${node.primarySourceCitation}</span>
        </blockquote>
        ${contextHtml}
        <div id="inv-vocab-box"></div>
      </div>

      <div class="task-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
          <h3 class="task-heading" style="margin:0;">${node.puzzleTitle}</h3>
          <span style="font-size:12px;font-weight:700;color:var(--indigo-mid);white-space:nowrap;">
            ${Math.min(this.activePuzzleSolved.size, node.questions.length)} / ${node.questions.length} Solved
          </span>
        </div>
        <p class="task-instructions">${node.puzzleInstructions}</p>
        ${hydroSvg}
        <div id="inv-questions-list">${activeQuestionHtml}</div>
        <div id="inv-task-feedback">
          ${isCompleted || allSolved ? `<div class="feedback-banner success">
                  \u2713 Preserved in Curator's Folio (${node.catalogNumber})! ${node.preservationNote}
                </div>` : `<div class="feedback-banner info">
                  Check ${clampedIdx + 1} of ${node.questions.length} \xB7 Select the best archival answer above.
                </div>`}
        </div>
        ${isCompleted || allSolved ? `<div style="margin-top:12px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-compact" id="btn-inv-return-map">Return to Map</button>
              </div>` : ""}
      </div>
    `;
      this.invBody.querySelectorAll("[data-vocab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const vocabId = btn.dataset.vocab;
          if (!vocabId || !VOCAB_GLOSSARY[vocabId]) return;
          this.audio.playClick();
          this.showInlineVocab(vocabId);
        });
      });
      this.invBody.querySelectorAll("[data-q-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qId = btn.dataset.qId;
          const choiceId = btn.dataset.choiceId;
          this.handlePuzzleChoice(node, qId, choiceId, btn);
        });
      });
      const returnBtn = this.invBody.querySelector(
        "#btn-inv-return-map"
      );
      if (returnBtn) {
        returnBtn.addEventListener("click", () => {
          this.audio.playClick();
          this.closeInvestigation();
        });
      }
    }
    showInlineVocab(vocabId) {
      const term = VOCAB_GLOSSARY[vocabId];
      const box = this.invBody.querySelector("#inv-vocab-box");
      if (!term || !box) return;
      box.innerHTML = `
      <div class="vocab-card">
        <div class="vocab-card-title">
          <span>Vocabulary \xB7 ${term.term}</span>
        </div>
        <div>${term.definition}</div>
        <div style="margin-top:5px;font-size:13px;color:var(--indigo-mid);">
          <strong>Real-World Connection:</strong> ${term.realWorldLink}
        </div>
      </div>
    `;
    }
    buildQuestionHtml(q) {
      const solved = this.activePuzzleSolved.has(q.id);
      const visualHtml = q.visualType ? this.buildVisualCueHtml(q) : "";
      const choicesHtml = q.choices.map((c) => {
        const isCorrect = solved && c.id === q.correctChoiceId;
        return `<button type="button" class="choice-btn ${isCorrect ? "correct" : ""}" data-q-id="${q.id}" data-choice-id="${c.id}" ${solved ? "disabled" : ""}>${c.label}</button>`;
      }).join("");
      return `
      <div class="puzzle-item ${solved ? "solved" : ""}">
        ${visualHtml}
        <div class="puzzle-prompt">${q.prompt}</div>
        <div class="choice-row">${choicesHtml}</div>
        ${solved ? `<div style="margin-top:6px;font-size:13px;color:var(--success-green);font-weight:700;">${q.explanation}</div>` : ""}
      </div>
    `;
    }
    buildHydrologicalDiagramSvg() {
      const s1 = this.activePuzzleSolved.has("cr_q1");
      const s2 = this.activePuzzleSolved.has("cr_q2");
      const s3 = this.activePuzzleSolved.has("cr_q3");
      const s4 = this.activePuzzleSolved.has("cr_q4");
      return `
      <div class="hydro-diagram" aria-label="Tidal Rice Hydrology Diagram">
        <svg viewBox="0 0 460 120" style="display:block;width:100%;height:auto;">
          <!-- River water -->
          <rect x="0" y="42" width="118" height="78" fill="${s2 ? "#3b6ea5" : "#587899"}" />
          <text x="58" y="68" text-anchor="middle" fill="#fdf6e6" font-size="11" font-weight="bold">Tidal River</text>
          <text x="58" y="84" text-anchor="middle" fill="#dce9f7" font-size="9.5">Freshwater on Top</text>
          <rect x="0" y="96" width="118" height="24" fill="#1e3552" />
          <text x="58" y="112" text-anchor="middle" fill="#b8cbe0" font-size="9">Heavier Saltwater</text>

          <!-- Clay Embankment (Dike) -->
          <polygon points="112,120 130,30 166,30 184,120" fill="${s1 ? "#8b5e34" : "#a8947a"}" stroke="#4d341c" stroke-width="2" />
          <text x="148" y="22" text-anchor="middle" fill="#241c15" font-size="10" font-weight="bold">1. Clay Dike</text>

          <!-- Wooden Hollow-Log Trunk Gate -->
          <rect x="116" y="64" width="66" height="16" fill="${s2 ? "#d4a64a" : "#73624d"}" stroke="#2b1e10" stroke-width="1.5" />
          <text x="148" y="96" text-anchor="middle" fill="#fdf6e6" font-size="9" font-weight="bold">2. Trunk Gate</text>

          <!-- Rice Field Paddy -->
          <rect x="184" y="76" width="186" height="44" fill="#6b563c" />
          <rect x="184" y="60" width="186" height="18" fill="${s3 ? "#4c86b8" : "#b8c4cf"}" opacity="${s3 ? "0.88" : "0.45"}" />
          <text x="277" y="49" text-anchor="middle" fill="#2d5a43" font-size="10.5" font-weight="bold">3. Irrigated Rice Field</text>
          <!-- Rice stalks -->
          <g stroke="${s3 ? "#3b7345" : "#858068"}" stroke-width="2">
            <line x1="210" y1="76" x2="210" y2="54" />
            <line x1="235" y1="76" x2="235" y2="52" />
            <line x1="260" y1="76" x2="260" y2="55" />
            <line x1="285" y1="76" x2="285" y2="52" />
            <line x1="310" y1="76" x2="310" y2="54" />
            <line x1="335" y1="76" x2="335" y2="53" />
          </g>

          <!-- Drainage Canal -->
          <rect x="370" y="62" width="90" height="58" fill="${s4 ? "#3c6e9c" : "#8c8376"}" />
          <text x="415" y="54" text-anchor="middle" fill="#241c15" font-size="10" font-weight="bold">4. Drain Canal</text>
          <text x="415" y="92" text-anchor="middle" fill="#fdf6e6" font-size="9.5">${s4 ? "Low Tide Outflow \u2192" : "Awaiting Calibration"}</text>
        </svg>
      </div>
    `;
    }
    buildVisualCueHtml(q) {
      if (q.visualType === "ledger_entry") {
        return `
        <div style="background:#efe3c6;border:1px dashed var(--brass-dark);border-radius:5px;padding:6px 10px;margin-bottom:7px;font-family:Georgia,serif;font-size:12.5px;color:#2b2116;">
          <strong>Archival Ledger Extract:</strong> ${q.visualCaption ?? ""}
        </div>
      `;
      }
      let svgInner = "";
      if (q.visualType === "textile_star") {
        svgInner = `
        <rect width="54" height="54" fill="#f7edd6" />
        <polygon points="27,4 32,21 50,27 32,33 27,50 22,33 4,27 22,21" fill="#1f3352" />
        <polygon points="27,12 31,23 42,27 31,31 27,42 23,31 12,27 23,23" fill="#d4a64a" />
      `;
      } else if (q.visualType === "textile_cabin") {
        svgInner = `
        <rect width="54" height="54" fill="#1f3352" />
        <rect x="6" y="6" width="42" height="42" fill="#e8d4ac" />
        <rect x="12" y="12" width="30" height="30" fill="#2f4b75" />
        <rect x="18" y="18" width="18" height="18" fill="#d4a64a" />
      `;
      } else if (q.visualType === "textile_crossroads") {
        svgInner = `
        <rect width="54" height="54" fill="#f7edd6" />
        <polygon points="27,4 38,27 27,50 16,27" fill="#1f3352" />
        <polygon points="4,27 27,16 50,27 27,38" fill="#2f4b75" />
        <circle cx="27" cy="27" r="6" fill="#d4a64a" />
      `;
      }
      return `
      <div class="textile-row">
        <svg class="textile-swatch" viewBox="0 0 54 54">${svgInner}</svg>
        <div style="font-size:12.5px;color:var(--ink-muted);line-height:1.35;">
          <strong>Archival Textile Swatch:</strong><br/>${q.visualCaption ?? ""}
        </div>
      </div>
    `;
    }
    handlePuzzleChoice(node, qId, choiceId, clickedBtn) {
      const q = node.questions.find((item) => item.id === qId);
      if (!q || this.activePuzzleSolved.has(qId)) return;
      if (choiceId === q.correctChoiceId) {
        this.activePuzzleSolved.add(qId);
        const isNowComplete = this.activePuzzleSolved.size >= node.questions.length;
        if (isNowComplete) {
          this.audio.playChime();
          this.store.completeNode(node.id);
        } else {
          this.audio.playClick();
          const nextIdx = node.questions.findIndex(
            (item) => !this.activePuzzleSolved.has(item.id)
          );
          if (nextIdx >= 0) {
            this.activeQuestionIndex = nextIdx;
          }
        }
        this.renderInvestigationBody(node);
      } else {
        this.audio.playRetry();
        clickedBtn.classList.add("wrong");
        const feedback = this.invBody.querySelector("#inv-task-feedback");
        if (feedback) {
          feedback.innerHTML = `
          <div class="feedback-banner warn">
            Not quite\u2014recheck the primary source quote and context on the left, then try another option.
          </div>
        `;
        }
      }
    }
    closeInvestigation() {
      this.invModal.classList.add("hidden");
      this.currentInvestigationId = null;
      if (this.wizModal.classList.contains("hidden")) {
        this.store.setModalOpen("none");
      }
    }
    openWizardModal(wizardId) {
      const guide = WIZARD_GUIDES[wizardId];
      this.wizEyebrow.textContent = guide.eyebrow;
      this.wizTitle.textContent = guide.title;
      this.wizBody.innerHTML = `
      <div>
        <p class="context-text" style="margin-bottom:10px;">${guide.intro}</p>
        <ul class="wizard-steps">
          ${guide.steps.map((s) => `<li>${s}</li>`).join("")}
        </ul>
        <div class="vocab-card" style="margin-bottom:14px;">
          <strong>${guide.realWorldNote}</strong>
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button type="button" class="btn btn-primary btn-compact" id="btn-wiz-continue">Got It, Curator</button>
        </div>
      </div>
    `;
      this.wizBody.querySelector("#btn-wiz-continue")?.addEventListener("click", () => {
        this.audio.playClick();
        this.closeWizard();
      });
      this.wizModal.classList.remove("hidden");
    }
    closeWizard() {
      this.wizModal.classList.add("hidden");
      if (this.queuedWizard) {
        const next = this.queuedWizard;
        this.queuedWizard = null;
        this.openWizardModal(next);
        return;
      }
      if (this.invModal.classList.contains("hidden")) {
        this.store.setModalOpen("none");
      }
    }
    openFolioModal(mode) {
      this.store.setModalOpen(mode);
      if (mode === "folio") {
        const save = this.store.getSave();
        const allDone = save.completedNodes.length >= HISTORICAL_NODES.length;
        this.folioEyebrow.textContent = `Public-History Exhibition Catalog \xB7 ${save.completedNodes.length} of ${HISTORICAL_NODES.length} Preserved`;
        this.folioTitle.textContent = "Curator's Folio";
        const completionBanner = allDone ? `<div class="completion-banner">
            <div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:var(--brass-bright);font-weight:700;">Exhibition Complete \xB7 Master Curator</div>
            <h3 style="margin:4px 0 6px;font-size:21px;">Archives of Resilience Preserved</h3>
            <p style="margin:0;font-size:14.5px;line-height:1.45;">
              You have cataloged all six primary source archives\u2014connecting West African hydrological rice science, Middle Passage solidarity, Gullah Geechee living craft, self-liberated Maroon communities, and coded freedom networks.
            </p>
          </div>` : "";
        const cardsHtml = HISTORICAL_NODES.map((node) => {
          const preserved = this.store.isCompleted(node.id);
          const unlocked = this.store.isUnlocked(node.id);
          return `
          <div class="folio-card ${preserved ? "" : "locked"}">
            <div class="folio-card-head">
              <img src="${node.spritePath}" alt="${node.title}" />
              <div>
                <div class="catalog-tag">${node.catalogNumber} \xB7 ${node.years}</div>
                <div style="font-weight:700;font-size:15px;color:var(--indigo-deep);line-height:1.2;">${node.title}</div>
              </div>
            </div>
            <div style="font-size:13.5px;line-height:1.42;color:var(--ink-primary);">
              ${preserved ? node.preservationNote : unlocked ? "Ready for primary-source investigation on the Crisis Timeline Map." : "Locked \u2014 investigate earlier connected archives to unlock."}
            </div>
            ${preserved ? `<div style="font-size:12.5px;color:var(--indigo-mid);border-top:1px solid rgba(125,91,31,0.28);padding-top:6px;">
                    <strong>Curator Skill:</strong> ${node.realWorldConnection}
                  </div>` : ""}
          </div>
        `;
        }).join("");
        this.folioBody.innerHTML = `${completionBanner}<div class="folio-grid">${cardsHtml}</div>`;
      } else {
        this.folioEyebrow.textContent = "Accessible K\u201312 Vocabulary Reference";
        this.folioTitle.textContent = "Exhibition Glossary";
        const termsHtml = Object.values(VOCAB_GLOSSARY).map(
          (term) => `
          <div class="folio-card">
            <div style="font-weight:700;font-size:16px;color:var(--indigo-deep);">${term.term}</div>
            <div style="font-size:14px;line-height:1.45;">${term.definition}</div>
            <div style="font-size:12.5px;color:var(--indigo-mid);border-top:1px solid rgba(125,91,31,0.25);padding-top:5px;">
              <strong>Real-World Link:</strong> ${term.realWorldLink}
            </div>
          </div>
        `
        ).join("");
        this.folioBody.innerHTML = `<div class="folio-grid">${termsHtml}</div>`;
      }
      this.folioModal.classList.remove("hidden");
    }
    closeFolioModal() {
      this.folioModal.classList.add("hidden");
      this.store.setModalOpen("none");
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const store = new ExhibitionStore();
    const audio = new MuseumAudio();
    await Promise.all([store.hydrate(), audio.preload()]);
    const mapScene = new MapScene(store, audio);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2b2218",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER,
        width: "100%",
        height: "100%"
      },
      scene: [mapScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
        });
      }
    });
    new ExhibitionUI(store, audio);
    const handle = {
      get state() {
        return store.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        const activeScene = game.scene.getScene("MapScene");
        if (activeScene && activeScene.scene.isActive()) {
          for (let i = 0; i < steps; i++) {
            activeScene.simStep(dt);
          }
        }
      },
      pause() {
        game.loop.sleep();
      },
      resume() {
        game.loop.wake();
      },
      openNode(id) {
        store.selectNode(id);
      },
      completeNodeForTest(id) {
        store.completeNode(id);
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXBycndMQS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL01hcFNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL2FyY2hpdmVzRGF0YS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc3lzdGVtcy9zdGF0ZS50cyIsICIuLi9zcmMvdWkvRXhoaWJpdGlvblVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBNYXBTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01hcFNjZW5lJztcbmltcG9ydCB7IE11c2V1bUF1ZGlvIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IEV4aGliaXRpb25TdG9yZSB9IGZyb20gJy4vc3lzdGVtcy9zdGF0ZSc7XG5pbXBvcnQgeyBFeGhpYml0aW9uVUkgfSBmcm9tICcuL3VpL0V4aGliaXRpb25VSSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUsIE5vZGVJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3Qgc3RvcmUgPSBuZXcgRXhoaWJpdGlvblN0b3JlKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IE11c2V1bUF1ZGlvKCk7XG4gIGF3YWl0IFByb21pc2UuYWxsKFtzdG9yZS5oeWRyYXRlKCksIGF1ZGlvLnByZWxvYWQoKV0pO1xuXG4gIGNvbnN0IG1hcFNjZW5lID0gbmV3IE1hcFNjZW5lKHN0b3JlLCBhdWRpbyk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzJiMjIxOCcsXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gICAgfSxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgaGVpZ2h0OiAnMTAwJScsXG4gICAgfSxcbiAgICBzY2VuZTogW21hcFNjZW5lXSxcbiAgfSk7XG5cbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgbmV3IEV4aGliaXRpb25VSShzdG9yZSwgYXVkaW8pO1xuXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc3RvcmUuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgY29uc3QgYWN0aXZlU2NlbmUgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdNYXBTY2VuZScpIGFzIE1hcFNjZW5lIHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKGFjdGl2ZVNjZW5lICYmIGFjdGl2ZVNjZW5lLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgYWN0aXZlU2NlbmUuc2ltU3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5sb29wLnNsZWVwKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLmxvb3Aud2FrZSgpO1xuICAgIH0sXG4gICAgb3Blbk5vZGUoaWQ6IE5vZGVJZCkge1xuICAgICAgc3RvcmUuc2VsZWN0Tm9kZShpZCk7XG4gICAgfSxcbiAgICBjb21wbGV0ZU5vZGVGb3JUZXN0KGlkOiBOb2RlSWQpIHtcbiAgICAgIHN0b3JlLmNvbXBsZXRlTm9kZShpZCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBISVNUT1JJQ0FMX05PREVTLCBST1VURV9DT05ORUNUSU9OUyB9IGZyb20gJy4uL2RhdGEvYXJjaGl2ZXNEYXRhJztcbmltcG9ydCB0eXBlIHsgTXVzZXVtQXVkaW8gfSBmcm9tICcuLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgRXhoaWJpdGlvblN0b3JlIH0gZnJvbSAnLi4vc3lzdGVtcy9zdGF0ZSc7XG5pbXBvcnQgdHlwZSB7IEVyYUlkLCBIaXN0b3JpY2FsTm9kZSwgTm9kZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgTm9kZVZpc3VhbCB7XG4gIG5vZGU6IEhpc3RvcmljYWxOb2RlO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGdsb3dSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBvdXRlckhhbG86IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzZWFsQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGxhYmVsQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHdvcmxkWDogbnVtYmVyO1xuICB3b3JsZFk6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG4gIGhvdmVyU2NhbGU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgZG90OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBiYXNlQWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE1hcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzdG9yZSE6IEV4aGliaXRpb25TdG9yZTtcbiAgcHJpdmF0ZSBhdWRpbyE6IE11c2V1bUF1ZGlvO1xuXG4gIHByaXZhdGUgbWFwSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcm91dGVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnbG93R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcm91dGVMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBub2RlVmlzdWFscyA9IG5ldyBNYXA8Tm9kZUlkLCBOb2RlVmlzdWFsPigpO1xuICBwcml2YXRlIGR1c3RNb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgbWFwUmVjdCA9IHsgeDogMCwgeTogMCwgd2lkdGg6IDEyODAsIGhlaWdodDogNzIwIH07XG4gIHByaXZhdGUgZWxhcHNlZFRpbWUgPSAwO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIHN0b3JlQ2hhbmdlSGFuZGxlcj86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgbm9kZUNvbXBsZXRlZEhhbmRsZXI/OiAoaWQ6IE5vZGVJZCwgbmV3bHlVbmxvY2tlZDogTm9kZUlkW10pID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3Ioc3RvcmU/OiBFeGhpYml0aW9uU3RvcmUsIGF1ZGlvPzogTXVzZXVtQXVkaW8pIHtcbiAgICBzdXBlcih7IGtleTogJ01hcFNjZW5lJyB9KTtcbiAgICBpZiAoc3RvcmUpIHRoaXMuc3RvcmUgPSBzdG9yZTtcbiAgICBpZiAoYXVkaW8pIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgfVxuXG4gIGluaXQoZGF0YT86IHsgc3RvcmU/OiBFeGhpYml0aW9uU3RvcmU7IGF1ZGlvPzogTXVzZXVtQXVkaW8gfSk6IHZvaWQge1xuICAgIGlmIChkYXRhPy5zdG9yZSkgdGhpcy5zdG9yZSA9IGRhdGEuc3RvcmU7XG4gICAgaWYgKGRhdGE/LmF1ZGlvKSB0aGlzLmF1ZGlvID0gZGF0YS5hdWRpbztcbiAgICB0aGlzLmVsYXBzZWRUaW1lID0gMDtcbiAgICB0aGlzLm5vZGVWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5yb3V0ZUxhYmVscyA9IFtdO1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2FyY2hpdmFsX21hcCcpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FyY2hpdmFsX21hcCcsICdhc3NldHMvYmFja2dyb3VuZHMvYXJjaGl2YWxfbWFwLnBuZycpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgSElTVE9SSUNBTF9OT0RFUykge1xuICAgICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cyhub2RlLnNwcml0ZUtleSkpIHtcbiAgICAgICAgdGhpcy5sb2FkLmltYWdlKG5vZGUuc3ByaXRlS2V5LCBub2RlLnNwcml0ZVBhdGgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMyYjIyMTgnKTtcblxuICAgIHRoaXMubWFwSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYXJjaGl2YWxfbWFwJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnJvdXRlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZ2xvd0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIFN1YnRsZSBmbG9hdGluZyBhcmNoaXZhbCBkdXN0IG1vdGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoXG4gICAgICAgIE1hdGgucmFuZG9tKCkgKiB0aGlzLnNjYWxlLndpZHRoLFxuICAgICAgICBNYXRoLnJhbmRvbSgpICogdGhpcy5zY2FsZS5oZWlnaHQsXG4gICAgICAgIDEuMiArIE1hdGgucmFuZG9tKCkgKiAxLjgsXG4gICAgICAgIDB4ZjdkZmE0LFxuICAgICAgICAwLjJcbiAgICAgICk7XG4gICAgICB0aGlzLmR1c3RNb3Rlcy5wdXNoKHtcbiAgICAgICAgZG90LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOSxcbiAgICAgICAgdnk6IC0zIC0gTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgIGJhc2VBbHBoYTogMC4xMiArIE1hdGgucmFuZG9tKCkgKiAwLjIsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgaW50ZXJhY3RpdmUgbWVkYWxsaW9ucyBmb3IgZWFjaCBoaXN0b3JpY2FsIG5vZGVcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgSElTVE9SSUNBTF9OT0RFUykge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgICBjb25zdCBvdXRlckhhbG8gPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNTYsIDB4ZTBiNDU3LCAwLjApO1xuICAgICAgY29uc3QgZ2xvd1JpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNDQsIDB4ZjJjOTZiLCAwLjApO1xuICAgICAgZ2xvd1Jpbmcuc2V0U3Ryb2tlU3R5bGUoMi41LCAweGUwYjQ1NywgMC43KTtcblxuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgbm9kZS5zcHJpdGVLZXkpLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIC8vIFByZXNlcnZlZCBicmFzcy1lbWVyYWxkIGNvbXBsZXRpb24gc2VhbCBiYWRnZVxuICAgICAgY29uc3Qgc2VhbENpcmNsZSA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoMCwgMCwgMTIsIDB4MmQ1YTQzLCAxKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmMmQxN2IsIDEpO1xuICAgICAgY29uc3Qgc2VhbENoZWNrID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJ1x1MjcxMycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZkZjZlNicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgY29uc3Qgc2VhbEJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKDI4LCAtMjYsIFtzZWFsQ2lyY2xlLCBzZWFsQ2hlY2tdKTtcbiAgICAgIHNlYWxCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgLy8gQ29tcGFjdCBzZXBpYSBuYW1lcGxhdGUgYmVuZWF0aCBtZWRhbGxpb25cbiAgICAgIGNvbnN0IGxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDQ4LCBub2RlLnNob3J0VGl0bGUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZkZjZlNicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiAtMSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgICBjb25zdCBwYWRYID0gMTI7XG4gICAgICBjb25zdCBwYWRZID0gNTtcbiAgICAgIGNvbnN0IGxhYmVsQmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKFxuICAgICAgICAgIDAsXG4gICAgICAgICAgNDggKyBsYWJlbFRleHQuaGVpZ2h0IC8gMixcbiAgICAgICAgICBsYWJlbFRleHQud2lkdGggKyBwYWRYICogMixcbiAgICAgICAgICBsYWJlbFRleHQuaGVpZ2h0ICsgcGFkWSAqIDIsXG4gICAgICAgICAgMHgxZjMzNTIsXG4gICAgICAgICAgMC45XG4gICAgICAgIClcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDEuMiwgMHhkNGE2NGEsIDAuODUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtvdXRlckhhbG8sIGdsb3dSaW5nLCBzcHJpdGUsIHNlYWxCYWRnZSwgbGFiZWxCZywgbGFiZWxUZXh0XSk7XG5cbiAgICAgIGNvbnN0IGhpdFJhZGl1cyA9IDQ2O1xuICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKFxuICAgICAgICBuZXcgUGhhc2VyLkdlb20uQ2lyY2xlKDAsIDAsIGhpdFJhZGl1cyksXG4gICAgICAgIFBoYXNlci5HZW9tLkNpcmNsZS5Db250YWluc1xuICAgICAgKTtcbiAgICAgIGlmIChjb250YWluZXIuaW5wdXQpIHtcbiAgICAgICAgY29udGFpbmVyLmlucHV0LmN1cnNvciA9ICdwb2ludGVyJztcbiAgICAgIH1cblxuICAgICAgY29uc3QgdmlzdWFsOiBOb2RlVmlzdWFsID0ge1xuICAgICAgICBub2RlLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGdsb3dSaW5nLFxuICAgICAgICBvdXRlckhhbG8sXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgc2VhbEJhZGdlLFxuICAgICAgICBsYWJlbEJnLFxuICAgICAgICBsYWJlbFRleHQsXG4gICAgICAgIHdvcmxkWDogMCxcbiAgICAgICAgd29ybGRZOiAwLFxuICAgICAgICBiYXNlU2NhbGU6IDAuMjgsXG4gICAgICAgIGhvdmVyU2NhbGU6IDEsXG4gICAgICB9O1xuXG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zdG9yZS5nZXRTbmFwc2hvdCgpLm1vZGFsT3BlbiAhPT0gJ25vbmUnKSByZXR1cm47XG4gICAgICAgIHRoaXMuc3RvcmUuc2V0SG92ZXJlZE5vZGUobm9kZS5pZCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUhvdmVyKCk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zdG9yZS5nZXRTbmFwc2hvdCgpLmhvdmVyZWROb2RlID09PSBub2RlLmlkKSB7XG4gICAgICAgICAgdGhpcy5zdG9yZS5zZXRIb3ZlcmVkTm9kZShudWxsKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBzbmFwID0gdGhpcy5zdG9yZS5nZXRTbmFwc2hvdCgpO1xuICAgICAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzbmFwLm1vZGFsT3BlbiAhPT0gJ25vbmUnKSByZXR1cm47XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgaWYgKHRoaXMuc3RvcmUuaXNVbmxvY2tlZChub2RlLmlkKSkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVBhcmNobWVudCgpO1xuICAgICAgICAgIHRoaXMuc3RvcmUuc2VsZWN0Tm9kZShub2RlLmlkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlSZXRyeSgpO1xuICAgICAgICAgIHRoaXMuc3RvcmUuc2V0SG92ZXJlZE5vZGUobm9kZS5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLm5vZGVWaXN1YWxzLnNldChub2RlLmlkLCB2aXN1YWwpO1xuICAgIH1cblxuICAgIC8vIENyZWF0ZSBmbG9hdGluZyByb3V0ZSBsYWJlbHMgKHNob3duIG9ubHkgd2hlbiBhIHJvdXRlIGlzIGlsbHVtaW5hdGVkKVxuICAgIGZvciAoY29uc3Qgcm91dGUgb2YgUk9VVEVfQ09OTkVDVElPTlMpIHtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHJvdXRlLmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZGY2ZTYnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMzEsIDUxLCA4MiwgMC44OCknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNywgeTogMyB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoOClcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5yb3V0ZUxhYmVscy5wdXNoKHR4dCk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRNYXAoKTtcbiAgICB0aGlzLnN5bmNWaXN1YWxTdGF0ZXMoKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0TWFwKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5zdG9yZUNoYW5nZUhhbmRsZXIgPSAoKSA9PiB7XG4gICAgICB0aGlzLnN5bmNWaXN1YWxTdGF0ZXMoKTtcbiAgICB9O1xuICAgIHRoaXMuc3RvcmUub24oJ2NoYW5nZScsIHRoaXMuc3RvcmVDaGFuZ2VIYW5kbGVyKTtcblxuICAgIHRoaXMubm9kZUNvbXBsZXRlZEhhbmRsZXIgPSAoX2lkLCBuZXdseVVubG9ja2VkKSA9PiB7XG4gICAgICBmb3IgKGNvbnN0IHVubG9ja2VkSWQgb2YgbmV3bHlVbmxvY2tlZCkge1xuICAgICAgICBjb25zdCB2aXMgPSB0aGlzLm5vZGVWaXN1YWxzLmdldCh1bmxvY2tlZElkKTtcbiAgICAgICAgaWYgKHZpcykge1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgICAgICAgc2NhbGU6IHsgZnJvbTogMS4yNCwgdG86IDEuMCB9LFxuICAgICAgICAgICAgZHVyYXRpb246IDUyMCxcbiAgICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLnN0b3JlLm9uKCdub2RlQ29tcGxldGVkJywgdGhpcy5ub2RlQ29tcGxldGVkSGFuZGxlcik7XG5cbiAgICBjb25zdCBvbktleURvd24gPSAoZXY6IEtleWJvYXJkRXZlbnQpOiB2b2lkID0+IHtcbiAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLnN0b3JlLmdldFNuYXBzaG90KCk7XG4gICAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzbmFwLm1vZGFsT3BlbiAhPT0gJ25vbmUnKSByZXR1cm47XG4gICAgICBjb25zdCBpZHMgPSBISVNUT1JJQ0FMX05PREVTLm1hcCgobikgPT4gbi5pZCk7XG4gICAgICBpZiAoXG4gICAgICAgIGV2LmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8XG4gICAgICAgIGV2LmtleSA9PT0gJ0Fycm93RG93bicgfHxcbiAgICAgICAgZXYua2V5ID09PSAnZCcgfHxcbiAgICAgICAgZXYua2V5ID09PSAnRCdcbiAgICAgICkge1xuICAgICAgICBjb25zdCBjdXIgPSBzbmFwLmhvdmVyZWROb2RlID8gaWRzLmluZGV4T2Yoc25hcC5ob3ZlcmVkTm9kZSkgOiAtMTtcbiAgICAgICAgY29uc3QgbmV4dCA9IGlkc1soY3VyICsgMSkgJSBpZHMubGVuZ3RoXTtcbiAgICAgICAgdGhpcy5zdG9yZS5zZXRIb3ZlcmVkTm9kZShuZXh0KTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5SG92ZXIoKTtcbiAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgIGV2LmtleSA9PT0gJ0Fycm93TGVmdCcgfHxcbiAgICAgICAgZXYua2V5ID09PSAnQXJyb3dVcCcgfHxcbiAgICAgICAgZXYua2V5ID09PSAnYScgfHxcbiAgICAgICAgZXYua2V5ID09PSAnQSdcbiAgICAgICkge1xuICAgICAgICBjb25zdCBjdXIgPSBzbmFwLmhvdmVyZWROb2RlID8gaWRzLmluZGV4T2Yoc25hcC5ob3ZlcmVkTm9kZSkgOiAwO1xuICAgICAgICBjb25zdCBuZXh0ID0gaWRzWyhjdXIgLSAxICsgaWRzLmxlbmd0aCkgJSBpZHMubGVuZ3RoXTtcbiAgICAgICAgdGhpcy5zdG9yZS5zZXRIb3ZlcmVkTm9kZShuZXh0KTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5SG92ZXIoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IHNuYXAuaG92ZXJlZE5vZGUgPz8gJ3dlc3RfYWZyaWNhX3JpY2UnO1xuICAgICAgICBpZiAodGhpcy5zdG9yZS5pc1VubG9ja2VkKHRhcmdldCkpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5UGFyY2htZW50KCk7XG4gICAgICAgICAgdGhpcy5zdG9yZS5zZWxlY3ROb2RlKHRhcmdldCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25LZXlEb3duKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbktleURvd24pO1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnN0b3JlQ2hhbmdlSGFuZGxlcikge1xuICAgICAgICB0aGlzLnN0b3JlLm9mZignY2hhbmdlJywgdGhpcy5zdG9yZUNoYW5nZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMubm9kZUNvbXBsZXRlZEhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zdG9yZS5vZmYoJ25vZGVDb21wbGV0ZWQnLCB0aGlzLm5vZGVDb21wbGV0ZWRIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0TWFwKCk6IHZvaWQge1xuICAgIGNvbnN0IHZ3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSB2aCA+IHZ3O1xuICAgIGNvbnN0IGlzQ29tcGFjdEhlaWdodCA9IHZoIDwgNDYwO1xuXG4gICAgLy8gUmVzZXJ2ZSBzYWZlIG1hcmdpbnMgZm9yIHRvcCBIVUQgYW5kIGJvdHRvbSB0aW1lbGluZSBzY3J1YmJlclxuICAgIGNvbnN0IHRvcFNhZmUgPSBpc0NvbXBhY3RIZWlnaHQgPyA1MiA6IDc2O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBpc0NvbXBhY3RIZWlnaHQgPyA1NCA6IDg0O1xuICAgIGNvbnN0IHNpZGVTYWZlID0gaXNQb3J0cmFpdCA/IDE4IDogMjg7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyNDAsIHZ3IC0gc2lkZVNhZmUgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMDAsIHZoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgLy8gRmlsbCB2aWV3cG9ydCB3aXRoIGFyY2hpdmFsIG1hcCBiYWNrZ3JvdW5kIHNlYW1sZXNzbHlcbiAgICBjb25zdCB0ZXhXID0gMjA0ODtcbiAgICBjb25zdCB0ZXhIID0gMTAyNDtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgodncgLyB0ZXhXLCB2aCAvIHRleEgpO1xuICAgIHRoaXMubWFwSW1hZ2VcbiAgICAgIC5zZXRQb3NpdGlvbih2dyAvIDIsIHZoIC8gMilcbiAgICAgIC5zZXREaXNwbGF5U2l6ZSh0ZXhXICogY292ZXJTY2FsZSwgdGV4SCAqIGNvdmVyU2NhbGUpO1xuXG4gICAgLy8gQ29tcHV0ZSBhIGNsZWFuIGlubmVyIHByb2plY3Rpb24gcmVjdCB3aGVyZSBhbGwgNiBub2RlcyBmaXQgY29tZm9ydGFibHkgd2l0aG91dCBjbGlwcGluZ1xuICAgIGNvbnN0IHRhcmdldEFzcGVjdCA9IGlzUG9ydHJhaXQgPyAxLjA1IDogMS43NTtcbiAgICBsZXQgcHJvalcgPSBhdmFpbFc7XG4gICAgbGV0IHByb2pIID0gcHJvalcgLyB0YXJnZXRBc3BlY3Q7XG4gICAgaWYgKHByb2pIID4gYXZhaWxIKSB7XG4gICAgICBwcm9qSCA9IGF2YWlsSDtcbiAgICAgIHByb2pXID0gcHJvakggKiB0YXJnZXRBc3BlY3Q7XG4gICAgfVxuXG4gICAgdGhpcy5tYXBSZWN0ID0ge1xuICAgICAgeDogKHZ3IC0gcHJvalcpIC8gMixcbiAgICAgIHk6IHRvcFNhZmUgKyAoYXZhaWxIIC0gcHJvakgpIC8gMixcbiAgICAgIHdpZHRoOiBwcm9qVyxcbiAgICAgIGhlaWdodDogcHJvakgsXG4gICAgfTtcblxuICAgIGNvbnN0IG1lZGFsbGlvblB4ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICBNYXRoLm1pbihwcm9qVywgcHJvakgpICogKGlzUG9ydHJhaXQgPyAwLjE3NSA6IDAuMTU1KSxcbiAgICAgIDU0LFxuICAgICAgODJcbiAgICApO1xuICAgIGNvbnN0IGJhc2VTcHJpdGVTY2FsZSA9IG1lZGFsbGlvblB4IC8gMjU2O1xuICAgIGNvbnN0IGZvbnRTaXplID0gaXNQb3J0cmFpdCB8fCBpc0NvbXBhY3RIZWlnaHQgPyAnMTFweCcgOiAnMTNweCc7XG5cbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLm5vZGVWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICAvLyBTbGlnaHRseSBjb21wcmVzcyB4LXNwYW4gb24gbmFycm93IHBvcnRyYWl0IHNjcmVlbnMgc28gbGFiZWxzIHN0YXkgaW5zaWRlIHZpZXdwb3J0XG4gICAgICBjb25zdCBueCA9IGlzUG9ydHJhaXRcbiAgICAgICAgPyBQaGFzZXIuTWF0aC5MaW5lYXIoMC4xNiwgMC44NCwgKHZpcy5ub2RlLm54IC0gMC4xNikgLyAwLjcyKVxuICAgICAgICA6IHZpcy5ub2RlLm54O1xuICAgICAgY29uc3QgbnkgPSB2aXMubm9kZS5ueTtcblxuICAgICAgdmlzLndvcmxkWCA9IHRoaXMubWFwUmVjdC54ICsgbnggKiB0aGlzLm1hcFJlY3Qud2lkdGg7XG4gICAgICB2aXMud29ybGRZID0gdGhpcy5tYXBSZWN0LnkgKyBueSAqIHRoaXMubWFwUmVjdC5oZWlnaHQ7XG4gICAgICB2aXMuYmFzZVNjYWxlID0gYmFzZVNwcml0ZVNjYWxlO1xuXG4gICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHZpcy53b3JsZFgsIHZpcy53b3JsZFkpO1xuICAgICAgdmlzLnNwcml0ZS5zZXRTY2FsZShiYXNlU3ByaXRlU2NhbGUpO1xuXG4gICAgICBjb25zdCByYWRpdXMgPSBtZWRhbGxpb25QeCAqIDAuNTI7XG4gICAgICB2aXMuZ2xvd1Jpbmcuc2V0UmFkaXVzKHJhZGl1cyArIDYpO1xuICAgICAgdmlzLm91dGVySGFsby5zZXRSYWRpdXMocmFkaXVzICsgMTgpO1xuICAgICAgdmlzLnNlYWxCYWRnZS5zZXRQb3NpdGlvbihyYWRpdXMgKiAwLjcyLCAtcmFkaXVzICogMC42OCk7XG5cbiAgICAgIHZpcy5sYWJlbFRleHQuc2V0Rm9udFNpemUoZm9udFNpemUpO1xuICAgICAgdmlzLmxhYmVsVGV4dC5zZXRQb3NpdGlvbigwLCByYWRpdXMgKyA3KTtcbiAgICAgIGNvbnN0IHBhZFggPSBpc1BvcnRyYWl0ID8gNyA6IDEwO1xuICAgICAgY29uc3QgcGFkWSA9IDQ7XG4gICAgICB2aXMubGFiZWxCZy5zZXRQb3NpdGlvbigwLCByYWRpdXMgKyA3ICsgdmlzLmxhYmVsVGV4dC5oZWlnaHQgLyAyKTtcbiAgICAgIHZpcy5sYWJlbEJnLnNldFNpemUoXG4gICAgICAgIHZpcy5sYWJlbFRleHQud2lkdGggKyBwYWRYICogMixcbiAgICAgICAgdmlzLmxhYmVsVGV4dC5oZWlnaHQgKyBwYWRZICogMlxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEFjdGl2ZUZvY3VzTm9kZUlkKCk6IE5vZGVJZCB8IG51bGwge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnN0b3JlLmdldFNuYXBzaG90KCk7XG4gICAgaWYgKHNuYXAuaG92ZXJlZE5vZGUpIHJldHVybiBzbmFwLmhvdmVyZWROb2RlO1xuICAgIGlmIChzbmFwLnNlbGVjdGVkTm9kZSkgcmV0dXJuIHNuYXAuc2VsZWN0ZWROb2RlO1xuICAgIGlmIChzbmFwLnR1dG9yaWFsQWN0aXZlKSByZXR1cm4gJ3dlc3RfYWZyaWNhX3JpY2UnO1xuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBZGphY2VudE5vZGVJZHMoZm9jdXNJZDogTm9kZUlkIHwgbnVsbCk6IFNldDxOb2RlSWQ+IHtcbiAgICBjb25zdCBzZXQgPSBuZXcgU2V0PE5vZGVJZD4oKTtcbiAgICBpZiAoIWZvY3VzSWQpIHJldHVybiBzZXQ7XG4gICAgZm9yIChjb25zdCByIG9mIFJPVVRFX0NPTk5FQ1RJT05TKSB7XG4gICAgICBpZiAoci5mcm9tID09PSBmb2N1c0lkKSBzZXQuYWRkKHIudG8pO1xuICAgICAgaWYgKHIudG8gPT09IGZvY3VzSWQpIHNldC5hZGQoci5mcm9tKTtcbiAgICB9XG4gICAgcmV0dXJuIHNldDtcbiAgfVxuXG4gIHByaXZhdGUgbWF0Y2hlc0VyYShub2RlOiBIaXN0b3JpY2FsTm9kZSwgYWN0aXZlRXJhOiBFcmFJZCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBhY3RpdmVFcmEgPT09ICdhbGwnIHx8IG5vZGUuZXJhID09PSBhY3RpdmVFcmE7XG4gIH1cblxuICBwcml2YXRlIHN5bmNWaXN1YWxTdGF0ZXMoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc3RvcmUuZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBmb2N1c0lkID0gdGhpcy5nZXRBY3RpdmVGb2N1c05vZGVJZCgpO1xuICAgIGNvbnN0IGFkamFjZW50ID0gdGhpcy5nZXRBZGphY2VudE5vZGVJZHMoZm9jdXNJZCk7XG5cbiAgICBmb3IgKGNvbnN0IFtpZCwgdmlzXSBvZiB0aGlzLm5vZGVWaXN1YWxzLmVudHJpZXMoKSkge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnN0b3JlLmlzVW5sb2NrZWQoaWQpO1xuICAgICAgY29uc3QgY29tcGxldGVkID0gdGhpcy5zdG9yZS5pc0NvbXBsZXRlZChpZCk7XG4gICAgICBjb25zdCBpbkVyYSA9IHRoaXMubWF0Y2hlc0VyYSh2aXMubm9kZSwgc25hcC5hY3RpdmVFcmEpO1xuICAgICAgY29uc3QgaXNGb2N1c2VkID0gZm9jdXNJZCA9PT0gaWQ7XG4gICAgICBjb25zdCBpc0FkamFjZW50ID0gYWRqYWNlbnQuaGFzKGlkKTtcblxuICAgICAgdmlzLnNlYWxCYWRnZS5zZXRWaXNpYmxlKGNvbXBsZXRlZCk7XG5cbiAgICAgIGlmICghaW5FcmEpIHtcbiAgICAgICAgdmlzLmNvbnRhaW5lci5zZXRBbHBoYSgwLjMyKTtcbiAgICAgIH0gZWxzZSBpZiAoIXVubG9ja2VkKSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0QWxwaGEoaXNBZGphY2VudCA/IDAuNzggOiAwLjUyKTtcbiAgICAgICAgdmlzLnNwcml0ZS5zZXRUaW50KDB4OWE4ODcwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0QWxwaGEoMSk7XG4gICAgICAgIHZpcy5zcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChjb21wbGV0ZWQpIHtcbiAgICAgICAgdmlzLmdsb3dSaW5nLnNldFN0cm9rZVN0eWxlKDIuNSwgMHg1OWE2N2EsIDAuOSk7XG4gICAgICB9IGVsc2UgaWYgKGlzRm9jdXNlZCB8fCBpc0FkamFjZW50KSB7XG4gICAgICAgIHZpcy5nbG93UmluZy5zZXRTdHJva2VTdHlsZSgzLCAweGYyYzk2YiwgMC45NSk7XG4gICAgICB9IGVsc2UgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIHZpcy5nbG93UmluZy5zZXRTdHJva2VTdHlsZSgyLCAweGQ0YTY0YSwgMC42NSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2aXMuZ2xvd1Jpbmcuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDdkNmI1NCwgMC4zNSk7XG4gICAgICB9XG5cbiAgICAgIHZpcy5sYWJlbEJnLnNldEZpbGxTdHlsZShcbiAgICAgICAgaXNGb2N1c2VkID8gMHgyZTRjNzggOiBjb21wbGV0ZWQgPyAweDI0NDczNiA6IDB4MWYzMzUyLFxuICAgICAgICBpc0ZvY3VzZWQgPyAwLjk2IDogMC44NlxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltU3RlcChNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpKTtcbiAgfVxuXG4gIHNpbVN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gZHQ7XG4gICAgY29uc3QgdCA9IHRoaXMuZWxhcHNlZFRpbWU7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc3RvcmUuZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBmb2N1c0lkID0gdGhpcy5nZXRBY3RpdmVGb2N1c05vZGVJZCgpO1xuICAgIGNvbnN0IGFkamFjZW50ID0gdGhpcy5nZXRBZGphY2VudE5vZGVJZHMoZm9jdXNJZCk7XG5cbiAgICAvLyBBbmltYXRlIHN1YnRsZSBkdXN0IG1vdGVzXG4gICAgY29uc3QgdncgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHZoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChjb25zdCBtb3RlIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBtb3RlLmRvdC54ICs9IG1vdGUudnggKiBkdDtcbiAgICAgIG1vdGUuZG90LnkgKz0gbW90ZS52eSAqIGR0O1xuICAgICAgaWYgKG1vdGUuZG90LnkgPCAtMTApIHtcbiAgICAgICAgbW90ZS5kb3QueSA9IHZoICsgMTA7XG4gICAgICAgIG1vdGUuZG90LnggPSBNYXRoLnJhbmRvbSgpICogdnc7XG4gICAgICB9XG4gICAgICBpZiAobW90ZS5kb3QueCA8IC0xMCkgbW90ZS5kb3QueCA9IHZ3ICsgMTA7XG4gICAgICBpZiAobW90ZS5kb3QueCA+IHZ3ICsgMTApIG1vdGUuZG90LnggPSAtMTA7XG4gICAgICBtb3RlLmRvdC5zZXRBbHBoYShcbiAgICAgICAgbW90ZS5iYXNlQWxwaGEgKiAoMC42NSArIDAuMzUgKiBNYXRoLnNpbih0ICogMS40ICsgbW90ZS5waGFzZSkpXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgbm9kZSBnbG93IHB1bHNlcyBhbmQgc21vb3RoIGhvdmVyIHNjYWxlXG4gICAgZm9yIChjb25zdCBbaWQsIHZpc10gb2YgdGhpcy5ub2RlVmlzdWFscy5lbnRyaWVzKCkpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zdG9yZS5pc1VubG9ja2VkKGlkKTtcbiAgICAgIGNvbnN0IGNvbXBsZXRlZCA9IHRoaXMuc3RvcmUuaXNDb21wbGV0ZWQoaWQpO1xuICAgICAgY29uc3QgaXNGb2N1c2VkID0gZm9jdXNJZCA9PT0gaWQ7XG4gICAgICBjb25zdCBpc0FkamFjZW50ID0gYWRqYWNlbnQuaGFzKGlkKTtcbiAgICAgIGNvbnN0IGluRXJhID0gdGhpcy5tYXRjaGVzRXJhKHZpcy5ub2RlLCBzbmFwLmFjdGl2ZUVyYSk7XG5cbiAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gaXNGb2N1c2VkID8gMS4xMSA6IGlzQWRqYWNlbnQgPyAxLjA1IDogMS4wO1xuICAgICAgdmlzLmhvdmVyU2NhbGUgPSBQaGFzZXIuTWF0aC5MaW5lYXIodmlzLmhvdmVyU2NhbGUsIHRhcmdldFNjYWxlLCBNYXRoLm1pbigxLCBkdCAqIDEwKSk7XG4gICAgICB2aXMuY29udGFpbmVyLnNldFNjYWxlKHZpcy5ob3ZlclNjYWxlKTtcblxuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0ICogMi42ICsgdmlzLm5vZGUubnggKiA1KTtcbiAgICAgIGlmICghaW5FcmEpIHtcbiAgICAgICAgdmlzLm91dGVySGFsby5zZXRBbHBoYSgwKTtcbiAgICAgICAgdmlzLmdsb3dSaW5nLnNldEFscGhhKDAuMTUpO1xuICAgICAgfSBlbHNlIGlmIChpc0ZvY3VzZWQpIHtcbiAgICAgICAgdmlzLm91dGVySGFsby5zZXRGaWxsU3R5bGUoMHhlOGJkNWQsIDAuMjQgKyAwLjE0ICogcHVsc2UpO1xuICAgICAgICB2aXMub3V0ZXJIYWxvLnNldEFscGhhKDEpO1xuICAgICAgICB2aXMuZ2xvd1Jpbmcuc2V0QWxwaGEoMC45NSk7XG4gICAgICB9IGVsc2UgaWYgKGlzQWRqYWNlbnQpIHtcbiAgICAgICAgLy8gQXJjaGl2YWwgc2VwaWEtZ29sZCBnbG93IGlsbHVtaW5hdGluZyBhZGphY2VudCBjb25uZWN0ZWQgbm9kZXMhXG4gICAgICAgIHZpcy5vdXRlckhhbG8uc2V0RmlsbFN0eWxlKDB4ZTBiNDU3LCAwLjE4ICsgMC4xNCAqIHB1bHNlKTtcbiAgICAgICAgdmlzLm91dGVySGFsby5zZXRBbHBoYSgxKTtcbiAgICAgICAgdmlzLmdsb3dSaW5nLnNldEFscGhhKDAuODUpO1xuICAgICAgfSBlbHNlIGlmICh1bmxvY2tlZCAmJiAhY29tcGxldGVkKSB7XG4gICAgICAgIHZpcy5vdXRlckhhbG8uc2V0RmlsbFN0eWxlKDB4ZDlhYjRjLCAwLjA4ICsgMC4wOSAqIHB1bHNlKTtcbiAgICAgICAgdmlzLm91dGVySGFsby5zZXRBbHBoYSgxKTtcbiAgICAgICAgdmlzLmdsb3dSaW5nLnNldEFscGhhKDAuNjUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdmlzLm91dGVySGFsby5zZXRBbHBoYSgwKTtcbiAgICAgICAgdmlzLmdsb3dSaW5nLnNldEFscGhhKGNvbXBsZXRlZCA/IDAuNyA6IDAuMjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgY3VsdHVyYWwtcHJlc2VydmF0aW9uIHJvdXRlcyB3aXRoIGFyY2hpdmFsIHNlcGlhIGdsb3cgZWZmZWN0c1xuICAgIHRoaXMucm91dGVHcmFwaGljcy5jbGVhcigpO1xuICAgIHRoaXMuZ2xvd0dyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICBST1VURV9DT05ORUNUSU9OUy5mb3JFYWNoKChyb3V0ZSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBmcm9tVmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQocm91dGUuZnJvbSk7XG4gICAgICBjb25zdCB0b1ZpcyA9IHRoaXMubm9kZVZpc3VhbHMuZ2V0KHJvdXRlLnRvKTtcbiAgICAgIGlmICghZnJvbVZpcyB8fCAhdG9WaXMpIHJldHVybjtcblxuICAgICAgY29uc3QgaXNJbGx1bWluYXRlZCA9IGZvY3VzSWQgPT09IHJvdXRlLmZyb20gfHwgZm9jdXNJZCA9PT0gcm91dGUudG87XG4gICAgICBjb25zdCBib3RoVW5sb2NrZWQgPVxuICAgICAgICB0aGlzLnN0b3JlLmlzVW5sb2NrZWQocm91dGUuZnJvbSkgJiYgdGhpcy5zdG9yZS5pc1VubG9ja2VkKHJvdXRlLnRvKTtcbiAgICAgIGNvbnN0IGVyYVZpc2libGUgPVxuICAgICAgICB0aGlzLm1hdGNoZXNFcmEoZnJvbVZpcy5ub2RlLCBzbmFwLmFjdGl2ZUVyYSkgfHxcbiAgICAgICAgdGhpcy5tYXRjaGVzRXJhKHRvVmlzLm5vZGUsIHNuYXAuYWN0aXZlRXJhKTtcblxuICAgICAgY29uc3QgbWlkWCA9IChmcm9tVmlzLndvcmxkWCArIHRvVmlzLndvcmxkWCkgLyAyO1xuICAgICAgY29uc3QgbWlkWSA9IChmcm9tVmlzLndvcmxkWSArIHRvVmlzLndvcmxkWSkgLyAyICsgcm91dGUuY3VydmVPZmZzZXQ7XG4gICAgICBjb25zdCBjdXJ2ZSA9IG5ldyBQaGFzZXIuQ3VydmVzLlF1YWRyYXRpY0JlemllcihcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoZnJvbVZpcy53b3JsZFgsIGZyb21WaXMud29ybGRZKSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIobWlkWCwgbWlkWSksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHRvVmlzLndvcmxkWCwgdG9WaXMud29ybGRZKVxuICAgICAgKTtcblxuICAgICAgaWYgKCFlcmFWaXNpYmxlKSB7XG4gICAgICAgIHRoaXMucm91dGVHcmFwaGljcy5saW5lU3R5bGUoMS41LCAweDZiNTg0MiwgMC4xNCk7XG4gICAgICAgIGN1cnZlLmRyYXcodGhpcy5yb3V0ZUdyYXBoaWNzLCAyNCk7XG4gICAgICAgIHRoaXMucm91dGVMYWJlbHNbaWR4XT8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGlzSWxsdW1pbmF0ZWQpIHtcbiAgICAgICAgLy8gTXVsdGktbGF5ZXJlZCBnZW50bGUgc2VwaWEvZ29sZCBhcmNoaXZhbCBnbG93XG4gICAgICAgIHRoaXMuZ2xvd0dyYXBoaWNzLmxpbmVTdHlsZSgxMiwgMHhlOGJkNWQsIDAuMTYpO1xuICAgICAgICBjdXJ2ZS5kcmF3KHRoaXMuZ2xvd0dyYXBoaWNzLCAzMik7XG4gICAgICAgIHRoaXMuZ2xvd0dyYXBoaWNzLmxpbmVTdHlsZSg2LCAweGYyY2Q3NCwgMC4zNCk7XG4gICAgICAgIGN1cnZlLmRyYXcodGhpcy5nbG93R3JhcGhpY3MsIDMyKTtcbiAgICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4ZmZmMGMyLCAwLjkyKTtcbiAgICAgICAgY3VydmUuZHJhdyh0aGlzLnJvdXRlR3JhcGhpY3MsIDMyKTtcblxuICAgICAgICAvLyBGbG93aW5nIGx1bWlub3VzIGFyY2hpdmFsIHNwYXJrIHRyYXZlbGluZyBhbG9uZyB0aGUgaWxsdW1pbmF0ZWQgcm91dGVcbiAgICAgICAgY29uc3QgdSA9ICh0ICogMC4zNiArIGlkeCAqIDAuMjMpICUgMTtcbiAgICAgICAgY29uc3QgcHQgPSBjdXJ2ZS5nZXRQb2ludCh1KTtcbiAgICAgICAgdGhpcy5nbG93R3JhcGhpY3MuZmlsbFN0eWxlKDB4ZmZmNGNmLCAwLjkpO1xuICAgICAgICB0aGlzLmdsb3dHcmFwaGljcy5maWxsQ2lyY2xlKHB0LngsIHB0LnksIDQuNSk7XG4gICAgICAgIHRoaXMuZ2xvd0dyYXBoaWNzLmZpbGxTdHlsZSgweGU4YmQ1ZCwgMC4zNSk7XG4gICAgICAgIHRoaXMuZ2xvd0dyYXBoaWNzLmZpbGxDaXJjbGUocHQueCwgcHQueSwgMTApO1xuXG4gICAgICAgIGNvbnN0IGxhYmVsUHQgPSBjdXJ2ZS5nZXRQb2ludCgwLjUpO1xuICAgICAgICBjb25zdCBsYWJlbCA9IHRoaXMucm91dGVMYWJlbHNbaWR4XTtcbiAgICAgICAgaWYgKGxhYmVsKSB7XG4gICAgICAgICAgbGFiZWwuc2V0UG9zaXRpb24obGFiZWxQdC54LCBsYWJlbFB0LnkgLSAxMik7XG4gICAgICAgICAgbGFiZWwuc2V0VmlzaWJsZSh0aGlzLnNjYWxlLndpZHRoID49IDUyMCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucm91dGVHcmFwaGljcy5saW5lU3R5bGUoXG4gICAgICAgICAgYm90aFVubG9ja2VkID8gMi4yIDogMS41LFxuICAgICAgICAgIGJvdGhVbmxvY2tlZCA/IDB4MmE0NDZiIDogMHg2YjU4NDIsXG4gICAgICAgICAgYm90aFVubG9ja2VkID8gMC42MiA6IDAuMzJcbiAgICAgICAgKTtcbiAgICAgICAgY3VydmUuZHJhdyh0aGlzLnJvdXRlR3JhcGhpY3MsIDI4KTtcbiAgICAgICAgdGhpcy5yb3V0ZUxhYmVsc1tpZHhdPy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgSGlzdG9yaWNhbE5vZGUsXG4gIE5vZGVJZCxcbiAgUm91dGVDb25uZWN0aW9uLFxuICBUdXRvcmlhbFN0ZXAsXG4gIFZvY2FiVGVybSxcbiAgV2l6YXJkR3VpZGUsXG4gIFdpemFyZElkLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBWT0NBQl9HTE9TU0FSWTogUmVjb3JkPHN0cmluZywgVm9jYWJUZXJtPiA9IHtcbiAgaHlkcm9sb2dpY2FsOiB7XG4gICAgaWQ6ICdoeWRyb2xvZ2ljYWwnLFxuICAgIHRlcm06ICdIeWRyb2xvZ2ljYWwnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnUmVsYXRpbmcgdG8gdGhlIG1vdmVtZW50LCB0aW1pbmcsIGFuZCBjYXJlZnVsIGVuZ2luZWVyaW5nIG9mIHdhdGVyXHUyMDE0c3VjaCBhcyB1c2luZyByaXZlciB0aWRlcywgY2FuYWxzLCBhbmQgZ2F0ZXMgdG8gaXJyaWdhdGUgY3JvcHMuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ01vZGVybiBjaXZpbCBlbmdpbmVlcnMgc3RpbGwgdXNlIHRpZGFsIGdhdGVzIGFuZCB3ZXRsYW5kIGh5ZHJvbG9neSB0byBwcm90ZWN0IGNvYXN0YWwgY2l0aWVzIGFuZCBmYXJtcy4nLFxuICB9LFxuICB0cnVua19nYXRlOiB7XG4gICAgaWQ6ICd0cnVua19nYXRlJyxcbiAgICB0ZXJtOiAnVHJ1bmsgR2F0ZSAoU2x1aWNlKScsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIGhvbGxvdy1sb2cgd2F0ZXIgZ2F0ZSBidWlsdCBpbnRvIGFuIGVhcnRoZW4gZGlrZSB3aXRoIGhhbmdpbmcgZG9vcnMgb24gZWFjaCBlbmQuIEZhcm1lcnMgcmFpc2VkIG9yIGxvd2VyZWQgaXQgdG8gbGV0IGZyZXNod2F0ZXIgcml2ZXIgdGlkZXMgZmxvb2Qgb3IgZHJhaW4gcmljZSBmaWVsZHMuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0Rlc2lnbmVkIGluIFdlc3QgQWZyaWNhIGNlbnR1cmllcyBhZ28sIHdvb2RlbiB0cnVuayBnYXRlcyBiZWNhbWUgdGhlIGJhY2tib25lIG9mIENhcm9saW5hIExvd2NvdW50cnkgYWdyaWN1bHR1cmUuJyxcbiAgfSxcbiAgZW1iYW5rbWVudDoge1xuICAgIGlkOiAnZW1iYW5rbWVudCcsXG4gICAgdGVybTogJ0VtYmFua21lbnQgLyBEaWtlJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0Egc3R1cmR5IHJhaXNlZCB3YWxsIG9mIHBhY2tlZCBjbGF5IGFuZCBlYXJ0aCBidWlsdCBhbG9uZyByaXZlcnMgYW5kIG1hcnNoZXMgdG8gaG9sZCBiYWNrIHNhbHR3YXRlciBhbmQgZGl2aWRlIHdldGxhbmRzIGludG8gbWFuYWdlYWJsZSBncm93aW5nIGZpZWxkcy4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnTWFueSBoaXN0b3JpYyBMb3djb3VudHJ5IGVtYmFua21lbnRzIGJ1aWx0IGJ5IGVuc2xhdmVkIGVuZ2luZWVycyBhcmUgc3RpbGwgdmlzaWJsZSBpbiBTb3V0aCBDYXJvbGluYSBhbmQgR2VvcmdpYSB3aWxkbGlmZSByZWZ1Z2VzIHRvZGF5LicsXG4gIH0sXG4gIG11dHVhbF9haWQ6IHtcbiAgICBpZDogJ211dHVhbF9haWQnLFxuICAgIHRlcm06ICdNdXR1YWwgQWlkJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1Blb3BsZSB2b2x1bnRhcmlseSBzaGFyaW5nIGZvb2QsIHNoZWx0ZXIsIGtub3dsZWRnZSwgYW5kIHByb3RlY3Rpb24gd2l0aCBvbmUgYW5vdGhlciBzbyB0aGUgd2hvbGUgY29tbXVuaXR5IGNhbiBzdXJ2aXZlIGFuZCB0aHJpdmUgdG9nZXRoZXIuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0Zyb20gc2hpcG1hdGUgYm9uZHMgdG8gdmlnaWxhbmNlIGNvbW1pdHRlZXMsIG11dHVhbCBhaWQgbGFpZCB0aGUgZm91bmRhdGlvbiBmb3IgbmVpZ2hib3Job29kIGNvb3BlcmF0aXZlcyBhbmQgY29tbXVuaXR5IHN1cHBvcnQgbmV0d29ya3MgdG9kYXkuJyxcbiAgfSxcbiAgcHJpbWFyeV9zb3VyY2U6IHtcbiAgICBpZDogJ3ByaW1hcnlfc291cmNlJyxcbiAgICB0ZXJtOiAnUHJpbWFyeSBTb3VyY2UnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQW4gb3JpZ2luYWwgcmVjb3JkIGNyZWF0ZWQgZHVyaW5nIHRoZSBoaXN0b3JpY2FsIHBlcmlvZCBiZWluZyBzdHVkaWVkXHUyMDE0c3VjaCBhcyBhIGxlZGdlciwgbWFwLCBsZXR0ZXIsIHdvdmVuIGJhc2tldCwgb3IgZXlld2l0bmVzcyB0ZXN0aW1vbnkuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ011c2V1bSBjdXJhdG9ycyBhbmQgaGlzdG9yaWFucyBleGFtaW5lIHByaW1hcnkgc291cmNlcyBjbG9zZWx5IGJlZm9yZSB3cml0aW5nIGV4aGliaXRpb24gcGxhcXVlcyBzbyBzdG9yaWVzIHN0YXkgZ3JvdW5kZWQgaW4gZXZpZGVuY2UuJyxcbiAgfSxcbiAgZ3VsbGFoX2dlZWNoZWU6IHtcbiAgICBpZDogJ2d1bGxhaF9nZWVjaGVlJyxcbiAgICB0ZXJtOiAnR3VsbGFoIEdlZWNoZWUnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSB2aWJyYW50IEFmcmljYW4gQW1lcmljYW4gY3VsdHVyZSBhbmQgQ3Jlb2xlIGxhbmd1YWdlIGRldmVsb3BlZCBieSBlbnNsYXZlZCBXZXN0IGFuZCBDZW50cmFsIEFmcmljYW5zIGFuZCB0aGVpciBkZXNjZW5kYW50cyBhbG9uZyB0aGUgU2VhIElzbGFuZHMgb2YgU291dGggQ2Fyb2xpbmEsIEdlb3JnaWEsIE5vcnRoIENhcm9saW5hLCBhbmQgRmxvcmlkYS4nLFxuICAgIHJlYWxXb3JsZExpbms6XG4gICAgICAnVGhlIEd1bGxhaCBHZWVjaGVlIEN1bHR1cmFsIEhlcml0YWdlIENvcnJpZG9yIGlzIGEgZmVkZXJhbGx5IHJlY29nbml6ZWQgTmF0aW9uYWwgSGVyaXRhZ2UgQXJlYSBwcmVzZXJ2aW5nIGxpdmluZyB0cmFkaXRpb25zLCBmb29kd2F5cywgYW5kIGFydC4nLFxuICB9LFxuICBmYW5uZXJfYmFza2V0OiB7XG4gICAgaWQ6ICdmYW5uZXJfYmFza2V0JyxcbiAgICB0ZXJtOiAnRmFubmVyIEJhc2tldCcsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHdpZGUsIGZsYXQgY29pbGVkIHN3ZWV0Z3Jhc3MgYmFza2V0IHVzZWQgdG8gdG9zcyB0aHJlc2hlZCByaWNlIGludG8gdGhlIGJyZWV6ZSBzbyB0aGUgbGlnaHQgaHVza3MgYmxvdyBhd2F5IHdoaWxlIHRoZSBoZWF2eSBncmFpbiBmYWxscyBiYWNrIGluLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdEZXNjZW5kZWQgZnJvbSBXZXN0IEFmcmljYW4gc2h1a3VibGF5IGJhc2tldHMsIExvd2NvdW50cnkgc3dlZXRncmFzcyBiYXNrZXRyeSBpcyBwYXNzZWQgZG93biBhY3Jvc3MgZ2VuZXJhdGlvbnMgYW5kIGV4aGliaXRlZCBpbiBtdXNldW1zIHdvcmxkd2lkZS4nLFxuICB9LFxuICBtYXJvb246IHtcbiAgICBpZDogJ21hcm9vbicsXG4gICAgdGVybTogJ01hcm9vbiBDb21tdW5pdHknLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBzZWxmLWxpYmVyYXRlZCBjb21tdW5pdHkgZm9ybWVkIGJ5IHBlb3BsZSB3aG8gZXNjYXBlZCBlbnNsYXZlbWVudCBhbmQgYnVpbHQgaW5kZXBlbmRlbnQgc2V0dGxlbWVudHMgaW4gd2V0bGFuZHMsIHN3YW1wcywgbW91bnRhaW5zLCBvciBmb3Jlc3RzLicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdBcmNoYWVvbG9naXN0cyBzdHVkeWluZyB0aGUgR3JlYXQgRGlzbWFsIFN3YW1wIGhhdmUgdW5jb3ZlcmVkIHRvb2xzLCBjZXJhbWljcywgYW5kIHRpbWJlciBjYWJpbnMgc2hvd2luZyBkZWNhZGVzIG9mIG9yZ2FuaXplZCBNYXJvb24gbGlmZS4nLFxuICB9LFxuICBzZWxmX2xpYmVyYXRpb246IHtcbiAgICBpZDogJ3NlbGZfbGliZXJhdGlvbicsXG4gICAgdGVybTogJ1NlbGYtTGliZXJhdGlvbicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdUYWtpbmcgZGlyZWN0LCBjb3VyYWdlb3VzIGFjdGlvbiB0byBjbGFpbSBvbmVcdTIwMTlzIG93biBmcmVlZG9tXHUyMDE0d2hldGhlciBieSBlc2NhcGluZyB0byBNYXJvb24gc2FuY3R1YXJpZXMsIG5hdmlnYXRpbmcgc2VjcmV0IHJvdXRlcywgb3Igb3JnYW5pemluZyBjb2xsZWN0aXZlIHJlc2lzdGFuY2UuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0hpc3RvcmlhbnMgdXNlIFwic2VsZi1saWJlcmF0aW9uXCIgdG8gaGlnaGxpZ2h0IHRoZSBhZ2VuY3ksIHBsYW5uaW5nLCBhbmQgbGVhZGVyc2hpcCBvZiBwZW9wbGUgd2hvIGZyZWVkIHRoZW1zZWx2ZXMuJyxcbiAgfSxcbiAgYXJjaGl2YWxfbGVkZ2VyOiB7XG4gICAgaWQ6ICdhcmNoaXZhbF9sZWRnZXInLFxuICAgIHRlcm06ICdBcmNoaXZhbCBMZWRnZXInLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBib3VuZCByZWNvcmQgYm9vayB1c2VkIHRvIHRyYWNrIGFjY291bnRzLCBqb3VybmV5cywgc3VwcGxpZXMsIG9yIHBhc3NlbmdlcnMuIEluIGFib2xpdGlvbmlzdCBuZXR3b3JrcywgbGVkZ2VycyBvZnRlbiB1c2VkIGNvZGVkIG1lcmNoYW50IHRlcm1zIHRvIGtlZXAgdHJhdmVsZXJzIHNhZmUuJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ0FyY2hpdmlzdHMgcHJlc2VydmUgZnJhZ2lsZSBsZWRnZXJzIGluIGNsaW1hdGUtY29udHJvbGxlZCB2YXVsdHMgYW5kIHRyYW5zY3JpYmUgdGhlbSBzbyBmYW1pbGllcyBhbmQgc3R1ZGVudHMgY2FuIHJlc2VhcmNoIGhpc3RvcnkuJyxcbiAgfSxcbiAgb3JhbF90cmFkaXRpb246IHtcbiAgICBpZDogJ29yYWxfdHJhZGl0aW9uJyxcbiAgICB0ZXJtOiAnT3JhbCBUcmFkaXRpb24nLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnSGlzdG9yeSwgc29uZ3MsIHByb3ZlcmJzLCBhbmQgcHJhY3RpY2FsIGtub3dsZWRnZSBwcmVzZXJ2ZWQgYW5kIHBhc3NlZCBmcm9tIGdlbmVyYXRpb24gdG8gZ2VuZXJhdGlvbiB0aHJvdWdoIHNwb2tlbiBzdG9yaWVzLCBtdXNpYywgYW5kIGNyYWZ0LicsXG4gICAgcmVhbFdvcmxkTGluazpcbiAgICAgICdXaGVuIHdyaXR0ZW4gcmVjb3JkcyB3ZXJlIGRlbmllZCBvciBkZXN0cm95ZWQsIG9yYWwgdHJhZGl0aW9uIHByZXNlcnZlZCBmYW1pbHkgbGluZWFnZXMsIHdvcmsgc29uZ3MsIGFuZCBjdWx0dXJhbCBtZW1vcnkuJyxcbiAgfSxcbiAgdmlnaWxhbmNlX2NvbW1pdHRlZToge1xuICAgIGlkOiAndmlnaWxhbmNlX2NvbW1pdHRlZScsXG4gICAgdGVybTogJ1ZpZ2lsYW5jZSBDb21taXR0ZWUnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQW4gb3JnYW5pemVkIGxvY2FsIG5ldHdvcmsgb2YgQmxhY2sgYW5kIGFsbGllZCBhYm9saXRpb25pc3RzIHdobyBmdW5kZWQgc2FmZSBob3VzZXMsIHByb3ZpZGVkIGNsb3RoaW5nIGFuZCBsZWdhbCBhaWQsIGFuZCBndWFyZGVkIGZyZWVkb20gc2Vla2VycyB0cmF2ZWxpbmcgbm9ydGguJyxcbiAgICByZWFsV29ybGRMaW5rOlxuICAgICAgJ1ZpZ2lsYW5jZSBjb21taXR0ZWVzIGtlcHQgY2FyZWZ1bCBmaW5hbmNpYWwgcmVjb3JkcyBhbmQgY29vcmRpbmF0ZWQgYWNyb3NzIGNpdGllcyBsaWtlIFBoaWxhZGVscGhpYSwgQm9zdG9uLCBhbmQgTmV3IFlvcmsuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBISVNUT1JJQ0FMX05PREVTOiBIaXN0b3JpY2FsTm9kZVtdID0gW1xuICB7XG4gICAgaWQ6ICd3ZXN0X2FmcmljYV9yaWNlJyxcbiAgICB0aXRsZTogJ1dlc3QgQWZyaWNhbiBSaWNlIENvYXN0JyxcbiAgICBzaG9ydFRpdGxlOiAnV2VzdCBBZnJpY2FuXFxuUmljZSBDb2FzdCcsXG4gICAgZXJhOiAnZXJhMScsXG4gICAgZXJhTGFiZWw6ICdFcmEgSSBcdTAwQjcgT3JpZ2lucyAmIENyb3NzaW5nJyxcbiAgICB5ZWFyczogJ2MuIDE1MDBzXHUyMDEzMTcwMHMnLFxuICAgIHJlZ2lvbjogJ1NlbmVnYW1iaWEgdG8gU2llcnJhIExlb25lJyxcbiAgICBzcHJpdGVLZXk6ICdub2RlX3dlc3RfYWZyaWNhJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvbm9kZV93ZXN0X2FmcmljYS5wbmcnLFxuICAgIG54OiAwLjgzLFxuICAgIG55OiAwLjY0LFxuICAgIGNhdGFsb2dOdW1iZXI6ICdBUkMtMTY4MC1XQScsXG4gICAgcHJpbWFyeVNvdXJjZVF1b3RlOlxuICAgICAgJ1x1MjAxQ0Fsb25nIHRoZSB0aWRhbCBlc3R1YXJpZXMsIHZpbGxhZ2VycyBjb25zdHJ1Y3QgZWFydGhlbiBidW5kcyBhbmQgaG9sbG93ZWQgd29vZGVuIHNsdWljZXMgdGhhdCBhZG1pdCBmcmVzaCByaXZlciB3YXRlciBhdCBoaWdoIHRpZGUgYW5kIHJlbGVhc2UgYnJhY2tpc2ggd2F0ZXIgd2l0aCByZW1hcmthYmxlIHByZWNpc2lvbi5cdTIwMUQnLFxuICAgIHByaW1hcnlTb3VyY2VDaXRhdGlvbjogJ0NvYXN0YWwgQWdyaWN1bHR1cmFsIFN1cnZleSwgU2VuZWdhbWJpYSBFc3R1YXJ5IEFyY2hpdmUgKENvbXBvc2l0ZSBQcmltYXJ5IE9ic2VydmF0aW9uKScsXG4gICAgY29udGV4dFBhcmFncmFwaHM6IFtcbiAgICAgICdMb25nIGJlZm9yZSB0aGUgVHJhbnNhdGxhbnRpYyBzbGF2ZSB0cmFkZSBiZWdhbiwgY29tbXVuaXRpZXMgYWxvbmcgdGhlIFdlc3QgQWZyaWNhbiBSaWNlIENvYXN0IGRvbWVzdGljYXRlZCBBZnJpY2FuIHJpY2UgKE9yeXphIGdsYWJlcnJpbWEpIGFuZCBwZXJmZWN0ZWQgW1toeWRyb2xvZ2ljYWx8aHlkcm9sb2dpY2FsXV0gd2V0bGFuZCBmYXJtaW5nIGFjcm9zcyBtYW5ncm92ZSBlc3R1YXJpZXMgYW5kIHJpdmVyIGZsb29kcGxhaW5zLicsXG4gICAgICAnRmFybWVycyBlbmdpbmVlcmVkIGNsYXkgW1tlbWJhbmttZW50fGVtYmFua21lbnRzXV0gdG8gaG9sZCBiYWNrIHNhbHR5IG9jZWFuIHdhdGVyIGFuZCBjYXJ2ZWQgd29vZGVuIFtbdHJ1bmtfZ2F0ZXx0cnVuayBnYXRlc11dIHRvIGNvbnRyb2wgZnJlc2h3YXRlciB0aWRlcy4gV2hlbiBFdXJvcGVhbiBwbGFudGVycyBsYXRlciB0YXJnZXRlZCB0aGlzIGV4YWN0IHJlZ2lvbiBmb3IgZW5zbGF2ZWQgbGFib3IsIHRoZXkgc291Z2h0IG5vdCBqdXN0IHBoeXNpY2FsIHdvcmssIGJ1dCBjZW50dXJpZXMgb2Ygc3BlY2lhbGl6ZWQgYWdyaWN1bHR1cmFsIHNjaWVuY2UuJyxcbiAgICBdLFxuICAgIGZlYXR1cmVkVm9jYWJJZHM6IFsnaHlkcm9sb2dpY2FsJywgJ2VtYmFua21lbnQnLCAndHJ1bmtfZ2F0ZScsICdwcmltYXJ5X3NvdXJjZSddLFxuICAgIHB1enpsZVR5cGU6ICdmaWVsZF9ub3RlcycsXG4gICAgcHV6emxlVGl0bGU6ICdQcmltYXJ5IFNvdXJjZSBGaWVsZCBOb3RlczogTWF0Y2ggdGhlIElubm92YXRpb24nLFxuICAgIHB1enpsZUluc3RydWN0aW9uczpcbiAgICAgICdSZXZpZXcgdGhlIGFyY2hpdmFsIGZpZWxkIG5vdGVzIGJlbG93IGFuZCBpZGVudGlmeSB0aGUgYWdyaWN1bHR1cmFsIHB1cnBvc2Ugb2YgZWFjaCBXZXN0IEFmcmljYW4gZW5naW5lZXJpbmcgcHJhY3RpY2UuJyxcbiAgICBxdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3YV9xMScsXG4gICAgICAgIHByb21wdDogJzEuIFBhY2tlZCBjbGF5IGVtYmFua21lbnRzIChidW5kcykgYnVpbHQgYWxvbmcgY29hc3RhbCBtYW5ncm92ZSByaXZlcnM6JyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHsgaWQ6ICdzYWx0JywgbGFiZWw6ICdCbG9jayBzYWx0d2F0ZXIgdGlkZXMgJiBlbmNsb3NlIGZlcnRpbGUgZmllbGRzJyB9LFxuICAgICAgICAgIHsgaWQ6ICdzaGFkZScsIGxhYmVsOiAnUHJvdmlkZSBzaGFkZSBmb3IgbGl2ZXN0b2NrIGhlcmRzJyB9LFxuICAgICAgICAgIHsgaWQ6ICdyb2FkcycsIGxhYmVsOiAnU2VydmUgb25seSBhcyBzdG9uZSB0cmFkZSBoaWdod2F5cycgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdENob2ljZUlkOiAnc2FsdCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdDb3JyZWN0ISBDbGF5IGVtYmFua21lbnRzIGtlcHQgc2FsdHkgb2NlYW4gd2F0ZXIgb3V0IHdoaWxlIHRyYXBwaW5nIHJhaW4gYW5kIGZyZXNod2F0ZXIgcml2ZXIgc2lsdCBpbnNpZGUgdGhlIHJpY2UgcGFkZGllcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3YV9xMicsXG4gICAgICAgIHByb21wdDogJzIuIEhvbGxvd2VkLW91dCBwYWxtIG9yIHRpbWJlciBzbHVpY2UgcGlwZXMgc2V0IHRocm91Z2ggdGhlIGVhcnRoZW4gd2FsbDonLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAgeyBpZDogJ211c2ljJywgbGFiZWw6ICdBbXBsaWZ5IGRydW0gc2lnbmFscyBhY3Jvc3MgdmlsbGFnZXMnIH0sXG4gICAgICAgICAgeyBpZDogJ3dhdGVyJywgbGFiZWw6ICdSZWd1bGF0ZSBleGFjdCB3YXRlciBkZXB0aCBhcyB0aWRlcyByaXNlIGFuZCBmYWxsJyB9LFxuICAgICAgICAgIHsgaWQ6ICdncmFpbicsIGxhYmVsOiAnU3RvcmUgaGFydmVzdGVkIGdyYWluIHVuZGVyZ3JvdW5kJyB9LFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0Q2hvaWNlSWQ6ICd3YXRlcicsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdXZWxsIHJlYXNvbmVkISBXb29kZW4gc2x1aWNlIHBpcGVzIGFsbG93ZWQgZmFybWVycyB0byBmbG9vZCBmaWVsZHMgdG8gc3VwcHJlc3Mgd2VlZHMgYW5kIGRyYWluIHRoZW0gY2xlYW5seSBiZWZvcmUgaGFydmVzdC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd3YV9xMycsXG4gICAgICAgIHByb21wdDogJzMuIFNlbGVjdGluZyBkaXZlcnNlIHJpY2Ugc2VlZCB2YXJpZXRpZXMgZm9yIHVwbGFuZCBoaWxscyBhbmQgbG93bGFuZCBzd2FtcHM6JyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHsgaWQ6ICdyZXNpbGllbmNlJywgbGFiZWw6ICdQcm90ZWN0IGhhcnZlc3RzIGFnYWluc3QgZHJvdWdodCBhbmQgZmxvb2RpbmcnIH0sXG4gICAgICAgICAgeyBpZDogJ2R5ZScsIGxhYmVsOiAnUHJvZHVjZSBibHVlIGluZGlnbyBwaWdtZW50IGZyb20gcmljZSBzdGFsa3MnIH0sXG4gICAgICAgICAgeyBpZDogJ3NpbmdsZScsIGxhYmVsOiAnUmVzdHJpY3QgZmFybWluZyB0byBvbmUgc2Vhc29uIGV2ZXJ5IGZpdmUgeWVhcnMnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaG9pY2VJZDogJ3Jlc2lsaWVuY2UnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnUHJlc2VydmVkISBQbGFudGluZyBtdWx0aXBsZSBhZGFwdGVkIHJpY2UgdmFyaWV0aWVzIGNyZWF0ZWQgZm9vZCBzZWN1cml0eSBhY3Jvc3MgY2hhbmdpbmcgcmFpbmZhbGwgcGF0dGVybnMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB1bmxvY2tzOiBbJ21pZGRsZV9wYXNzYWdlJywgJ2Nhcm9saW5hX3JpY2UnXSxcbiAgICBwcmVzZXJ2YXRpb25Ob3RlOlxuICAgICAgJ0RvY3VtZW50ZWQgaW5kaWdlbm91cyBXZXN0IEFmcmljYW4gd2V0bGFuZCBhZ3Jvbm9teSBhbmQgdGlkYWwgZW5naW5lZXJpbmcgdHJhZGl0aW9ucyB0aGF0IGxhdGVyIHRyYW5zZm9ybWVkIEF0bGFudGljIGFncmljdWx0dXJlLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdIaXN0b3JpYW5zIGNyb3NzLWNoZWNrIGJvdGFuaWNhbCByZWNvcmRzLCBsaW5ndWlzdGljIHRlcm1zLCBhbmQgY29sb25pYWwgYWR2ZXJ0aXNlbWVudHMgdG8gcHJvdmUgaG93IEFmcmljYW4ga25vd2xlZGdlIHNoYXBlZCBBbWVyaWNhbiBmYXJtaW5nLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21pZGRsZV9wYXNzYWdlJyxcbiAgICB0aXRsZTogJ01pZGRsZSBQYXNzYWdlIFN1cnZpdmFsICYgTXV0dWFsIEFpZCcsXG4gICAgc2hvcnRUaXRsZTogJ01pZGRsZSBQYXNzYWdlXFxuTXV0dWFsIEFpZCcsXG4gICAgZXJhOiAnZXJhMScsXG4gICAgZXJhTGFiZWw6ICdFcmEgSSBcdTAwQjcgT3JpZ2lucyAmIENyb3NzaW5nJyxcbiAgICB5ZWFyczogJzE2MDBzXHUyMDEzMTgwNycsXG4gICAgcmVnaW9uOiAnQXRsYW50aWMgQ3Jvc3NpbmcnLFxuICAgIHNwcml0ZUtleTogJ25vZGVfY29tcGFzcycsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL25vZGVfY29tcGFzcy5wbmcnLFxuICAgIG54OiAwLjU2LFxuICAgIG55OiAwLjQ4LFxuICAgIGNhdGFsb2dOdW1iZXI6ICdBUkMtMTczOS1NUCcsXG4gICAgcHJpbWFyeVNvdXJjZVF1b3RlOlxuICAgICAgJ1x1MjAxQ1Rob3NlIHdobyBzdXJ2aXZlZCB0aGUgY3Jvc3NpbmcgY2FsbGVkIG9uZSBhbm90aGVyIHNoaXBtYXRlXHUyMDE0YSBib25kIGhlbGQgYXMgc2FjcmVkIGFzIGtpbnNoaXBcdTIwMTRzaGFyaW5nIHdoaXNwZXJlZCBzb25ncywgcmVtZW1iZXJlZCBuYW1lcywgYW5kIGdyYWlucyBicmFpZGVkIGludG8gaGFpciBmb3IgdGhlIHVua25vd24gc2hvcmUuXHUyMDFEJyxcbiAgICBwcmltYXJ5U291cmNlQ2l0YXRpb246ICdBdGxhbnRpYyBNYXJpdGltZSBPcmFsICYgQXJjaGl2YWwgVGVzdGltb255IENvbGxlY3Rpb24nLFxuICAgIGNvbnRleHRQYXJhZ3JhcGhzOiBbXG4gICAgICAnVGhlIFRyYW5zYXRsYW50aWMgc3lzdGVtIHJlZHVjZWQgaHVtYW4gbGl2ZXMgdG8gbGVkZ2VyIGVudHJpZXMgYW5kIGJydXRhbCBtYXJpdGltZSBlY29ub21pY3MuIFlldCBldmVuIGluc2lkZSB0aGUgZGFya2VzdCBwYXNzYWdlcyBvZiBoaXN0b3J5LCBlbnNsYXZlZCBBZnJpY2FucyBmb3JnZWQgZXh0cmFvcmRpbmFyeSBuZXR3b3JrcyBvZiBbW211dHVhbF9haWR8bXV0dWFsIGFpZF1dIGFuZCBjdWx0dXJhbCBzdXJ2aXZhbC4nLFxuICAgICAgJ0Fjcm9zcyBkaWZmZXJlbnQgV2VzdCBhbmQgQ2VudHJhbCBBZnJpY2FuIGxhbmd1YWdlcywgY2FwdGl2ZXMgY3JlYXRlZCBuZXcga2luc2hpcCBib25kc1x1MjAxNGtub3duIGluIHZhcmlvdXMgcG9ydHMgYXMgc2hpcG1hdGVzIG9yIG1hbHVuZ29cdTIwMTRhbmQgY2FycmllZCBtZW1vcnkgdGhyb3VnaCBbW29yYWxfdHJhZGl0aW9ufG9yYWwgdHJhZGl0aW9uXV0sIHBvbHlyaHl0aG1pYyBjYWRlbmNlLCBhbmQgaGVpcmxvb20gc2VlZHMgY29uY2VhbGVkIGZvciBwbGFudGluZyB1cG9uIGFycml2YWwuJyxcbiAgICBdLFxuICAgIGZlYXR1cmVkVm9jYWJJZHM6IFsnbXV0dWFsX2FpZCcsICdvcmFsX3RyYWRpdGlvbicsICdwcmltYXJ5X3NvdXJjZSddLFxuICAgIHB1enpsZVR5cGU6ICd3aXRuZXNzX2xlZGdlcicsXG4gICAgcHV6emxlVGl0bGU6ICdBcmNoaXZhbCBXaXRuZXNzIENsYXNzaWZpY2F0aW9uJyxcbiAgICBwdXp6bGVJbnN0cnVjdGlvbnM6XG4gICAgICAnRXhhbWluZSBlYWNoIHByZXNlcnZlZCB0ZXN0aW1vbnkgYW5kIGNsYXNzaWZ5IHRoZSBmb3JtIG9mIHJlc2lsaWVuY2UgaXQgcmVjb3JkcyBmb3IgdGhlIG11c2V1bSBjYXRhbG9nLicsXG4gICAgcXVlc3Rpb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbXBfcTEnLFxuICAgICAgICBwcm9tcHQ6ICcxLiBDYXB0aXZlcyBmcm9tIGRpZmZlcmVudCByZWdpb25zIHBsZWRnaW5nIGxpZmVsb25nIFx1MjAxQ3NoaXBtYXRlXHUyMDFEIGtpbnNoaXAgdG8gY2FyZSBmb3Igb25lIGFub3RoZXJcdTIwMTlzIGNoaWxkcmVuOicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7IGlkOiAna2luc2hpcCcsIGxhYmVsOiAnQ2hvc2VuIEtpbnNoaXAgJiBNdXR1YWwtQWlkIE5ldHdvcmsnIH0sXG4gICAgICAgICAgeyBpZDogJ3RyYWRlJywgbGFiZWw6ICdNZXJjYW50aWxlIFNoaXBwaW5nIENvbnRyYWN0JyB9LFxuICAgICAgICAgIHsgaWQ6ICd0YXgnLCBsYWJlbDogJ1BvcnQgQ3VzdG9tcyBUYXJpZmYnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaG9pY2VJZDogJ2tpbnNoaXAnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnQ29ycmVjdC4gU2hpcG1hdGUgYm9uZHMgY3JlYXRlZCBkdXJhYmxlIGZhbWlsaWVzIGFuZCBtdXR1YWwtYWlkIGNvbW11bml0aWVzIGFjcm9zcyBwbGFudGF0aW9ucyBhbmQgcG9ydHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbXBfcTInLFxuICAgICAgICBwcm9tcHQ6ICcyLiBCcmFpZGluZyByaWNlLCBva3JhLCBhbmQgc2VzYW1lIHNlZWRzIGludG8gaGFpciBiZWZvcmUgZm9yY2VkIGVtYmFya2F0aW9uOicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7IGlkOiAnZGVjb3JhdGlvbicsIGxhYmVsOiAnUHVyZWx5IGNlcmVtb25pYWwgc2hpcGJvYXJkIGF0dGlyZScgfSxcbiAgICAgICAgICB7IGlkOiAnYWdyaScsIGxhYmVsOiAnQm90YW5pY2FsIFByZXNlcnZhdGlvbiAmIEZvb2QgU292ZXJlaWdudHknIH0sXG4gICAgICAgICAgeyBpZDogJ2N1cnJlbmN5JywgbGFiZWw6ICdDb2luYWdlIG1pbnRlZCBieSBzaGlwcGluZyBjb21wYW5pZXMnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaG9pY2VJZDogJ2FncmknLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnQWNjdXJhdGUhIE9yYWwgaGlzdG9yaWVzIGFjcm9zcyB0aGUgQW1lcmljYXMgcHJlc2VydmUgYWNjb3VudHMgb2Ygd29tZW4gYnJhaWRpbmcgc2VlZHMgaW50byBoYWlyIHRvIGNhcnJ5IG5vdXJpc2htZW50IGFuZCBhbmNlc3RyYWwgY3JvcHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbXBfcTMnLFxuICAgICAgICBwcm9tcHQ6ICczLiBQcmVzZXJ2aW5nIGNhbGwtYW5kLXJlc3BvbnNlIG1lbG9kaWVzIGFuZCBzaGFyZWQgcHJvdmVyYnMgYWNyb3NzIGxhbmd1YWdlIGJhcnJpZXJzOicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7IGlkOiAnY3VsdHVyZScsIGxhYmVsOiAnQ3VsdHVyYWwgTWVtb3J5ICYgQ29tbXVuYWwgU29saWRhcml0eScgfSxcbiAgICAgICAgICB7IGlkOiAnY2Vuc3VzJywgbGFiZWw6ICdDb2xvbmlhbCBDZW5zdXMgQWNjb3VudGluZycgfSxcbiAgICAgICAgICB7IGlkOiAnbmF2aWdhdGlvbicsIGxhYmVsOiAnRXVyb3BlYW4gQ29tcGFzcyBDYWxpYnJhdGlvbicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdENob2ljZUlkOiAnY3VsdHVyZScsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdQcmVzZXJ2ZWQhIFNoYXJlZCByaHl0aG1zIGFuZCBjYWxsLWFuZC1yZXNwb25zZSBmb3JtcyBiZWNhbWUgYSBicmlkZ2UgYWNyb3NzIGxhbmd1YWdlcyBhbmQgYSBjb3JuZXJzdG9uZSBvZiBCbGFjayBBbWVyaWNhbiBtdXNpYy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHVubG9ja3M6IFsnZ3VsbGFoX2dlZWNoZWUnLCAnbWFyb29uX2NvbW11bml0aWVzJ10sXG4gICAgcHJlc2VydmF0aW9uTm90ZTpcbiAgICAgICdDYXRhbG9nZWQgaG93IHNoaXBtYXRlIGtpbnNoaXAsIGJvdGFuaWNhbCBtZW1vcnksIGFuZCBvcmFsIHRyYWRpdGlvbiBzdXN0YWluZWQgaHVtYW4gZGlnbml0eSBhY3Jvc3MgdGhlIEF0bGFudGljIGNyb3NzaW5nLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdDdXJhdG9ycyBwYWlyIGNvbGQgc2hpcHBpbmcgbGVkZ2VycyB3aXRoIG9yYWwgaGlzdG9yaWVzIGFuZCBkZXNjZW5kYW50IHRlc3RpbW9ueSBzbyBleGhpYml0aW9ucyBob25vciBodW1hbiBsaXZlcyByYXRoZXIgdGhhbiBvbmx5IG51bWJlcnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2Fyb2xpbmFfcmljZScsXG4gICAgdGl0bGU6ICdDYXJvbGluYSBMb3djb3VudHJ5IEh5ZHJvbG9naWNhbCBSaWNlIEN1bHRpdmF0aW9uJyxcbiAgICBzaG9ydFRpdGxlOiAnQ2Fyb2xpbmFcXG5SaWNlIEh5ZHJvbG9neScsXG4gICAgZXJhOiAnZXJhMicsXG4gICAgZXJhTGFiZWw6ICdFcmEgSUkgXHUwMEI3IExvd2NvdW50cnkgR2VuaXVzICYgU2FuY3R1YXJ5JyxcbiAgICB5ZWFyczogJzE3MDBzXHUyMDEzMTgzMHMnLFxuICAgIHJlZ2lvbjogJ1NvdXRoIENhcm9saW5hICYgR2VvcmdpYSBMb3djb3VudHJ5JyxcbiAgICBzcHJpdGVLZXk6ICdub2RlX3JpY2UnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9ub2RlX3JpY2UucG5nJyxcbiAgICBueDogMC4xNCxcbiAgICBueTogMC42OCxcbiAgICBjYXRhbG9nTnVtYmVyOiAnQVJDLTE3NjUtTEMnLFxuICAgIHByaW1hcnlTb3VyY2VRdW90ZTpcbiAgICAgICdcdTIwMUNCeSBvcGVuaW5nIHRoZSB3b29kZW4gdHJ1bmsgYXQgdGhlIHR1cm4gb2YgdGhlIGZyZXNod2F0ZXIgdGlkZSwgdGhlIGZpZWxkIGlzIGJhdGhlZCB0byB0aGUgZXhhY3QgaW5jaDsgYXQgZWJiIHRpZGUgdGhlIGhpbmdlZCBnYXRlIGNsb3NlcyBpdHNlbGYgYWdhaW5zdCB0aGUgcmV0dXJuaW5nIHNhbHQuXHUyMDFEJyxcbiAgICBwcmltYXJ5U291cmNlQ2l0YXRpb246ICdMb3djb3VudHJ5IFRpZGFsIFBsYW50YXRpb24gRW5naW5lZXJpbmcgTWVtb3JhbmR1bSwgYy4gMTc4MHMnLFxuICAgIGNvbnRleHRQYXJhZ3JhcGhzOiBbXG4gICAgICAnSW4gdGhlIGNvYXN0YWwgcml2ZXJzIG9mIFNvdXRoIENhcm9saW5hIGFuZCBHZW9yZ2lhLCBlbnNsYXZlZCBXZXN0IEFmcmljYW4gZW5naW5lZXJzIHRyYW5zZm9ybWVkIHRhbmdsZWQgY3lwcmVzcyBzd2FtcHMgaW50byBvbmUgb2YgdGhlIG1vc3QgcHJvZml0YWJsZSBhZ3JpY3VsdHVyYWwgZWNvbm9taWVzIGluIE5vcnRoIEFtZXJpY2EgdGhyb3VnaCBbW2h5ZHJvbG9naWNhbHxoeWRyb2xvZ2ljYWxdXSBtYXN0ZXJ5LicsXG4gICAgICAnVXNpbmcgcml2ZXIgdGlkZXMgdGhhdCBwdXNoIGxpZ2h0ZXIgZnJlc2h3YXRlciB1cHN0cmVhbSBhYm92ZSBoZWF2aWVyIG9jZWFuIHNhbHR3YXRlciwgZW5naW5lZXJzIGJ1aWx0IG1pbGVzIG9mIFtbZW1iYW5rbWVudHxlbWJhbmttZW50c11dLCBjYW5hbHMsIGFuZCBhdXRvbWF0aWMgW1t0cnVua19nYXRlfHRydW5rIGdhdGVzXV0uIFRoaXMgQWZyaWNhbi1vcmlnaW4gd2F0ZXIgc3lzdGVtIGdlbmVyYXRlZCB2YXN0IHJlZ2lvbmFsIHdlYWx0aCB3aGlsZSBhbHNvIHNoYXBpbmcgdGhlIHRhc2stbGFib3Igc3lzdGVtIHRoYXQgZ2F2ZSBMb3djb3VudHJ5IGNvbW11bml0aWVzIHNwYWNlIHRvIHN1c3RhaW4gY3VsdHVyYWwgdHJhZGl0aW9ucy4nLFxuICAgIF0sXG4gICAgZmVhdHVyZWRWb2NhYklkczogWydoeWRyb2xvZ2ljYWwnLCAndHJ1bmtfZ2F0ZScsICdlbWJhbmttZW50J10sXG4gICAgcHV6emxlVHlwZTogJ2h5ZHJvbG9naWNhbCcsXG4gICAgcHV6emxlVGl0bGU6ICdIeWRyb2xvZ2ljYWwgUmljZS1GYXJtaW5nIERpYWdyYW0nLFxuICAgIHB1enpsZUluc3RydWN0aW9uczpcbiAgICAgICdJbnNwZWN0IHRoZSB0aWRhbCBjcm9zcy1zZWN0aW9uIGRpYWdyYW0gYmVsb3cgYW5kIGNhbGlicmF0ZSBhbGwgNCBzdGFnZXMgb2YgdGhlIFdlc3QgQWZyaWNhbi1lbmdpbmVlcmVkIExvd2NvdW50cnkgcmljZSB3YXRlciBzeXN0ZW0uJyxcbiAgICBxdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjcl9xMScsXG4gICAgICAgIHByb21wdDogJ1N0YWdlIDEgXHUwMEI3IE91dGVyIFJpdmVyIFdhbGw6IFdoYXQgc3RvcHMgc2FsdHkgb2NlYW4gc3VyZ2VzIGZyb20gcnVpbmluZyB0aGUgcmljZSBmaWVsZD8nLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAgeyBpZDogJ2Rpa2UnLCBsYWJlbDogJ1BhY2tlZCBDbGF5IEVtYmFua21lbnQgKERpa2UpJyB9LFxuICAgICAgICAgIHsgaWQ6ICdmZW5jZScsIGxhYmVsOiAnT3BlbiBXb29kZW4gUGlja2V0IEZlbmNlJyB9LFxuICAgICAgICAgIHsgaWQ6ICdzYWlsJywgbGFiZWw6ICdDYW52YXMgV2luZGJyZWFrIFNhaWwnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaG9pY2VJZDogJ2Rpa2UnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnU3RhZ2UgMSBsb2NrZWQhIFRoZSBwYWNrZWQgY2xheSBlbWJhbmttZW50IHNoaWVsZHMgdGhlIGxvdy1seWluZyByaWNlIGZpZWxkIGZyb20gYnJhY2tpc2ggc2FsdHdhdGVyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NyX3EyJyxcbiAgICAgICAgcHJvbXB0OiAnU3RhZ2UgMiBcdTAwQjcgSGlnaCBGcmVzaHdhdGVyIFRpZGU6IEhvdyBkbyBlbmdpbmVlcnMgYWRtaXQgcml2ZXIgd2F0ZXIgaW50byB0aGUgcGFkZHkgd2l0aG91dCBicmVha2luZyB0aGUgYmFuaz8nLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAgeyBpZDogJ2J1Y2tldHMnLCBsYWJlbDogJ0hhbmQtY2Fycnlpbmcgd2F0ZXIgYWNyb3NzIHRoZSBlbnRpcmUgbWFyc2gnIH0sXG4gICAgICAgICAgeyBpZDogJ3RydW5rJywgbGFiZWw6ICdMaWZ0IHRoZSBSaXZlci1TaWRlIEhvbGxvdy1Mb2cgVHJ1bmsgR2F0ZScgfSxcbiAgICAgICAgICB7IGlkOiAnY3V0JywgbGFiZWw6ICdEaWcgYXdheSB0aGUgb3V0ZXIgY2xheSBlbWJhbmttZW50JyB9LFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0Q2hvaWNlSWQ6ICd0cnVuaycsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdTdGFnZSAyIGFjdGl2ZSEgUmFpc2luZyB0aGUgd29vZGVuIHRydW5rIGdhdGUgbGV0cyByaXNpbmcgZnJlc2h3YXRlciBnbGlkZSBjbGVhbmx5IGludG8gdGhlIGNhbmFscy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjcl9xMycsXG4gICAgICAgIHByb21wdDogJ1N0YWdlIDMgXHUwMEI3IFdlZWQgQ29udHJvbCAmIE5vdXJpc2htZW50OiBXaHkgaXMgdGhlIGZpZWxkIGZsb29kZWQgdG8gYSBzaGFsbG93IGRlcHRoIGFmdGVyIHNlZWRsaW5ncyBzcHJvdXQ/JyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHsgaWQ6ICd3ZWVkcycsIGxhYmVsOiAnRHJvd25zIGRyeS1sYW5kIHdlZWRzIHdoaWxlIGFxdWF0aWMgcmljZSB0aHJpdmVzJyB9LFxuICAgICAgICAgIHsgaWQ6ICdmcmVlemUnLCBsYWJlbDogJ0ZyZWV6ZXMgdGhlIHNvaWwgc29saWQgaW4gc3VtbWVyJyB9LFxuICAgICAgICAgIHsgaWQ6ICdzYWx0JywgbGFiZWw6ICdBZGRzIG9jZWFuIHNhbHQgdG8gY3VyZSB0aGUgZ3JhaW4gZWFybHknIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaG9pY2VJZDogJ3dlZWRzJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ1N0YWdlIDMgY2FsaWJyYXRlZCEgQ29udHJvbGxlZCBmbG9vZGluZyBzdXBwcmVzc2VzIGNvbXBldGluZyB3ZWVkcyBhbmQgZGVwb3NpdHMgbnV0cmllbnQtcmljaCByaXZlciBzaWx0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NyX3E0JyxcbiAgICAgICAgcHJvbXB0OiAnU3RhZ2UgNCBcdTAwQjcgTG93IFRpZGUgRHJhaW5hZ2U6IEhvdyBpcyB0aGUgZmllbGQgZHJpZWQgb3V0IGp1c3QgYmVmb3JlIGhhcnZlc3Q/JyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHsgaWQ6ICdkcmFpbicsIGxhYmVsOiAnT3BlbiB0aGUgRmllbGQtU2lkZSBHYXRlIGF0IExvdyBUaWRlIHRvIERyYWluJyB9LFxuICAgICAgICAgIHsgaWQ6ICdwdW1wJywgbGFiZWw6ICdXYWl0IHNpeCBtb250aHMgZm9yIGV2YXBvcmF0aW9uIGFsb25lJyB9LFxuICAgICAgICAgIHsgaWQ6ICdkYW0nLCBsYWJlbDogJ1NlYWwgYm90aCBnYXRlcyBwZXJtYW5lbnRseSBzaHV0JyB9LFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0Q2hvaWNlSWQ6ICdkcmFpbicsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdIeWRyb2xvZ2ljYWwgc3lzdGVtIGNvbXBsZXRlISBPcGVuaW5nIHRoZSBpbm5lciBnYXRlIGF0IGxvdyB0aWRlIGRyYWlucyB0aGUgZmllbGQgc21vb3RobHkgYnkgZ3Jhdml0eSBhbG9uZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHVubG9ja3M6IFsnZ3VsbGFoX2dlZWNoZWUnXSxcbiAgICBwcmVzZXJ2YXRpb25Ob3RlOlxuICAgICAgJ1JlY29uc3RydWN0ZWQgdGhlIDQtc3RhZ2UgdGlkYWwgdHJ1bmstZ2F0ZSBoeWRyb2xvZ3kgcGlvbmVlcmVkIGJ5IGVuc2xhdmVkIFdlc3QgQWZyaWNhbiBlbmdpbmVlcnMgaW4gdGhlIENhcm9saW5hIExvd2NvdW50cnkuJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ011c2V1bSBlZHVjYXRvcnMgdXNlIGludGVyYWN0aXZlIGZsb3cgZGlhZ3JhbXMgbGlrZSB0aGlzIHRvIHNob3cgc3R1ZGVudHMgdGhhdCBlbnNsYXZlZCB3b3JrZXJzIHdlcmUgc2tpbGxlZCBlbmdpbmVlcnMgYW5kIHNjaWVudGlzdHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ3VsbGFoX2dlZWNoZWUnLFxuICAgIHRpdGxlOiAnR3VsbGFoIEdlZWNoZWUgTGFuZ3VhZ2UsIE11c2ljICYgQ3JhZnQnLFxuICAgIHNob3J0VGl0bGU6ICdHdWxsYWggR2VlY2hlZVxcbkNyYWZ0ICYgVm9pY2UnLFxuICAgIGVyYTogJ2VyYTInLFxuICAgIGVyYUxhYmVsOiAnRXJhIElJIFx1MDBCNyBMb3djb3VudHJ5IEdlbml1cyAmIFNhbmN0dWFyeScsXG4gICAgeWVhcnM6ICcxNzAwc1x1MjAxM1ByZXNlbnQnLFxuICAgIHJlZ2lvbjogJ1NlYSBJc2xhbmRzIEN1bHR1cmFsIENvcnJpZG9yJyxcbiAgICBzcHJpdGVLZXk6ICdub2RlX2Jhc2tldCcsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL25vZGVfYmFza2V0LnBuZycsXG4gICAgbng6IDAuMzMsXG4gICAgbnk6IDAuNzcsXG4gICAgY2F0YWxvZ051bWJlcjogJ0FSQy0xODEyLUdHJyxcbiAgICBwcmltYXJ5U291cmNlUXVvdGU6XG4gICAgICAnXHUyMDFDQ29pbGVkIHRpZ2h0IGZyb20gbWFyc2ggc3dlZXRncmFzcywgcGFsbWV0dG8sIGFuZCBwaW5lIG5lZWRsZSwgdGhlIHdpZGUgZmFubmVyIGJhc2tldCBjYXJyaWVzIGJvdGggdGhlIGdyYWluIG9mIHRoZSBoYXJ2ZXN0IGFuZCB0aGUgcmh5dGhtIG9mIG91ciBhbmNlc3RvcnNcdTIwMTkgaGFuZHMuXHUyMDFEJyxcbiAgICBwcmltYXJ5U291cmNlQ2l0YXRpb246ICdTZWEgSXNsYW5kcyBMaXZpbmcgSGVyaXRhZ2UgT3JhbCBBcmNoaXZlJyxcbiAgICBjb250ZXh0UGFyYWdyYXBoczogW1xuICAgICAgJ09uIHRoZSBjb2FzdGFsIFNlYSBJc2xhbmRzIHN0cmV0Y2hpbmcgZnJvbSBOb3J0aCBDYXJvbGluYSB0byBGbG9yaWRhLCBbW2d1bGxhaF9nZWVjaGVlfEd1bGxhaCBHZWVjaGVlXV0gY29tbXVuaXRpZXMgcHJlc2VydmVkIGFuIGV4dHJhb3JkaW5hcnkgdGFwZXN0cnkgb2YgV2VzdCBhbmQgQ2VudHJhbCBBZnJpY2FuIGhlcml0YWdlXHUyMDE0YmxlbmRpbmcgbGFuZ3VhZ2VzIGludG8gYSByaWNoIENyZW9sZSB0b25ndWUsIHN1c3RhaW5pbmcgcmluZy1zaG91dCBzcGlyaXR1YWxzLCBhbmQgbWFzdGVyaW5nIGluZGlnbyBkeWVpbmcgYW5kIHN3ZWV0Z3Jhc3MgYmFza2V0cnkuJyxcbiAgICAgICdBcnRpc2FucyBjb2lsZWQgbWFyc2ggc3dlZXRncmFzcyBpbnRvIHdpZGUgW1tmYW5uZXJfYmFza2V0fGZhbm5lciBiYXNrZXRzXV0gZGlyZWN0bHkgZGVzY2VuZGVkIGZyb20gV2VzdCBBZnJpY2FuIHNodWt1YmxheSBiYXNrZXRzLCB3aGlsZSBbW29yYWxfdHJhZGl0aW9ufG9yYWwgdHJhZGl0aW9uXV0gYW5kIHByYWlzZS1ob3VzZSBtdXNpYyBudXJ0dXJlZCBjb2xsZWN0aXZlIHN0cmVuZ3RoIGFjcm9zcyBnZW5lcmF0aW9ucy4nLFxuICAgIF0sXG4gICAgZmVhdHVyZWRWb2NhYklkczogWydndWxsYWhfZ2VlY2hlZScsICdmYW5uZXJfYmFza2V0JywgJ29yYWxfdHJhZGl0aW9uJ10sXG4gICAgcHV6emxlVHlwZTogJ2N1bHR1cmFsX21hdGNoJyxcbiAgICBwdXp6bGVUaXRsZTogJ0N1bHR1cmFsIENvbnRpbnVpdHkgQXJjaGl2ZTogTGluayBDcmFmdCB0byBIZXJpdGFnZScsXG4gICAgcHV6emxlSW5zdHJ1Y3Rpb25zOlxuICAgICAgJ0Nvbm5lY3QgZWFjaCBHdWxsYWggR2VlY2hlZSBhcnRpZmFjdCBvciBwcmFjdGljZSB0byBpdHMgaGlzdG9yaWNhbCByb2xlIGluIGNvbW11bml0eSBsaWZlIGFuZCBjdWx0dXJhbCBwcmVzZXJ2YXRpb24uJyxcbiAgICBxdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnZ19xMScsXG4gICAgICAgIHByb21wdDogJzEuIFdpZGUgY29pbGVkIHN3ZWV0Z3Jhc3MgZmFubmVyIGJhc2tldDonLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAgeyBpZDogJ3dpbm5vdycsIGxhYmVsOiAnV2lubm93aW5nIHJpY2UgaHVza3MgaW4gdGhlIGNvYXN0YWwgYnJlZXplJyB9LFxuICAgICAgICAgIHsgaWQ6ICdhbmNob3InLCBsYWJlbDogJ1dlaWdoaW5nIGRvd24gaXJvbiBzaGlwIGFuY2hvcnMnIH0sXG4gICAgICAgICAgeyBpZDogJ3Jvb2YnLCBsYWJlbDogJ1RoYXRjaGluZyBsaWdodGhvdXNlIGRvbWVzJyB9LFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0Q2hvaWNlSWQ6ICd3aW5ub3cnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnQ29ycmVjdCEgVG9zc2luZyByaWNlIGluIGEgZmxhdCBmYW5uZXIgYmFza2V0IHNlcGFyYXRlZCBjaGFmZiBmcm9tIGdyYWluIGFuZCByZW1haW5zIGFuIGljb25pYyBsaXZpbmcgYXJ0IGZvcm0uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2dfcTInLFxuICAgICAgICBwcm9tcHQ6ICcyLiBUaGUgUmluZyBTaG91dCAoY291bnRlci1jbG9ja3dpc2Ugc2FjcmVkIGNpcmNsZSB3aXRoIGhhbmRjbGFwcyBhbmQgc3RpY2sgcmh5dGhtcyk6JyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHsgaWQ6ICdkYW5jZScsIGxhYmVsOiAnUHJlc2VydmVkIEFmcmljYW4gcG9seXJoeXRobSAmIGNvbW11bmFsIHdvcnNoaXAnIH0sXG4gICAgICAgICAgeyBpZDogJ2F1Y3Rpb24nLCBsYWJlbDogJ0EgY29sb25pYWwgaGFyYm9yIGJlbGwgc2NoZWR1bGUnIH0sXG4gICAgICAgICAgeyBpZDogJ21hcCcsIGxhYmVsOiAnQSBzdXJ2ZXlpbmcgdG9vbCBmb3IgdGltYmVyIHJvYWRzJyB9LFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0Q2hvaWNlSWQ6ICdkYW5jZScsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdQcmVzZXJ2ZWQhIFRoZSBSaW5nIFNob3V0IG1haW50YWluZWQgYW5jZXN0cmFsIHJoeXRobSBhbmQgc3Bpcml0dWFsIHVuaXR5LCBpbmZsdWVuY2luZyBnb3NwZWwsIGphenosIGFuZCBibHVlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnZ19xMycsXG4gICAgICAgIHByb21wdDogJzMuIEd1bGxhaCBDcmVvbGUgZ3JhbW1hciBhbmQgdm9jYWJ1bGFyeSAoYmxlbmRpbmcgV2VzdCBBZnJpY2FuIHN5bnRheCB3aXRoIEVuZ2xpc2gpOicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7IGlkOiAnbGFuZycsIGxhYmVsOiAnVW5pZmllZCBwZW9wbGUgZnJvbSBkaXZlcnNlIEFmcmljYW4gbmF0aW9ucyBpbnRvIG9uZSB2b2ljZScgfSxcbiAgICAgICAgICB7IGlkOiAnY29kZScsIGxhYmVsOiAnV3JpdHRlbiBvbmx5IGJ5IEV1cm9wZWFuIGdvdmVybm9ycycgfSxcbiAgICAgICAgICB7IGlkOiAnZXh0aW5jdCcsIGxhYmVsOiAnRGlzYXBwZWFyZWQgY29tcGxldGVseSBiZWZvcmUgMTc1MCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdENob2ljZUlkOiAnbGFuZycsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdXZWxsIGRvY3VtZW50ZWQhIEd1bGxhaCBHZWVjaGVlIHJlbWFpbnMgYSBwcm91ZCBsaXZpbmcgbGFuZ3VhZ2UgYW5kIGN1bHR1cmFsIGlkZW50aXR5IHRvZGF5LicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdW5sb2NrczogWyd1bmRlcmdyb3VuZF9sZWRnZXInXSxcbiAgICBwcmVzZXJ2YXRpb25Ob3RlOlxuICAgICAgJ1ByZXNlcnZlZCBwcmltYXJ5IGNvbm5lY3Rpb25zIGJldHdlZW4gV2VzdCBBZnJpY2FuIGNyYWZ0IGxpbmVhZ2VzIGFuZCBsaXZpbmcgR3VsbGFoIEdlZWNoZWUgbGFuZ3VhZ2UsIG11c2ljLCBhbmQgc3dlZXRncmFzcyBhcnRpc3RyeS4nLFxuICAgIHJlYWxXb3JsZENvbm5lY3Rpb246XG4gICAgICAnTGl2aW5nLWhpc3RvcnkgbXVzZXVtcyBjb2xsYWJvcmF0ZSBkaXJlY3RseSB3aXRoIEd1bGxhaCBHZWVjaGVlIHRyYWRpdGlvbi1iZWFyZXJzIHNvIGNvbW11bml0aWVzIHRlbGwgdGhlaXIgb3duIHN0b3JpZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFyb29uX2NvbW11bml0aWVzJyxcbiAgICB0aXRsZTogJ1NlbGYtTGliZXJhdGVkIE1hcm9vbiBDb21tdW5pdGllcycsXG4gICAgc2hvcnRUaXRsZTogJ01hcm9vblxcblNhbmN0dWFyaWVzJyxcbiAgICBlcmE6ICdlcmEyJyxcbiAgICBlcmFMYWJlbDogJ0VyYSBJSSBcdTAwQjcgTG93Y291bnRyeSBHZW5pdXMgJiBTYW5jdHVhcnknLFxuICAgIHllYXJzOiAnMTYwMHNcdTIwMTMxODYwcycsXG4gICAgcmVnaW9uOiAnR3JlYXQgRGlzbWFsIFN3YW1wICYgQ29hc3RhbCBXZXRsYW5kcycsXG4gICAgc3ByaXRlS2V5OiAnbm9kZV9tYXJvb24nLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9ub2RlX21hcm9vbi5wbmcnLFxuICAgIG54OiAwLjIxLFxuICAgIG55OiAwLjQ5LFxuICAgIGNhdGFsb2dOdW1iZXI6ICdBUkMtMTgyNC1NUicsXG4gICAgcHJpbWFyeVNvdXJjZVF1b3RlOlxuICAgICAgJ1x1MjAxQ0RlZXAgd2l0aGluIHRoZSBjeXByZXNzIGhhbW1vY2tzIHdoZXJlIG5vIHBhdHJvbCBob3JzZSBjYW4gcGFzcywgZmFtaWxpZXMgcmFpc2UgY2FiaW5zIG9uIGhpZ2ggcGVhdCBpc2xhbmRzLCB0ZW5kIGhpZGRlbiBnYXJkZW5zLCBhbmQgbGl2ZSBieSB0aGVpciBvd24gY291bnNlbC5cdTIwMUQnLFxuICAgIHByaW1hcnlTb3VyY2VDaXRhdGlvbjogJ0dyZWF0IERpc21hbCBTd2FtcCBIaXN0b3JpY2FsICYgQXJjaGFlb2xvZ2ljYWwgRmllbGQgUmVwb3J0JyxcbiAgICBjb250ZXh0UGFyYWdyYXBoczogW1xuICAgICAgJ0Fjcm9zcyB0aGUgQW1lcmljYXNcdTIwMTRhbmQgZGVlcCBpbnNpZGUgTm9ydGggQW1lcmljYVx1MjAxOXMgR3JlYXQgRGlzbWFsIFN3YW1wIGFsb25nIHRoZSBWaXJnaW5pYVx1MjAxM05vcnRoIENhcm9saW5hIGJvcmRlclx1MjAxNHNlbGYtbGliZXJhdGVkIHBlb3BsZSBlc3RhYmxpc2hlZCBbW21hcm9vbnxNYXJvb24gY29tbXVuaXRpZXNdXSB0aGF0IGVuZHVyZWQgZm9yIGdlbmVyYXRpb25zLicsXG4gICAgICAnVGhyb3VnaCBkZWVwIGVjb2xvZ2ljYWwga25vd2xlZGdlIGFuZCBbW3NlbGZfbGliZXJhdGlvbnxzZWxmLWxpYmVyYXRpb25dXSwgTWFyb29uIHJlc2lkZW50cyB0cmFuc2Zvcm1lZCBsYW5kc2NhcGVzIG91dHNpZGVycyBmZWFyZWQgaW50byBhdXRvbm9tb3VzIHNhbmN0dWFyaWVzLiBUaGV5IGJ1aWx0IGVsZXZhdGVkIHRpbWJlciBzaGVsdGVycywgY2FydmVkIGN5cHJlc3Mgc2hpbmdsZXMgZm9yIGRpc2NyZWV0IHRyYWRlLCBhbmQgc2hhcmVkIFtbbXV0dWFsX2FpZHxtdXR1YWwgYWlkXV0gd2l0aCBuZWFyYnkgZW5zbGF2ZWQgY29tbXVuaXRpZXMgYW5kIGZyZWVkb20gc2Vla2Vycy4nLFxuICAgIF0sXG4gICAgZmVhdHVyZWRWb2NhYklkczogWydtYXJvb24nLCAnc2VsZl9saWJlcmF0aW9uJywgJ211dHVhbF9haWQnXSxcbiAgICBwdXp6bGVUeXBlOiAnc2FuY3R1YXJ5X3N1cnZleScsXG4gICAgcHV6emxlVGl0bGU6ICdTYW5jdHVhcnkgR2VvZ3JhcGh5IFN1cnZleScsXG4gICAgcHV6emxlSW5zdHJ1Y3Rpb25zOlxuICAgICAgJ1N1cnZleSAzIGFyY2hhZW9sb2dpY2FsIGZlYXR1cmVzIG9mIGEgR3JlYXQgRGlzbWFsIFN3YW1wIE1hcm9vbiBzZXR0bGVtZW50IHRvIGRvY3VtZW50IGhvdyBnZW9ncmFwaHkgZW5hYmxlZCBzZWxmLWRldGVybWluYXRpb24uJyxcbiAgICBxdWVzdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtcl9xMScsXG4gICAgICAgIHByb21wdDogJzEuIEVsZXZhdGVkIGRyeSBcIm1lc2ljXCIgaXNsYW5kcyBkZWVwIGluc2lkZSBkZW5zZSBjeXByZXNzIHdldGxhbmRzOicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7IGlkOiAnZGVmZW5zZScsIGxhYmVsOiAnTmF0dXJhbCBkZWZlbnNlIGFnYWluc3QgcGF0cm9scyAmIGRyeSBncm91bmQgZm9yIGNhYmlucycgfSxcbiAgICAgICAgICB7IGlkOiAncG9ydCcsIGxhYmVsOiAnRGVlcC13YXRlciBkb2NrcyBmb3Igb2NlYW4gd2Fyc2hpcHMnIH0sXG4gICAgICAgICAgeyBpZDogJ21pbmUnLCBsYWJlbDogJ09wZW4tcGl0IG1hcmJsZSBxdWFycmllcycgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdENob2ljZUlkOiAnZGVmZW5zZScsXG4gICAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAgICdDb3JyZWN0ISBBcmNoYWVvbG9naXN0cyBmb3VuZCBwb3N0LWhvbGVzIGFuZCBoZWFydGggc2l0ZXMgb24gcmVtb3RlIGhpZ2gtZ3JvdW5kIGlzbGFuZHMgaW5hY2Nlc3NpYmxlIHRvIG1vdW50ZWQgcGF0cm9scy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtcl9xMicsXG4gICAgICAgIHByb21wdDogJzIuIEhhbmQtc3BsaXQgY3lwcmVzcyBzaGluZ2xlcyBhbmQgbWVkaWNpbmFsIGhlcmJzIHRyYWRlZCBxdWlldGx5IGF0IHN3YW1wIGVkZ2VzOicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7IGlkOiAnZWNvbm9teScsIGxhYmVsOiAnU3VzdGFpbmVkIGFuIGluZGVwZW5kZW50IGNvb3BlcmF0aXZlIGVjb25vbXkgZm9yIHRvb2xzICYgc2FsdCcgfSxcbiAgICAgICAgICB7IGlkOiAndGF4JywgbGFiZWw6ICdQYWlkIHJveWFsIGR1dGllcyB0byBFdXJvcGVhbiBjcm93bnMnIH0sXG4gICAgICAgICAgeyBpZDogJ3dhc3RlJywgbGFiZWw6ICdEaXNjYXJkZWQgYXMgdW51c2FibGUgYnJ1c2gnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaG9pY2VJZDogJ2Vjb25vbXknLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnQWNjdXJhdGUhIE1hcm9vbiBhcnRpc2FucyBleGNoYW5nZWQgaGFuZC1jcmFmdGVkIHRpbWJlciBnb29kcyBmb3IgaXJvbiB0b29scywgY2xvdGgsIGFuZCB2aXRhbCBzdXBwbGllcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtcl9xMycsXG4gICAgICAgIHByb21wdDogJzMuIFNlY3JldCBjYW5vZSBjaGFubmVscyBhbmQgbGFudGVybiBzaWduYWxzIGd1aWRpbmcgbmV3Y29tZXJzIHRocm91Z2ggdGhlIG1hcnNoOicsXG4gICAgICAgIGNob2ljZXM6IFtcbiAgICAgICAgICB7IGlkOiAnc2FuY3R1YXJ5JywgbGFiZWw6ICdDb25uZWN0ZWQgTWFyb29uIGNvbW11bml0aWVzIHRvIHdpZGVyIGZyZWVkb20gbmV0d29ya3MnIH0sXG4gICAgICAgICAgeyBpZDogJ3RvdXInLCBsYWJlbDogJ01hcmtlZCBwdWJsaWMgc3RhZ2Vjb2FjaCB0dXJucGlrZXMnIH0sXG4gICAgICAgICAgeyBpZDogJ2NhbmFsJywgbGFiZWw6ICdEcmFpbmVkIHRoZSBlbnRpcmUgc3dhbXAgZHJ5JyB9LFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0Q2hvaWNlSWQ6ICdzYW5jdHVhcnknLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnUHJlc2VydmVkISBUaGUgR3JlYXQgRGlzbWFsIFN3YW1wIHNlcnZlZCBib3RoIGFzIHBlcm1hbmVudCBob21lIGFuZCBhcyBhIHZpdGFsIHNhbmN0dWFyeSB3YXlwb2ludCBhbG9uZyBmcmVlZG9tIHJvdXRlcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHVubG9ja3M6IFsndW5kZXJncm91bmRfbGVkZ2VyJ10sXG4gICAgcHJlc2VydmF0aW9uTm90ZTpcbiAgICAgICdSZWNvcmRlZCBob3cgTWFyb29uIGNvbW11bml0aWVzIGNvbWJpbmVkIHdldGxhbmQgZWNvbG9neSwgY3JhZnRzbWFuc2hpcCwgYW5kIGNvb3BlcmF0aXZlIGdvdmVybmFuY2UgdG8gc3VzdGFpbiBzZWxmLWxpYmVyYXRpb24uJyxcbiAgICByZWFsV29ybGRDb25uZWN0aW9uOlxuICAgICAgJ01vZGVybiB3ZXRsYW5kIGFyY2hhZW9sb2d5IGNvbWJpbmVzIHNvaWwgbWFwcGluZywgb3JhbCBoaXN0b3J5LCBhbmQgYXJ0aWZhY3QgYW5hbHlzaXMgdG8gdW5jb3ZlciBjb21tdW5pdGllcyBsZWZ0IG91dCBvZiBvZmZpY2lhbCBtYXBzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3VuZGVyZ3JvdW5kX2xlZGdlcicsXG4gICAgdGl0bGU6ICdVbmRlcmdyb3VuZCBSYWlscm9hZCBMZWRnZXIgJiBDb2RlZCBOZXR3b3JrcycsXG4gICAgc2hvcnRUaXRsZTogJ0NvZGVkIExlZGdlciAmXFxuRnJlZWRvbSBOZXR3b3JrJyxcbiAgICBlcmE6ICdlcmEzJyxcbiAgICBlcmFMYWJlbDogJ0VyYSBJSUkgXHUwMEI3IENvZGVkIE5ldHdvcmtzICYgTGl2aW5nIEFyY2hpdmUnLFxuICAgIHllYXJzOiAnMTgzMHNcdTIwMTMxODY1JyxcbiAgICByZWdpb246ICdNaWQtQXRsYW50aWMgJiBOb3J0aGVybiBDb3JyaWRvcicsXG4gICAgc3ByaXRlS2V5OiAnbm9kZV9sZWRnZXInLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9ub2RlX2xlZGdlci5wbmcnLFxuICAgIG54OiAwLjM0LFxuICAgIG55OiAwLjI1LFxuICAgIGNhdGFsb2dOdW1iZXI6ICdBUkMtMTg1NC1VUicsXG4gICAgcHJpbWFyeVNvdXJjZVF1b3RlOlxuICAgICAgJ1x1MjAxQ1JlY2VpdmVkIGJ5IGV2ZW5pbmcgc3RlYW1ib2F0OiB0d28gXHUyMDE4bGFyZ2UgYmFsZXMgb2Ygd29vbFx1MjAxOSBhbmQgb25lIFx1MjAxOHNtYWxsIHBhcmNlbFx1MjAxOSBmcm9tIHRoZSBTb3V0aGVybiBEZXBvdDsgZm9yd2FyZGVkIHNhZmVseSB0byB0aGUgTm9ydGggU3RhciBzdGF0aW9uIHdpdGggcHJvdmlzaW9ucyBhbmQgd2ludGVyIGNvYXRzLlx1MjAxRCcsXG4gICAgcHJpbWFyeVNvdXJjZUNpdGF0aW9uOiAnVmlnaWxhbmNlIENvbW1pdHRlZSBDb2RlZCBEaXNwYXRjaCBMZWRnZXIsIGMuIDE4NTQnLFxuICAgIGNvbnRleHRQYXJhZ3JhcGhzOiBbXG4gICAgICAnQXMgZnJlZWRvbSBzZWVrZXJzIGpvdXJuZXllZCBub3J0aCBieSByaXZlciwgcmFpbCwgYW5kIGZvb3RwYXRoLCBbW3ZpZ2lsYW5jZV9jb21taXR0ZWV8dmlnaWxhbmNlIGNvbW1pdHRlZXNdXSBjb29yZGluYXRlZCBhIHZhc3QgW1ttdXR1YWxfYWlkfG11dHVhbC1haWRdXSBuZXR3b3JrLiBCZWNhdXNlIG9wZW4gbGlzdHMgY291bGQgZW5kYW5nZXIgdHJhdmVsZXJzLCBzdGF0aW9ubWFzdGVycyBrZXB0IGVhY2ggW1thcmNoaXZhbF9sZWRnZXJ8YXJjaGl2YWwgbGVkZ2VyXV0gaW4gZGlzZ3Vpc2VkIG1lcmNoYW50IGxhbmd1YWdlLicsXG4gICAgICAnQWxvbmdzaWRlIHdyaXR0ZW4gY29kZXMsIFtbb3JhbF90cmFkaXRpb258b3JhbCB0cmFkaXRpb25dXSBjZWxlYnJhdGVkIGdlb21ldHJpYyB0ZXh0aWxlIGFuZCBxdWlsdCBtb3RpZnNcdTIwMTRsaWtlIHRoZSBOb3J0aCBTdGFyLCBDcm9zc3JvYWRzLCBhbmQgTG9nIENhYmluXHUyMDE0YXMgbWVtb3JhYmxlIHZpc3VhbCBlbWJsZW1zIHRlYWNoaW5nIG5hdmlnYXRpb24sIHJlYWRpbmVzcywgYW5kIHNhZmUgaGFyYm9yLicsXG4gICAgXSxcbiAgICBmZWF0dXJlZFZvY2FiSWRzOiBbJ2FyY2hpdmFsX2xlZGdlcicsICd2aWdpbGFuY2VfY29tbWl0dGVlJywgJ29yYWxfdHJhZGl0aW9uJywgJ211dHVhbF9haWQnXSxcbiAgICBwdXp6bGVUeXBlOiAndGV4dGlsZV9sZWRnZXInLFxuICAgIHB1enpsZVRpdGxlOiAnVGV4dGlsZSBNb3RpZiAmIEVuY3J5cHRlZCBMZWRnZXIgRGVjb2RlcicsXG4gICAgcHV6emxlSW5zdHJ1Y3Rpb25zOlxuICAgICAgJ0RlY29kZSBib3RoIHRoZSBzeW1ib2xpYyB0ZXh0aWxlIG1vdGlmcyBhbmQgdGhlIGVuY3J5cHRlZCBtZXJjaGFudCBsZWRnZXIgZW50cmllcyB0byByZWNvbnN0cnVjdCB0aGUgc2FmZS1yb3V0ZSBkaXNwYXRjaC4nLFxuICAgIHF1ZXN0aW9uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3VyX3ExJyxcbiAgICAgICAgcHJvbXB0OiAnVGV4dGlsZSBNb3RpZiBBIFx1MDBCNyBFaWdodC1Qb2ludGVkIFx1MjAxQ05vcnRoIFN0YXJcdTIwMUQgUXVpbHQgQmxvY2s6JyxcbiAgICAgICAgdmlzdWFsVHlwZTogJ3RleHRpbGVfc3RhcicsXG4gICAgICAgIHZpc3VhbENhcHRpb246ICdHZW9tZXRyaWMgaW5kaWdvICYgZ29sZCBjb21wYXNzIHN0YXIgc3RpdGNoZWQgb24gbGluZW4nLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAgeyBpZDogJ25vcnRoJywgbGFiZWw6ICdGb2xsb3cgdGhlIE5vcnRoIFN0YXIgKFBvbGFyaXMpIHRvd2FyZCBub3J0aGVybiBmcmVlZG9tJyB9LFxuICAgICAgICAgIHsgaWQ6ICdoYXJ2ZXN0JywgbGFiZWw6ICdTaWduYWwgdGhlIHN0YXJ0IG9mIGF1dHVtbiB0b2JhY2NvIHBsYW50aW5nJyB9LFxuICAgICAgICAgIHsgaWQ6ICdzdG9ybScsIGxhYmVsOiAnV2FybiBmaXNoaW5nIGJvYXRzIG9mIHdpbnRlciBpY2UnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaG9pY2VJZDogJ25vcnRoJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ0RlY29kZWQhIFRoZSBOb3J0aCBTdGFyIG1vdGlmIHN5bWJvbGl6ZXMgY2VsZXN0aWFsIG5hdmlnYXRpb24gbm9ydGggYnkgbmlnaHQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndXJfcTInLFxuICAgICAgICBwcm9tcHQ6ICdUZXh0aWxlIE1vdGlmIEIgXHUwMEI3IFx1MjAxQ0xvZyBDYWJpblx1MjAxRCBCbG9jayB3aXRoIEluZGlnby9Hb2xkIENlbnRlciBTcXVhcmU6JyxcbiAgICAgICAgdmlzdWFsVHlwZTogJ3RleHRpbGVfY2FiaW4nLFxuICAgICAgICB2aXN1YWxDYXB0aW9uOiAnQ29uY2VudHJpYyBmcmFtZWQgc3RyaXBzIHN1cnJvdW5kaW5nIGEgd2FybSBoZWFydGggY2VudGVyJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHsgaWQ6ICdzYWZlJywgbGFiZWw6ICdNYXJrcyBhIHdlbGNvbWluZyBzYWZlIGhvdXNlIGFuZCBzaGVsdGVyIGFsb25nIHRoZSByb3V0ZScgfSxcbiAgICAgICAgICB7IGlkOiAnYnJpZGdlJywgbGFiZWw6ICdJbmRpY2F0ZXMgYSBjb2xsYXBzZWQgcml2ZXIgZmVycnknIH0sXG4gICAgICAgICAgeyBpZDogJ21hcmtldCcsIGxhYmVsOiAnQWR2ZXJ0aXNlcyBhIHRvd24gbHVtYmVyIGF1Y3Rpb24nIH0sXG4gICAgICAgIF0sXG4gICAgICAgIGNvcnJlY3RDaG9pY2VJZDogJ3NhZmUnLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnRGVjb2RlZCEgSW4gb3JhbCB0cmFkaXRpb24sIHRoZSBMb2cgQ2FiaW4gbW90aWYgcmVwcmVzZW50ZWQgaGVhcnRoLCBzaGVsdGVyLCBhbmQgYSB0cnVzdGVkIHNhZmUtaG91c2Ugc3RhdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd1cl9xMycsXG4gICAgICAgIHByb21wdDogJ0xlZGdlciBFbnRyeSAjNDIgXHUwMEI3IFx1MjAxQ0ZvcndhcmRlZCAzIFx1MjAxOHBhcmNlbHMgb2YgaGFyZHdhcmVcdTIwMTkgYnkgbmlnaHQgXHUyMDE4Y29uZHVjdG9yXHUyMDE5IHRvIFx1MjAxOFN0YXRpb24gQlx1MjAxOVx1MjAxRDonLFxuICAgICAgICB2aXN1YWxUeXBlOiAnbGVkZ2VyX2VudHJ5JyxcbiAgICAgICAgdmlzdWFsQ2FwdGlvbjogJ0luayBsZWRnZXIgbGluZSBcdTAwQjcgMTQgTm92IDE4NTQgXHUwMEI3IFZpZ2lsYW5jZSBBY2NvdW50IEJvb2snLFxuICAgICAgICBjaG9pY2VzOiBbXG4gICAgICAgICAgeyBpZDogJ3RyYXZlbGVycycsIGxhYmVsOiAnMyBmcmVlZG9tIHNlZWtlcnMgZ3VpZGVkIGJ5IGFuIGVzY29ydCB0byB0aGUgbmV4dCBzYWZlIGhvdXNlJyB9LFxuICAgICAgICAgIHsgaWQ6ICdpcm9uJywgbGFiZWw6ICdBIGNvbW1lcmNpYWwgc2hpcG1lbnQgb2YgaXJvbiBwbG93cyB0byBhIGZvdW5kcnknIH0sXG4gICAgICAgICAgeyBpZDogJ21haWwnLCBsYWJlbDogJ1RocmVlIHNlYWxlZCBsZXR0ZXJzIHNlbnQgdG8gYSBjb2xvbmlhbCBnb3Zlcm5vcicgfSxcbiAgICAgICAgXSxcbiAgICAgICAgY29ycmVjdENob2ljZUlkOiAndHJhdmVsZXJzJyxcbiAgICAgICAgZXhwbGFuYXRpb246XG4gICAgICAgICAgJ0xlZGdlciBkZWNvZGVkISBNZXJjaGFudCB3b3JkcyBsaWtlIFx1MjAxQ3BhcmNlbHMsXHUyMDFEIFx1MjAxQ2JhbGVzLFx1MjAxRCBhbmQgXHUyMDFDY29uZHVjdG9yc1x1MjAxRCBwcm90ZWN0ZWQgZnJlZWRvbSBzZWVrZXJzXHUyMDE5IGlkZW50aXRpZXMgaW4gd3JpdHRlbiBjb3JyZXNwb25kZW5jZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd1cl9xNCcsXG4gICAgICAgIHByb21wdDogJ1RleHRpbGUgTW90aWYgQyBcdTAwQjcgXHUyMDFDQ3Jvc3Nyb2Fkc1x1MjAxRCBEaWFtb25kIFBhdHRlcm46JyxcbiAgICAgICAgdmlzdWFsVHlwZTogJ3RleHRpbGVfY3Jvc3Nyb2FkcycsXG4gICAgICAgIHZpc3VhbENhcHRpb246ICdGb3VyIGludGVyc2VjdGluZyBpbmRpZ28gdHJpYW5nbGVzIG1lZXRpbmcgYXQgYSBjZW50cmFsIGp1bmN0aW9uJyxcbiAgICAgICAgY2hvaWNlczogW1xuICAgICAgICAgIHsgaWQ6ICdodWInLCBsYWJlbDogJ0EgbWFqb3IganVuY3Rpb24gY2l0eSB3aGVyZSByb3V0ZXMgc3BsaXQgdG93YXJkIENhbmFkYSBvciBjb2FzdGFsIHNhbmN0dWFyaWVzJyB9LFxuICAgICAgICAgIHsgaWQ6ICdhbmNob3InLCBsYWJlbDogJ0EgZGVlcC1zZWEgZmlzaGluZyBib3VuZGFyeScgfSxcbiAgICAgICAgICB7IGlkOiAnY2xvY2snLCBsYWJlbDogJ0Egc3VuZGlhbCBwYXR0ZXJuIGZvciBub29uIGJlbGxzJyB9LFxuICAgICAgICBdLFxuICAgICAgICBjb3JyZWN0Q2hvaWNlSWQ6ICdodWInLFxuICAgICAgICBleHBsYW5hdGlvbjpcbiAgICAgICAgICAnQXJjaGl2ZSBjb21wbGV0ZSEgVGhlIENyb3Nzcm9hZHMgZW1ibGVtIHJlcHJlc2VudGVkIG1ham9yIG1lZXRpbmcgaHVicyB3aGVyZSB2aWdpbGFuY2UgY29tbWl0dGVlcyBjb29yZGluYXRlZCBvbndhcmQgdHJhdmVsLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdW5sb2NrczogW10sXG4gICAgcHJlc2VydmF0aW9uTm90ZTpcbiAgICAgICdEZWNvZGVkIHN5bWJvbGljIHRleHRpbGUgdHJhZGl0aW9ucyBhbmQgZW5jcnlwdGVkIHZpZ2lsYW5jZS1jb21taXR0ZWUgbWVyY2hhbnQgbGVkZ2VycyBkb2N1bWVudGluZyBjb2xsZWN0aXZlIG11dHVhbC1haWQgcm91dGVzLicsXG4gICAgcmVhbFdvcmxkQ29ubmVjdGlvbjpcbiAgICAgICdSZWFsIGFyY2hpdmlzdHMgbGlrZSBXaWxsaWFtIFN0aWxsIHNlY3JldGx5IHByZXNlcnZlZCBkZXRhaWxlZCBmcmVlZG9tLXNlZWtlciBsZWRnZXJzIHNvIHNlcGFyYXRlZCBmYW1pbGllcyBjb3VsZCByZXVuaXRlIGFmdGVyIGVtYW5jaXBhdGlvbi4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFJPVVRFX0NPTk5FQ1RJT05TOiBSb3V0ZUNvbm5lY3Rpb25bXSA9IFtcbiAge1xuICAgIGZyb206ICd3ZXN0X2FmcmljYV9yaWNlJyxcbiAgICB0bzogJ21pZGRsZV9wYXNzYWdlJyxcbiAgICBsYWJlbDogJ0F0bGFudGljIENyb3NzaW5nICYgU2VlZCBNZW1vcnknLFxuICAgIGN1cnZlT2Zmc2V0OiAtNDIsXG4gIH0sXG4gIHtcbiAgICBmcm9tOiAnd2VzdF9hZnJpY2FfcmljZScsXG4gICAgdG86ICdjYXJvbGluYV9yaWNlJyxcbiAgICBsYWJlbDogJ0h5ZHJvbG9naWNhbCBSaWNlIEVuZ2luZWVyaW5nJyxcbiAgICBjdXJ2ZU9mZnNldDogNjgsXG4gIH0sXG4gIHtcbiAgICBmcm9tOiAnbWlkZGxlX3Bhc3NhZ2UnLFxuICAgIHRvOiAnZ3VsbGFoX2dlZWNoZWUnLFxuICAgIGxhYmVsOiAnU2hpcG1hdGUgS2luc2hpcCAmIE9yYWwgVHJhZGl0aW9uJyxcbiAgICBjdXJ2ZU9mZnNldDogMzgsXG4gIH0sXG4gIHtcbiAgICBmcm9tOiAnbWlkZGxlX3Bhc3NhZ2UnLFxuICAgIHRvOiAnbWFyb29uX2NvbW11bml0aWVzJyxcbiAgICBsYWJlbDogJ1NlbGYtTGliZXJhdGlvbiAmIFNhbmN0dWFyeScsXG4gICAgY3VydmVPZmZzZXQ6IC0zNixcbiAgfSxcbiAge1xuICAgIGZyb206ICdjYXJvbGluYV9yaWNlJyxcbiAgICB0bzogJ2d1bGxhaF9nZWVjaGVlJyxcbiAgICBsYWJlbDogJ0xvd2NvdW50cnkgSGVyaXRhZ2UgQ29ycmlkb3InLFxuICAgIGN1cnZlT2Zmc2V0OiAxNixcbiAgfSxcbiAge1xuICAgIGZyb206ICdndWxsYWhfZ2VlY2hlZScsXG4gICAgdG86ICd1bmRlcmdyb3VuZF9sZWRnZXInLFxuICAgIGxhYmVsOiAnQ29hc3RhbCBNdXR1YWwtQWlkIE5ldHdvcmsnLFxuICAgIGN1cnZlT2Zmc2V0OiA0NCxcbiAgfSxcbiAge1xuICAgIGZyb206ICdtYXJvb25fY29tbXVuaXRpZXMnLFxuICAgIHRvOiAndW5kZXJncm91bmRfbGVkZ2VyJyxcbiAgICBsYWJlbDogJ1N3YW1wIFdheXBvaW50cyB0byBOb3J0aGVybiBSb3V0ZXMnLFxuICAgIGN1cnZlT2Zmc2V0OiAtMjQsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVFVUT1JJQUxfU1RFUFM6IFR1dG9yaWFsU3RlcFtdID0gW1xuICB7XG4gICAgdGl0bGU6ICdXZWxjb21lLCBQdWJsaWMtSGlzdG9yeSBDdXJhdG9yJyxcbiAgICBib2R5OiAnWW91ciBtaXNzaW9uIGlzIHRvIGludmVzdGlnYXRlIHByaW1hcnkgc291cmNlcyBhY3Jvc3MgdGhpcyBDcmlzaXMgVGltZWxpbmUgTWFwXHUyMDE0ZG9jdW1lbnRpbmcgaG93IGVuc2xhdmVkIGFuZCBzZWxmLWxpYmVyYXRlZCBBZnJpY2FucyBwcmVzZXJ2ZWQgYWdyaWN1bHR1cmFsIHNjaWVuY2UsIGxhbmd1YWdlLCBjcmFmdCwgYW5kIG11dHVhbC1haWQgbmV0d29ya3MuJyxcbiAgICBmb2N1c05vZGVJZDogJ3dlc3RfYWZyaWNhX3JpY2UnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdBcmNoaXZhbCBHbG93ICYgQ29ubmVjdGVkIFJvdXRlcycsXG4gICAgYm9keTogJ05vdGljZSB0aGUgd2FybSBzZXBpYS1nb2xkIGdsb3cgYXJvdW5kIHRoZSBXZXN0IEFmcmljYW4gUmljZSBDb2FzdCBtZWRhbGxpb24uIEhvdmVyaW5nIG9yIHRhcHBpbmcgYW55IHVubG9ja2VkIG1lZGFsbGlvbiBpbGx1bWluYXRlcyBpdHMgY29ubmVjdGVkIGN1bHR1cmFsLXByZXNlcnZhdGlvbiByb3V0ZXMgYWNyb3NzIHRoZSBBdGxhbnRpYy4nLFxuICAgIGZvY3VzTm9kZUlkOiAnd2VzdF9hZnJpY2FfcmljZScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1BsYWluLUxhbmd1YWdlIFZvY2FidWxhcnkgJiBUaW1lbGluZScsXG4gICAgYm9keTogJ0luc2lkZSBldmVyeSByZWNvcmQsIHVuZGVybGluZWQgaW5kaWdvIHRlcm1zIG9wZW4gcGxhaW4tbGFuZ3VhZ2UgS1x1MjAxMzEyIGRlZmluaXRpb25zLiBVc2UgdGhlIENyaXNpcyBUaW1lbGluZSBiYXIgYXQgdGhlIGJvdHRvbSBhbnl0aW1lIHRvIGZpbHRlciBFcmFzIEksIElJLCBhbmQgSUlJLicsXG4gICAgZm9jdXNOb2RlSWQ6ICd3ZXN0X2FmcmljYV9yaWNlJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnSW52ZXN0aWdhdGUgWW91ciBGaXJzdCBSZWNvcmQnLFxuICAgIGJvZHk6ICdDbGljayBvciB0YXAgdGhlIGdsb3dpbmcgV2VzdCBBZnJpY2FuIFJpY2UgQ29hc3QgbWVkYWxsaW9uIG9uIHRoZSByaWdodCBzaWRlIG9mIHRoZSBtYXAgdG8gb3BlbiB5b3VyIGZpcnN0IFByaW1hcnkgU291cmNlIFJlY29yZCBhbmQgYmVnaW4gdW5sb2NraW5nIHRoZSBhcmNoaXZlLicsXG4gICAgZm9jdXNOb2RlSWQ6ICd3ZXN0X2FmcmljYV9yaWNlJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBXSVpBUkRfR1VJREVTOiBSZWNvcmQ8V2l6YXJkSWQsIFdpemFyZEd1aWRlPiA9IHtcbiAgaHlkcm9sb2dpY2FsOiB7XG4gICAgaWQ6ICdoeWRyb2xvZ2ljYWwnLFxuICAgIGV5ZWJyb3c6ICdOZXcgU3lzdGVtIFx1MDBCNyBIeWRyb2xvZ2ljYWwgRW5naW5lZXJpbmcnLFxuICAgIHRpdGxlOiAnSG93IFRpZGFsIFJpY2UgSHlkcm9sb2d5IFdvcmtzJyxcbiAgICBpbnRybzpcbiAgICAgICdCZWZvcmUgc29sdmluZyB0aGlzIGRpYWdyYW0sIGhlcmUgaXMgaG93IFdlc3QgQWZyaWNhbiBlbmdpbmVlcnMgaGFybmVzc2VkIG9jZWFuIHRpZGVzIHRvIGdyb3cgZnJlc2h3YXRlciByaWNlOicsXG4gICAgc3RlcHM6IFtcbiAgICAgICcxLiBSaXZlciB2cy4gT2NlYW46IFR3aWNlIGEgZGF5LCByaXNpbmcgb2NlYW4gdGlkZXMgcHVzaCBsaWdodGVyIGZyZXNod2F0ZXIgdXBzdHJlYW0gYWxvbmcgY29hc3RhbCByaXZlcnMuJyxcbiAgICAgICcyLiBDbGF5IEVtYmFua21lbnQ6IEEgc3R1cmR5IGVhcnRoZW4gd2FsbCBzdXJyb3VuZHMgdGhlIHJpY2UgZmllbGQgc28gc2FsdHkgd2F0ZXIgY2Fubm90IGZsb29kIHRoZSBjcm9wcy4nLFxuICAgICAgJzMuIFRydW5rIEdhdGUgKFNsdWljZSk6IEEgaG9sbG93IHdvb2RlbiB0dW5uZWwgd2l0aCBoaW5nZWQgZG9vcnMgbGV0cyBmcmVzaHdhdGVyIGZsb3cgaW4gYXQgaGlnaCB0aWRlIGFuZCBkcmFpbiBvdXQgYXQgbG93IHRpZGUuJyxcbiAgICBdLFxuICAgIHJlYWxXb3JsZE5vdGU6XG4gICAgICAnUmVhbC1Xb3JsZCBNdXNldW0gU2tpbGw6IEN1cmF0b3JzIGJ1aWxkIHZpc3VhbCBzeXN0ZW0gZGlhZ3JhbXMgdG8gbWFrZSBjb21wbGV4IGhpc3RvcmljYWwgZW5naW5lZXJpbmcgY2xlYXIgZm9yIHN0dWRlbnRzIGFuZCBmYW1pbGllcy4nLFxuICB9LFxuICB0ZXh0aWxlX2xlZGdlcjoge1xuICAgIGlkOiAndGV4dGlsZV9sZWRnZXInLFxuICAgIGV5ZWJyb3c6ICdOZXcgU3lzdGVtIFx1MDBCNyBBcmNoaXZhbCBEZWNvZGluZycsXG4gICAgdGl0bGU6ICdEZWNvZGluZyBIaWRkZW4gTW90aWZzICYgRW5jcnlwdGVkIExlZGdlcnMnLFxuICAgIGludHJvOlxuICAgICAgJ0ZyZWVkb20gbmV0d29ya3MgcHJvdGVjdGVkIHRyYXZlbGVycyBieSBjb21iaW5pbmcgdmlzdWFsIHN5bWJvbGlzbSB3aXRoIGRpc2d1aXNlZCBidXNpbmVzcyB3cml0aW5nOicsXG4gICAgc3RlcHM6IFtcbiAgICAgICcxLiBWaXN1YWwgVGV4dGlsZSBNb3RpZnM6IEdlb21ldHJpYyBwYXR0ZXJucyBsaWtlIHRoZSBOb3J0aCBTdGFyLCBMb2cgQ2FiaW4sIGFuZCBDcm9zc3JvYWRzIGhlbHBlZCBwYXNzIGFsb25nIG5hdmlnYXRpb24gYW5kIHNhZmUtaG91c2UgY29uY2VwdHMgaW4gb3JhbCB0cmFkaXRpb24uJyxcbiAgICAgICcyLiBDb2RlZCBNZXJjaGFudCBMZWRnZXJzOiBBYm9saXRpb25pc3Qgc3RhdGlvbm1hc3RlcnMgd3JvdGUgd29yZHMgbGlrZSBcdTIwMUNwYXJjZWxzLFx1MjAxRCBcdTIwMUNiYWxlcyxcdTIwMUQgYW5kIFx1MjAxQ2NvbmR1Y3RvcnNcdTIwMUQgaW5zdGVhZCBvZiBuYW1lcyBzbyBzZWl6ZWQgYm9va3Mgd291bGQgbm90IGV4cG9zZSBmYW1pbGllcy4nLFxuICAgICAgJzMuIFlvdXIgVGFzazogSW5zcGVjdCBlYWNoIHZpc3VhbCBzd2F0Y2ggb3IgbGVkZ2VyIGV4Y2VycHQgYW5kIGNob29zZSB0aGUgcGxhaW4tbGFuZ3VhZ2UgaGlzdG9yaWNhbCBtZWFuaW5nLicsXG4gICAgXSxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1JlYWwtV29ybGQgTXVzZXVtIFNraWxsOiBBcmNoaXZpc3RzIGNyb3NzLXJlZmVyZW5jZSBjb2RlZCBkaWFyaWVzIHdpdGggbmV3c3BhcGVyIG5vdGljZXMgYW5kIGRlc2NlbmRhbnQgc3RvcmllcyB0byB2ZXJpZnkgc2FmZS1ob3VzZSBuZXR3b3Jrcy4nLFxuICB9LFxuICBjdXJhdG9yX2ZvbGlvOiB7XG4gICAgaWQ6ICdjdXJhdG9yX2ZvbGlvJyxcbiAgICBleWVicm93OiAnTmV3IFN5c3RlbSBcdTAwQjcgQ3VyYXRvclx1MjAxOXMgRm9saW8nLFxuICAgIHRpdGxlOiAnQXJ0aWZhY3QgUHJlc2VydmVkIGluIFlvdXIgTXVzZXVtIEFyY2hpdmUhJyxcbiAgICBpbnRybzpcbiAgICAgICdZb3UganVzdCBjYXRhbG9nZWQgeW91ciBmaXJzdCBQcmltYXJ5IFNvdXJjZSBSZWNvcmQhIEhlcmUgaXMgaG93IHlvdXIgQ3VyYXRvclx1MjAxOXMgRm9saW8gdHJhY2tzIHlvdXIgZXhoaWJpdGlvbjonLFxuICAgIHN0ZXBzOiBbXG4gICAgICAnMS4gQ2F0YWxvZyBOdW1iZXJzOiBFdmVyeSBwcmVzZXJ2ZWQgcmVjb3JkIHJlY2VpdmVzIGEgcmVhbC1zdHlsZSBtdXNldW0gY2F0YWxvZyBJRCAobGlrZSBBUkMtMTY4MC1XQSkgc28gcmVzZWFyY2hlcnMgY2FuIGNpdGUgaXQuJyxcbiAgICAgICcyLiBVbmxvY2tpbmcgUm91dGVzOiBDb21wbGV0aW5nIGFuIGFyY2hpdmUgaWxsdW1pbmF0ZXMgYW5kIHVubG9ja3MgYWRqYWNlbnQgaGlzdG9yaWNhbCBub2RlcyBhbG9uZyB0aGUgQ3Jpc2lzIFRpbWVsaW5lIE1hcC4nLFxuICAgICAgJzMuIEV4aGliaXRpb24gR29hbDogUHJlc2VydmUgYWxsIDYgaW50ZXJjb25uZWN0ZWQgYXJjaGl2ZXMgdG8gY29tcGxldGUgdGhlIGZ1bGwgQXJjaGl2ZXMgb2YgUmVzaWxpZW5jZSBleGhpYml0aW9uLicsXG4gICAgXSxcbiAgICByZWFsV29ybGROb3RlOlxuICAgICAgJ1JlYWwtV29ybGQgTXVzZXVtIFNraWxsOiBQdWJsaWMgaGlzdG9yaWFucyBvcmdhbml6ZSBhcnRpZmFjdHMgaW50byBjb25uZWN0ZWQgdGhlbWVzIHNvIHZpc2l0b3JzIHNlZSBob3cgcGFzdCByZXNpbGllbmNlIHNoYXBlcyBvdXIgd29ybGQgdG9kYXkuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXROb2RlQnlJZChpZDogTm9kZUlkKTogSGlzdG9yaWNhbE5vZGUge1xuICBjb25zdCBmb3VuZCA9IEhJU1RPUklDQUxfTk9ERVMuZmluZCgobikgPT4gbi5pZCA9PT0gaWQpO1xuICBpZiAoIWZvdW5kKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKGBVbmtub3duIG5vZGUgaWQ6ICR7aWR9YCk7XG4gIH1cbiAgcmV0dXJuIGZvdW5kO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIE11c2V1bUF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjYsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2FyY2hpdmVzX3Jlc2lsaWVuY2VfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vbXVzZXVtX2FtYmllbnQubXAzJyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgcGFyY2htZW50OiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXJjaG1lbnQud2F2JyxcbiAgICAgIGNoaW1lOiAnYXNzZXRzL2F1ZGlvL3NmeF9jaGltZS53YXYnLFxuICAgICAgaG92ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2hvdmVyLndhdicsXG4gICAgICByZXRyeTogJ2Fzc2V0cy9hdWRpby9zZnhfcmV0cnkud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwbGF5UGFyY2htZW50KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFyY2htZW50JywgeyB2b2x1bWU6IDAuNTIsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlDaGltZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoaW1lJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gIH1cblxuICBwbGF5SG92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdob3ZlcicsIHsgdm9sdW1lOiAwLjI1LCBtaW5HYXBNczogMTYwIH0pO1xuICB9XG5cbiAgcGxheVJldHJ5KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncmV0cnknLCB7IHZvbHVtZTogMC40OCB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIGRlbGV0ZVN0YXRlLFxuICBsb2FkU3RhdGUsXG4gIHJlZ2lzdGVyQXV0b1NhdmUsXG4gIHNhdmVTdGF0ZSxcbn0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBISVNUT1JJQ0FMX05PREVTLFxuICBUVVRPUklBTF9TVEVQUyxcbiAgZ2V0Tm9kZUJ5SWQsXG59IGZyb20gJy4uL2RhdGEvYXJjaGl2ZXNEYXRhJztcbmltcG9ydCB0eXBlIHtcbiAgQ3VyYXRvclNhdmVEYXRhLFxuICBFcmFJZCxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE5vZGVJZCxcbiAgV2l6YXJkSWQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnYXJjaGl2ZXNfcmVzaWxpZW5jZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogQ3VyYXRvclNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZE5vZGVzOiBbJ3dlc3RfYWZyaWNhX3JpY2UnXSxcbiAgY29tcGxldGVkTm9kZXM6IFtdLFxuICB0dXRvcmlhbENvbXBsZXRlZDogZmFsc2UsXG4gIHNlZW5XaXphcmRzOiBbXSxcbiAgcHJlc2VydmF0aW9uU2NvcmU6IDAsXG59O1xuXG5jb25zdCBWQUxJRF9OT0RFX0lEUyA9IG5ldyBTZXQ8Tm9kZUlkPihISVNUT1JJQ0FMX05PREVTLm1hcCgobikgPT4gbi5pZCkpO1xuY29uc3QgVkFMSURfV0laQVJEUyA9IG5ldyBTZXQ8V2l6YXJkSWQ+KFtcbiAgJ2h5ZHJvbG9naWNhbCcsXG4gICd0ZXh0aWxlX2xlZGdlcicsXG4gICdjdXJhdG9yX2ZvbGlvJyxcbl0pO1xuXG5leHBvcnQgaW50ZXJmYWNlIEV4aGliaXRpb25FdmVudHMge1xuICBjaGFuZ2U6IChzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIG5vZGVDb21wbGV0ZWQ6IChub2RlSWQ6IE5vZGVJZCwgbmV3bHlVbmxvY2tlZDogTm9kZUlkW10pID0+IHZvaWQ7XG4gIG9wZW5XaXphcmQ6ICh3aXphcmRJZDogV2l6YXJkSWQpID0+IHZvaWQ7XG4gIG9wZW5JbnZlc3RpZ2F0aW9uOiAobm9kZUlkOiBOb2RlSWQpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBFeGhpYml0aW9uU3RvcmUgZXh0ZW5kcyBFdmVudEVtaXR0ZXI8RXhoaWJpdGlvbkV2ZW50cz4ge1xuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHNhdmU6IEN1cmF0b3JTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIGFjdGl2ZUVyYTogRXJhSWQgPSAnYWxsJztcbiAgcHJpdmF0ZSBzZWxlY3RlZE5vZGU6IE5vZGVJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyZWROb2RlOiBOb2RlSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcCA9IDA7XG4gIHByaXZhdGUgbW9kYWxPcGVuOiAnbm9uZScgfCAnaW52ZXN0aWdhdGlvbicgfCAnd2l6YXJkJyB8ICdmb2xpbycgfCAnZ2xvc3NhcnknID1cbiAgICAnbm9uZSc7XG4gIHByaXZhdGUgaGFzRXhpc3RpbmdQcm9ncmVzcyA9IGZhbHNlO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGFzeW5jIGh5ZHJhdGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8Q3VyYXRvclNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IEFycmF5LmlzQXJyYXkocmF3LnVubG9ja2VkTm9kZXMpXG4gICAgICAgID8gKHJhdy51bmxvY2tlZE5vZGVzLmZpbHRlcigoaWQpOiBpZCBpcyBOb2RlSWQgPT5cbiAgICAgICAgICAgIFZBTElEX05PREVfSURTLmhhcyhpZCBhcyBOb2RlSWQpXG4gICAgICAgICAgKSBhcyBOb2RlSWRbXSlcbiAgICAgICAgOiBbLi4uREVGQVVMVF9TQVZFLnVubG9ja2VkTm9kZXNdO1xuICAgICAgaWYgKCF1bmxvY2tlZC5pbmNsdWRlcygnd2VzdF9hZnJpY2FfcmljZScpKSB7XG4gICAgICAgIHVubG9ja2VkLnVuc2hpZnQoJ3dlc3RfYWZyaWNhX3JpY2UnKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGNvbXBsZXRlZCA9IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZE5vZGVzKVxuICAgICAgICA/IChyYXcuY29tcGxldGVkTm9kZXMuZmlsdGVyKChpZCk6IGlkIGlzIE5vZGVJZCA9PlxuICAgICAgICAgICAgVkFMSURfTk9ERV9JRFMuaGFzKGlkIGFzIE5vZGVJZClcbiAgICAgICAgICApIGFzIE5vZGVJZFtdKVxuICAgICAgICA6IFtdO1xuICAgICAgY29uc3Qgc2VlbldpemFyZHMgPSBBcnJheS5pc0FycmF5KHJhdy5zZWVuV2l6YXJkcylcbiAgICAgICAgPyAocmF3LnNlZW5XaXphcmRzLmZpbHRlcigoaWQpOiBpZCBpcyBXaXphcmRJZCA9PlxuICAgICAgICAgICAgVkFMSURfV0laQVJEUy5oYXMoaWQgYXMgV2l6YXJkSWQpXG4gICAgICAgICAgKSBhcyBXaXphcmRJZFtdKVxuICAgICAgICA6IFtdO1xuXG4gICAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgIHVubG9ja2VkTm9kZXM6IEFycmF5LmZyb20obmV3IFNldCh1bmxvY2tlZCkpLFxuICAgICAgICBjb21wbGV0ZWROb2RlczogQXJyYXkuZnJvbShuZXcgU2V0KGNvbXBsZXRlZCkpLFxuICAgICAgICB0dXRvcmlhbENvbXBsZXRlZDogQm9vbGVhbihyYXcudHV0b3JpYWxDb21wbGV0ZWQpLFxuICAgICAgICBzZWVuV2l6YXJkczogQXJyYXkuZnJvbShuZXcgU2V0KHNlZW5XaXphcmRzKSksXG4gICAgICAgIHByZXNlcnZhdGlvblNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LnByZXNlcnZhdGlvblNjb3JlKVxuICAgICAgICAgID8gTnVtYmVyKHJhdy5wcmVzZXJ2YXRpb25TY29yZSlcbiAgICAgICAgICA6IGNvbXBsZXRlZC5sZW5ndGggKiAxMDAsXG4gICAgICB9O1xuICAgICAgdGhpcy5oYXNFeGlzdGluZ1Byb2dyZXNzID1cbiAgICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZE5vZGVzLmxlbmd0aCA+IDAgfHwgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkO1xuICAgIH1cblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlLCB7XG4gICAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICAgIGtleTogU0FWRV9LRVksXG4gICAgfSk7XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBnZXRIYXNFeGlzdGluZ1Byb2dyZXNzKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmhhc0V4aXN0aW5nUHJvZ3Jlc3M7XG4gIH1cblxuICBnZXRTYXZlKCk6IFJlYWRvbmx5PEN1cmF0b3JTYXZlRGF0YT4ge1xuICAgIHJldHVybiB0aGlzLnNhdmU7XG4gIH1cblxuICBpc1VubG9ja2VkKGlkOiBOb2RlSWQpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zYXZlLnVubG9ja2VkTm9kZXMuaW5jbHVkZXMoaWQpO1xuICB9XG5cbiAgaXNDb21wbGV0ZWQoaWQ6IE5vZGVJZCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnNhdmUuY29tcGxldGVkTm9kZXMuaW5jbHVkZXMoaWQpO1xuICB9XG5cbiAgaGFzU2VlbldpemFyZChpZDogV2l6YXJkSWQpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zYXZlLnNlZW5XaXphcmRzLmluY2x1ZGVzKGlkKTtcbiAgfVxuXG4gIG1hcmtXaXphcmRTZWVuKGlkOiBXaXphcmRJZCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zYXZlLnNlZW5XaXphcmRzLmluY2x1ZGVzKGlkKSkge1xuICAgICAgdGhpcy5zYXZlLnNlZW5XaXphcmRzLnB1c2goaWQpO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZSk7XG4gICAgfVxuICB9XG5cbiAgc3RhcnRFeGhpYml0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIGlmICghdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkKSB7XG4gICAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMudHV0b3JpYWxTdGVwID0gMDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgfVxuXG4gIGFzeW5jIHJlc2V0QXJjaGl2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCBkZWxldGVTdGF0ZShTQVZFX0tFWSk7XG4gICAgdGhpcy5zYXZlID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgdGhpcy5oYXNFeGlzdGluZ1Byb2dyZXNzID0gZmFsc2U7XG4gICAgdGhpcy5hY3RpdmVFcmEgPSAnYWxsJztcbiAgICB0aGlzLnNlbGVjdGVkTm9kZSA9IG51bGw7XG4gICAgdGhpcy5ob3ZlcmVkTm9kZSA9IG51bGw7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSAnbm9uZSc7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgc2V0QWN0aXZlRXJhKGVyYTogRXJhSWQpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUVyYSA9IGVyYTtcbiAgICB0aGlzLmVtaXRDaGFuZ2UoKTtcbiAgfVxuXG4gIHNldEhvdmVyZWROb2RlKGlkOiBOb2RlSWQgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaG92ZXJlZE5vZGUgPT09IGlkKSByZXR1cm47XG4gICAgdGhpcy5ob3ZlcmVkTm9kZSA9IGlkO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgc2VsZWN0Tm9kZShpZDogTm9kZUlkIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlID0gaWQ7XG4gICAgaWYgKGlkICYmIHRoaXMuaXNVbmxvY2tlZChpZCkpIHtcbiAgICAgIGlmICh0aGlzLnR1dG9yaWFsQWN0aXZlICYmIGlkID09PSAnd2VzdF9hZnJpY2FfcmljZScpIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZVR1dG9yaWFsKCk7XG4gICAgICB9XG4gICAgICB0aGlzLm1vZGFsT3BlbiA9ICdpbnZlc3RpZ2F0aW9uJztcbiAgICAgIHRoaXMuZW1pdCgnb3BlbkludmVzdGlnYXRpb24nLCBpZCk7XG4gICAgICBjb25zdCBub2RlID0gZ2V0Tm9kZUJ5SWQoaWQpO1xuICAgICAgaWYgKG5vZGUucHV6emxlVHlwZSA9PT0gJ2h5ZHJvbG9naWNhbCcgJiYgIXRoaXMuaGFzU2VlbldpemFyZCgnaHlkcm9sb2dpY2FsJykpIHtcbiAgICAgICAgdGhpcy5tYXJrV2l6YXJkU2VlbignaHlkcm9sb2dpY2FsJyk7XG4gICAgICAgIHRoaXMuZW1pdCgnb3BlbldpemFyZCcsICdoeWRyb2xvZ2ljYWwnKTtcbiAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgIG5vZGUucHV6emxlVHlwZSA9PT0gJ3RleHRpbGVfbGVkZ2VyJyAmJlxuICAgICAgICAhdGhpcy5oYXNTZWVuV2l6YXJkKCd0ZXh0aWxlX2xlZGdlcicpXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5tYXJrV2l6YXJkU2VlbigndGV4dGlsZV9sZWRnZXInKTtcbiAgICAgICAgdGhpcy5lbWl0KCdvcGVuV2l6YXJkJywgJ3RleHRpbGVfbGVkZ2VyJyk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgc2V0TW9kYWxPcGVuKFxuICAgIG1vZGFsOiAnbm9uZScgfCAnaW52ZXN0aWdhdGlvbicgfCAnd2l6YXJkJyB8ICdmb2xpbycgfCAnZ2xvc3NhcnknXG4gICk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPcGVuID0gbW9kYWw7XG4gICAgaWYgKG1vZGFsID09PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWROb2RlID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gIH1cblxuICBhZHZhbmNlVHV0b3JpYWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnR1dG9yaWFsQWN0aXZlKSByZXR1cm47XG4gICAgaWYgKHRoaXMudHV0b3JpYWxTdGVwICsgMSA+PSBUVVRPUklBTF9TVEVQUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuY29tcGxldGVUdXRvcmlhbCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1dG9yaWFsU3RlcCArPSAxO1xuICAgICAgdGhpcy5lbWl0Q2hhbmdlKCk7XG4gICAgfVxuICB9XG5cbiAgcmVwbGF5VHV0b3JpYWwoKTogdm9pZCB7XG4gICAgdGhpcy50dXRvcmlhbEFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXAgPSAwO1xuICAgIHRoaXMubW9kYWxPcGVuID0gJ25vbmUnO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgY29tcGxldGVUdXRvcmlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnR1dG9yaWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zYXZlLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICB0aGlzLmhhc0V4aXN0aW5nUHJvZ3Jlc3MgPSB0cnVlO1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICB9XG5cbiAgY29tcGxldGVOb2RlKGlkOiBOb2RlSWQpOiBOb2RlSWRbXSB7XG4gICAgY29uc3Qgbm9kZSA9IGdldE5vZGVCeUlkKGlkKTtcbiAgICBjb25zdCBuZXdseVVubG9ja2VkOiBOb2RlSWRbXSA9IFtdO1xuICAgIGNvbnN0IHdhc0ZpcnN0Q29tcGxldGlvbiA9IHRoaXMuc2F2ZS5jb21wbGV0ZWROb2Rlcy5sZW5ndGggPT09IDA7XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWROb2Rlcy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWROb2Rlcy5wdXNoKGlkKTtcbiAgICAgIHRoaXMuc2F2ZS5wcmVzZXJ2YXRpb25TY29yZSArPSAxNTA7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCB0YXJnZXQgb2Ygbm9kZS51bmxvY2tzKSB7XG4gICAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZE5vZGVzLmluY2x1ZGVzKHRhcmdldCkpIHtcbiAgICAgICAgdGhpcy5zYXZlLnVubG9ja2VkTm9kZXMucHVzaCh0YXJnZXQpO1xuICAgICAgICBuZXdseVVubG9ja2VkLnB1c2godGFyZ2V0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmhhc0V4aXN0aW5nUHJvZ3Jlc3MgPSB0cnVlO1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuICAgIHRoaXMuZW1pdCgnbm9kZUNvbXBsZXRlZCcsIGlkLCBuZXdseVVubG9ja2VkKTtcblxuICAgIGlmICh3YXNGaXJzdENvbXBsZXRpb24gJiYgIXRoaXMuaGFzU2VlbldpemFyZCgnY3VyYXRvcl9mb2xpbycpKSB7XG4gICAgICB0aGlzLm1hcmtXaXphcmRTZWVuKCdjdXJhdG9yX2ZvbGlvJyk7XG4gICAgICB0aGlzLmVtaXQoJ29wZW5XaXphcmQnLCAnY3VyYXRvcl9mb2xpbycpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdENoYW5nZSgpO1xuICAgIHJldHVybiBuZXdseVVubG9ja2VkO1xuICB9XG5cbiAgZ2V0Q3VyYXRvclJhbmsoKTogc3RyaW5nIHtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMuc2F2ZS5jb21wbGV0ZWROb2Rlcy5sZW5ndGg7XG4gICAgaWYgKGNvdW50ID49IEhJU1RPUklDQUxfTk9ERVMubGVuZ3RoKSByZXR1cm4gJ01hc3RlciBFeGhpYml0aW9uIEN1cmF0b3InO1xuICAgIGlmIChjb3VudCA+PSA0KSByZXR1cm4gJ1NlbmlvciBBcmNoaXZpc3QnO1xuICAgIGlmIChjb3VudCA+PSAyKSByZXR1cm4gJ0ZpZWxkIEhpc3Rvcmlhbic7XG4gICAgaWYgKGNvdW50ID49IDEpIHJldHVybiAnQXNzb2NpYXRlIEN1cmF0b3InO1xuICAgIHJldHVybiAnQ3VyYXRvciBBcHByZW50aWNlJztcbiAgfVxuXG4gIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNhdmUucHJlc2VydmF0aW9uU2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHByZXNlcnZlZENvdW50OiB0aGlzLnNhdmUuY29tcGxldGVkTm9kZXMubGVuZ3RoLFxuICAgICAgdG90YWxOb2RlczogSElTVE9SSUNBTF9OT0RFUy5sZW5ndGgsXG4gICAgICBhY3RpdmVFcmE6IHRoaXMuYWN0aXZlRXJhLFxuICAgICAgc2VsZWN0ZWROb2RlOiB0aGlzLnNlbGVjdGVkTm9kZSxcbiAgICAgIGhvdmVyZWROb2RlOiB0aGlzLmhvdmVyZWROb2RlLFxuICAgICAgdHV0b3JpYWxBY3RpdmU6IHRoaXMudHV0b3JpYWxBY3RpdmUsXG4gICAgICB0dXRvcmlhbFN0ZXA6IHRoaXMudHV0b3JpYWxTdGVwLFxuICAgICAgbW9kYWxPcGVuOiB0aGlzLm1vZGFsT3BlbixcbiAgICAgIHBsYXllcjoge1xuICAgICAgICByYW5rOiB0aGlzLmdldEN1cmF0b3JSYW5rKCksXG4gICAgICAgIHVubG9ja2VkQ291bnQ6IHRoaXMuc2F2ZS51bmxvY2tlZE5vZGVzLmxlbmd0aCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdENoYW5nZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ2NoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICB0aGlzLnJlbW92ZUFsbExpc3RlbmVycygpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgSElTVE9SSUNBTF9OT0RFUyxcbiAgUk9VVEVfQ09OTkVDVElPTlMsXG4gIFRVVE9SSUFMX1NURVBTLFxuICBWT0NBQl9HTE9TU0FSWSxcbiAgV0laQVJEX0dVSURFUyxcbiAgZ2V0Tm9kZUJ5SWQsXG59IGZyb20gJy4uL2RhdGEvYXJjaGl2ZXNEYXRhJztcbmltcG9ydCB0eXBlIHsgTXVzZXVtQXVkaW8gfSBmcm9tICcuLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgRXhoaWJpdGlvblN0b3JlIH0gZnJvbSAnLi4vc3lzdGVtcy9zdGF0ZSc7XG5pbXBvcnQgdHlwZSB7XG4gIEVyYUlkLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgSGlzdG9yaWNhbE5vZGUsXG4gIE5vZGVJZCxcbiAgUHV6emxlUXVlc3Rpb24sXG4gIFdpemFyZElkLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBFeGhpYml0aW9uVUkge1xuICBwcml2YXRlIHN0b3JlOiBFeGhpYml0aW9uU3RvcmU7XG4gIHByaXZhdGUgYXVkaW86IE11c2V1bUF1ZGlvO1xuXG4gIC8vIFJvb3Qgb3ZlcmxheXNcbiAgcHJpdmF0ZSB1aU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc2V0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSYW5rTGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFByb2dyZXNzVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUHJvZ3Jlc3NGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Gb2xpbzogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR2xvc3Nhcnk6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkd1aWRlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHByZXZpZXdCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByZXZpZXdFcmE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByZXZpZXdOYW1lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcmV2aWV3SGludDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0dXRvcmlhbERvY2s6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHR1dG9yaWFsU3RlcFRhZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHV0b3JpYWxCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UdXRvcmlhbE5leHQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blR1dG9yaWFsU2tpcDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0aW1lbGluZUJ0bnM6IEhUTUxCdXR0b25FbGVtZW50W107XG5cbiAgLy8gTW9kYWxzXG4gIHByaXZhdGUgaW52TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGludk1lZGFsbGlvbjogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnZFeWVicm93OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnZUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW52Qm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSW52Q2xvc2U6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgd2l6TW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdpekV5ZWJyb3c6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdpelRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB3aXpCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5XaXpDbG9zZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmb2xpb01vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmb2xpb0V5ZWJyb3c6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZvbGlvVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZvbGlvQm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRm9saW9DbG9zZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBhY3RpdmVQdXp6bGVTb2x2ZWQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBhY3RpdmVRdWVzdGlvbkluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50SW52ZXN0aWdhdGlvbklkOiBOb2RlSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBxdWV1ZWRXaXphcmQ6IFdpemFyZElkIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3Ioc3RvcmU6IEV4aGliaXRpb25TdG9yZSwgYXVkaW86IE11c2V1bUF1ZGlvKSB7XG4gICAgdGhpcy5zdG9yZSA9IHN0b3JlO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcblxuICAgIHRoaXMudWlPdmVybGF5ID0gdGhpcy5lbCgndWktb3ZlcmxheScpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5lbCgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuYnRuU3RhcnQgPSB0aGlzLmVsKCdidG4tc3RhcnQtZXhoaWJpdGlvbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuUmVzZXQgPSB0aGlzLmVsKCdidG4tcmVzZXQtYXJjaGl2ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuaHVkUmFua0xhYmVsID0gdGhpcy5lbCgnaHVkLXJhbmstbGFiZWwnKTtcbiAgICB0aGlzLmh1ZFByb2dyZXNzVGV4dCA9IHRoaXMuZWwoJ2h1ZC1wcm9ncmVzcy10ZXh0Jyk7XG4gICAgdGhpcy5odWRQcm9ncmVzc0ZpbGwgPSB0aGlzLmVsKCdodWQtcHJvZ3Jlc3MtZmlsbCcpO1xuICAgIHRoaXMuYnRuRm9saW8gPSB0aGlzLmVsKCdidG4tZm9saW8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bkdsb3NzYXJ5ID0gdGhpcy5lbCgnYnRuLWdsb3NzYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5HdWlkZSA9IHRoaXMuZWwoJ2J0bi1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTXV0ZSA9IHRoaXMuZWwoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnByZXZpZXdCYW5uZXIgPSB0aGlzLmVsKCdub2RlLXByZXZpZXctYmFubmVyJyk7XG4gICAgdGhpcy5wcmV2aWV3RXJhID0gdGhpcy5lbCgncHJldmlldy1lcmEnKTtcbiAgICB0aGlzLnByZXZpZXdOYW1lID0gdGhpcy5lbCgncHJldmlldy1uYW1lJyk7XG4gICAgdGhpcy5wcmV2aWV3SGludCA9IHRoaXMuZWwoJ3ByZXZpZXctaGludCcpO1xuXG4gICAgdGhpcy50dXRvcmlhbERvY2sgPSB0aGlzLmVsKCd0dXRvcmlhbC1kb2NrJyk7XG4gICAgdGhpcy50dXRvcmlhbFN0ZXBUYWcgPSB0aGlzLmVsKCd0dXRvcmlhbC1zdGVwLXRhZycpO1xuICAgIHRoaXMudHV0b3JpYWxUaXRsZSA9IHRoaXMuZWwoJ3R1dG9yaWFsLXRpdGxlJyk7XG4gICAgdGhpcy50dXRvcmlhbEJvZHkgPSB0aGlzLmVsKCd0dXRvcmlhbC1ib2R5Jyk7XG4gICAgdGhpcy5idG5UdXRvcmlhbE5leHQgPSB0aGlzLmVsKCdidG4tdHV0b3JpYWwtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuVHV0b3JpYWxTa2lwID0gdGhpcy5lbCgnYnRuLXR1dG9yaWFsLXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMudGltZWxpbmVCdG5zID0gQXJyYXkuZnJvbShcbiAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuZXJhLWJ0bicpXG4gICAgKTtcblxuICAgIHRoaXMuaW52TW9kYWwgPSB0aGlzLmVsKCdpbnZlc3RpZ2F0aW9uLW1vZGFsJyk7XG4gICAgdGhpcy5pbnZNZWRhbGxpb24gPSB0aGlzLmVsKCdpbnYtbWVkYWxsaW9uJykgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgICB0aGlzLmludkV5ZWJyb3cgPSB0aGlzLmVsKCdpbnYtZXllYnJvdycpO1xuICAgIHRoaXMuaW52VGl0bGUgPSB0aGlzLmVsKCdpbnYtdGl0bGUnKTtcbiAgICB0aGlzLmludkJvZHkgPSB0aGlzLmVsKCdpbnYtYm9keScpO1xuICAgIHRoaXMuYnRuSW52Q2xvc2UgPSB0aGlzLmVsKCdidG4taW52LWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLndpek1vZGFsID0gdGhpcy5lbCgnd2l6YXJkLW1vZGFsJyk7XG4gICAgdGhpcy53aXpFeWVicm93ID0gdGhpcy5lbCgnd2l6LWV5ZWJyb3cnKTtcbiAgICB0aGlzLndpelRpdGxlID0gdGhpcy5lbCgnd2l6LXRpdGxlJyk7XG4gICAgdGhpcy53aXpCb2R5ID0gdGhpcy5lbCgnd2l6LWJvZHknKTtcbiAgICB0aGlzLmJ0bldpekNsb3NlID0gdGhpcy5lbCgnYnRuLXdpei1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5mb2xpb01vZGFsID0gdGhpcy5lbCgnZm9saW8tbW9kYWwnKTtcbiAgICB0aGlzLmZvbGlvRXllYnJvdyA9IHRoaXMuZWwoJ2ZvbGlvLWV5ZWJyb3cnKTtcbiAgICB0aGlzLmZvbGlvVGl0bGUgPSB0aGlzLmVsKCdmb2xpby10aXRsZScpO1xuICAgIHRoaXMuZm9saW9Cb2R5ID0gdGhpcy5lbCgnZm9saW8tYm9keScpO1xuICAgIHRoaXMuYnRuRm9saW9DbG9zZSA9IHRoaXMuZWwoJ2J0bi1mb2xpby1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXJTdGF0ZSh0aGlzLnN0b3JlLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbChpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IG5vZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgaWYgKCFub2RlKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gbm9kZTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICAvLyBQcmV2ZW50IEhVRC90dXRvcmlhbCB0YXBzIGZyb20gYnViYmxpbmcgaW50byB0aGUgUGhhc2VyIG1hcCB1bmRlcm5lYXRoXG4gICAgZm9yIChjb25zdCBlbCBvZiBbdGhpcy50dXRvcmlhbERvY2ssIHRoaXMudWlPdmVybGF5XSkge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgICBpZiAoKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KT8uY2xvc2VzdCgnLmludGVyYWN0aXZlJykpIHtcbiAgICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB7XG4gICAgICAgIGlmICgoZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQpPy5jbG9zZXN0KCcuaW50ZXJhY3RpdmUnKSkge1xuICAgICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdG9yZS5zdGFydEV4aGliaXRpb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdm9pZCB0aGlzLnN0b3JlLnJlc2V0QXJjaGl2ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Gb2xpby5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBhcmNobWVudCgpO1xuICAgICAgdGhpcy5vcGVuRm9saW9Nb2RhbCgnZm9saW8nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuR2xvc3NhcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlQYXJjaG1lbnQoKTtcbiAgICAgIHRoaXMub3BlbkZvbGlvTW9kYWwoJ2dsb3NzYXJ5Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RvcmUucmVwbGF5VHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRvcmlhbE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0b3JlLmFkdmFuY2VUdXRvcmlhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UdXRvcmlhbFNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0b3JlLmNvbXBsZXRlVHV0b3JpYWwoKTtcbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMudGltZWxpbmVCdG5zKSB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICBjb25zdCBlcmEgPSAoYnRuLmRhdGFzZXQuZXJhID8/ICdhbGwnKSBhcyBFcmFJZDtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnN0b3JlLnNldEFjdGl2ZUVyYShlcmEpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5JbnZDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlSW52ZXN0aWdhdGlvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5XaXpDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlV2l6YXJkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkZvbGlvQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5jbG9zZUZvbGlvTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3RvcmUub24oJ2NoYW5nZScsIChzbmFwKSA9PiB0aGlzLnJlbmRlclN0YXRlKHNuYXApKTtcbiAgICB0aGlzLnN0b3JlLm9uKCdvcGVuSW52ZXN0aWdhdGlvbicsIChub2RlSWQpID0+XG4gICAgICB0aGlzLm9wZW5JbnZlc3RpZ2F0aW9uTW9kYWwobm9kZUlkKVxuICAgICk7XG4gICAgdGhpcy5zdG9yZS5vbignb3BlbldpemFyZCcsICh3aXphcmRJZCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLndpek1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgdGhpcy5xdWV1ZWRXaXphcmQgPSB3aXphcmRJZDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMub3BlbldpemFyZE1vZGFsKHdpemFyZElkKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY011dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdGF0ZShzbmFwOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIC8vIEhpZGUgcGVyc2lzdGVudCBtYXAgSFVEIHdoaWxlIFRpdGxlIFNjcmVlbiBvciBhIGZ1bGwgbW9kYWwgaXMgb3BlblxuICAgIGNvbnN0IGhpZGVIdWQgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCBzbmFwLm1vZGFsT3BlbiAhPT0gJ25vbmUnO1xuICAgIHRoaXMudWlPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGhpZGVIdWQpO1xuXG4gICAgLy8gVGl0bGUgc2NyZWVuIHZpc2liaWxpdHlcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgaGFzUHJvZ3Jlc3MgPSB0aGlzLnN0b3JlLmdldEhhc0V4aXN0aW5nUHJvZ3Jlc3MoKTtcbiAgICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSBoYXNQcm9ncmVzc1xuICAgICAgICA/ICdDb250aW51ZSBFeGhpYml0aW9uJ1xuICAgICAgICA6ICdFbnRlciBFeGhpYml0aW9uJztcbiAgICAgIHRoaXMuYnRuUmVzZXQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWhhc1Byb2dyZXNzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gSFVEIHByb2dyZXNzXG4gICAgdGhpcy5odWRSYW5rTGFiZWwudGV4dENvbnRlbnQgPSBzbmFwLnBsYXllci5yYW5rO1xuICAgIHRoaXMuaHVkUHJvZ3Jlc3NUZXh0LnRleHRDb250ZW50ID0gYCR7c25hcC5wcmVzZXJ2ZWRDb3VudH0gLyAke3NuYXAudG90YWxOb2Rlc30gUHJlc2VydmVkYDtcbiAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKChzbmFwLnByZXNlcnZlZENvdW50IC8gc25hcC50b3RhbE5vZGVzKSAqIDEwMCk7XG4gICAgdGhpcy5odWRQcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG4gICAgdGhpcy5idG5Gb2xpby50ZXh0Q29udGVudCA9IGBGb2xpbyAoJHtzbmFwLnByZXNlcnZlZENvdW50fSlgO1xuICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcblxuICAgIC8vIENyaXNpcyBUaW1lbGluZSBlcmEgYnV0dG9uc1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMudGltZWxpbmVCdG5zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQuZXJhID09PSBzbmFwLmFjdGl2ZUVyYSk7XG4gICAgfVxuXG4gICAgLy8gT25ib2FyZGluZyBUdXRvcmlhbCBEb2NrXG4gICAgaWYgKFxuICAgICAgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJlxuICAgICAgc25hcC50dXRvcmlhbEFjdGl2ZSAmJlxuICAgICAgc25hcC5tb2RhbE9wZW4gPT09ICdub25lJ1xuICAgICkge1xuICAgICAgY29uc3Qgc3RlcCA9IFRVVE9SSUFMX1NURVBTW3NuYXAudHV0b3JpYWxTdGVwXSA/PyBUVVRPUklBTF9TVEVQU1swXTtcbiAgICAgIHRoaXMudHV0b3JpYWxEb2NrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy50dXRvcmlhbFN0ZXBUYWcudGV4dENvbnRlbnQgPSBgQ1VSQVRPUiBPUklFTlRBVElPTiBcdTAwQjcgJHtzbmFwLnR1dG9yaWFsU3RlcCArIDF9IC8gJHtUVVRPUklBTF9TVEVQUy5sZW5ndGh9YDtcbiAgICAgIHRoaXMudHV0b3JpYWxUaXRsZS50ZXh0Q29udGVudCA9IHN0ZXAudGl0bGU7XG4gICAgICB0aGlzLnR1dG9yaWFsQm9keS50ZXh0Q29udGVudCA9IHN0ZXAuYm9keTtcbiAgICAgIHRoaXMuYnRuVHV0b3JpYWxOZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgc25hcC50dXRvcmlhbFN0ZXAgKyAxID49IFRVVE9SSUFMX1NURVBTLmxlbmd0aFxuICAgICAgICAgID8gJ0JlZ2luIEludmVzdGlnYXRpb24nXG4gICAgICAgICAgOiAnTmV4dCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHV0b3JpYWxEb2NrLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIENvbnRleHR1YWwgTm9kZSBQcmV2aWV3IEJhbm5lciBvbiBob3ZlclxuICAgIGlmIChcbiAgICAgIHNuYXAuc2NyZWVuID09PSAncGxheWluZycgJiZcbiAgICAgIHNuYXAuaG92ZXJlZE5vZGUgJiZcbiAgICAgIHNuYXAubW9kYWxPcGVuID09PSAnbm9uZSdcbiAgICApIHtcbiAgICAgIGNvbnN0IG5vZGUgPSBnZXROb2RlQnlJZChzbmFwLmhvdmVyZWROb2RlKTtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zdG9yZS5pc1VubG9ja2VkKG5vZGUuaWQpO1xuICAgICAgY29uc3QgY29tcGxldGVkID0gdGhpcy5zdG9yZS5pc0NvbXBsZXRlZChub2RlLmlkKTtcbiAgICAgIGNvbnN0IHJvdXRlcyA9IFJPVVRFX0NPTk5FQ1RJT05TLmZpbHRlcihcbiAgICAgICAgKHIpID0+IHIuZnJvbSA9PT0gbm9kZS5pZCB8fCByLnRvID09PSBub2RlLmlkXG4gICAgICApLmxlbmd0aDtcblxuICAgICAgdGhpcy5wcmV2aWV3RXJhLnRleHRDb250ZW50ID0gYCR7bm9kZS5lcmFMYWJlbH0gXHUwMEI3ICR7bm9kZS55ZWFyc31gO1xuICAgICAgdGhpcy5wcmV2aWV3TmFtZS50ZXh0Q29udGVudCA9IG5vZGUudGl0bGU7XG4gICAgICBpZiAoY29tcGxldGVkKSB7XG4gICAgICAgIHRoaXMucHJldmlld0hpbnQudGV4dENvbnRlbnQgPSBgUHJlc2VydmVkIGluIEZvbGlvICgke25vZGUuY2F0YWxvZ051bWJlcn0pIFx1MDBCNyAke3JvdXRlc30gaWxsdW1pbmF0ZWQgY29ubmVjdGlvbnMgXHUwMEI3IENsaWNrIHRvIHJldmlzaXRgO1xuICAgICAgfSBlbHNlIGlmICh1bmxvY2tlZCkge1xuICAgICAgICB0aGlzLnByZXZpZXdIaW50LnRleHRDb250ZW50ID0gYFVubG9ja2VkIFByaW1hcnkgU291cmNlIFx1MDBCNyAke3JvdXRlc30gY29ubmVjdGVkIHJvdXRlcyBnbG93aW5nIFx1MDBCNyBDbGljayB0byBpbnZlc3RpZ2F0ZWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnByZXZpZXdIaW50LnRleHRDb250ZW50ID1cbiAgICAgICAgICAnTG9ja2VkIEFyY2hpdmUgXHUwMEI3IEludmVzdGlnYXRlIGVhcmxpZXIgY29ubmVjdGVkIG5vZGVzIHRvIHVubG9jayB0aGlzIHJlY29yZCc7XG4gICAgICB9XG4gICAgICB0aGlzLnByZXZpZXdCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHJldmlld0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZvcm1hdHRlZFRleHQocmF3OiBzdHJpbmcpOiBzdHJpbmcge1xuICAgIHJldHVybiByYXcucmVwbGFjZShcbiAgICAgIC9cXFtcXFsoW2EtejAtOV9dKylcXHwoW15cXF1dKylcXF1cXF0vZ2ksXG4gICAgICAoX21hdGNoLCB0ZXJtSWQ6IHN0cmluZywgbGFiZWw6IHN0cmluZykgPT5cbiAgICAgICAgYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwidm9jYWItdGVybVwiIGRhdGEtdm9jYWI9XCIke3Rlcm1JZH1cIj4ke2xhYmVsfTwvYnV0dG9uPmBcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuSW52ZXN0aWdhdGlvbk1vZGFsKG5vZGVJZDogTm9kZUlkKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZSA9IGdldE5vZGVCeUlkKG5vZGVJZCk7XG4gICAgdGhpcy5jdXJyZW50SW52ZXN0aWdhdGlvbklkID0gbm9kZUlkO1xuICAgIHRoaXMuYWN0aXZlUHV6emxlU29sdmVkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgdGhpcy5hY3RpdmVRdWVzdGlvbkluZGV4ID0gMDtcblxuICAgIGlmICh0aGlzLnN0b3JlLmlzQ29tcGxldGVkKG5vZGVJZCkpIHtcbiAgICAgIGZvciAoY29uc3QgcSBvZiBub2RlLnF1ZXN0aW9ucykge1xuICAgICAgICB0aGlzLmFjdGl2ZVB1enpsZVNvbHZlZC5hZGQocS5pZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5pbnZNZWRhbGxpb24uc3JjID0gbm9kZS5zcHJpdGVQYXRoO1xuICAgIHRoaXMuaW52TWVkYWxsaW9uLmFsdCA9IG5vZGUudGl0bGU7XG4gICAgdGhpcy5pbnZFeWVicm93LnRleHRDb250ZW50ID0gYCR7bm9kZS5lcmFMYWJlbH0gXHUwMEI3ICR7bm9kZS55ZWFyc30gXHUwMEI3ICR7bm9kZS5yZWdpb259IFx1MDBCNyAke25vZGUuY2F0YWxvZ051bWJlcn1gO1xuICAgIHRoaXMuaW52VGl0bGUudGV4dENvbnRlbnQgPSBub2RlLnRpdGxlO1xuXG4gICAgdGhpcy5yZW5kZXJJbnZlc3RpZ2F0aW9uQm9keShub2RlKTtcbiAgICB0aGlzLmludk1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJJbnZlc3RpZ2F0aW9uQm9keShub2RlOiBIaXN0b3JpY2FsTm9kZSk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29tcGxldGVkID0gdGhpcy5zdG9yZS5pc0NvbXBsZXRlZChub2RlLmlkKTtcbiAgICBjb25zdCBjb250ZXh0SHRtbCA9IG5vZGUuY29udGV4dFBhcmFncmFwaHNcbiAgICAgIC5tYXAoKHApID0+IGA8cCBjbGFzcz1cImNvbnRleHQtdGV4dFwiPiR7dGhpcy5yZW5kZXJGb3JtYXR0ZWRUZXh0KHApfTwvcD5gKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgY29uc3QgaHlkcm9TdmcgPVxuICAgICAgbm9kZS5wdXp6bGVUeXBlID09PSAnaHlkcm9sb2dpY2FsJ1xuICAgICAgICA/IHRoaXMuYnVpbGRIeWRyb2xvZ2ljYWxEaWFncmFtU3ZnKClcbiAgICAgICAgOiAnJztcblxuICAgIGNvbnN0IGFsbFNvbHZlZCA9IHRoaXMuYWN0aXZlUHV6emxlU29sdmVkLnNpemUgPj0gbm9kZS5xdWVzdGlvbnMubGVuZ3RoO1xuICAgIGNvbnN0IGNsYW1wZWRJZHggPSBNYXRoLm1pbihcbiAgICAgIHRoaXMuYWN0aXZlUXVlc3Rpb25JbmRleCxcbiAgICAgIE1hdGgubWF4KDAsIG5vZGUucXVlc3Rpb25zLmxlbmd0aCAtIDEpXG4gICAgKTtcbiAgICBjb25zdCBhY3RpdmVRID0gbm9kZS5xdWVzdGlvbnNbY2xhbXBlZElkeF07XG4gICAgY29uc3QgYWN0aXZlUXVlc3Rpb25IdG1sID1cbiAgICAgICFhbGxTb2x2ZWQgJiYgYWN0aXZlUSA/IHRoaXMuYnVpbGRRdWVzdGlvbkh0bWwoYWN0aXZlUSkgOiAnJztcblxuICAgIHRoaXMuaW52Qm9keS5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2PlxuICAgICAgICA8YmxvY2txdW90ZSBjbGFzcz1cInNvdXJjZS1xdW90ZVwiPlxuICAgICAgICAgICR7bm9kZS5wcmltYXJ5U291cmNlUXVvdGV9XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzb3VyY2UtY2l0YXRpb25cIj5cdTIwMTQgJHtub2RlLnByaW1hcnlTb3VyY2VDaXRhdGlvbn08L3NwYW4+XG4gICAgICAgIDwvYmxvY2txdW90ZT5cbiAgICAgICAgJHtjb250ZXh0SHRtbH1cbiAgICAgICAgPGRpdiBpZD1cImludi12b2NhYi1ib3hcIj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwidGFzay1ib3hcIj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDtqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjthbGlnbi1pdGVtczpjZW50ZXI7Z2FwOjhweDttYXJnaW4tYm90dG9tOjRweDtcIj5cbiAgICAgICAgICA8aDMgY2xhc3M9XCJ0YXNrLWhlYWRpbmdcIiBzdHlsZT1cIm1hcmdpbjowO1wiPiR7bm9kZS5wdXp6bGVUaXRsZX08L2gzPlxuICAgICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEycHg7Zm9udC13ZWlnaHQ6NzAwO2NvbG9yOnZhcigtLWluZGlnby1taWQpO3doaXRlLXNwYWNlOm5vd3JhcDtcIj5cbiAgICAgICAgICAgICR7TWF0aC5taW4odGhpcy5hY3RpdmVQdXp6bGVTb2x2ZWQuc2l6ZSwgbm9kZS5xdWVzdGlvbnMubGVuZ3RoKX0gLyAke25vZGUucXVlc3Rpb25zLmxlbmd0aH0gU29sdmVkXG4gICAgICAgICAgPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJ0YXNrLWluc3RydWN0aW9uc1wiPiR7bm9kZS5wdXp6bGVJbnN0cnVjdGlvbnN9PC9wPlxuICAgICAgICAke2h5ZHJvU3ZnfVxuICAgICAgICA8ZGl2IGlkPVwiaW52LXF1ZXN0aW9ucy1saXN0XCI+JHthY3RpdmVRdWVzdGlvbkh0bWx9PC9kaXY+XG4gICAgICAgIDxkaXYgaWQ9XCJpbnYtdGFzay1mZWVkYmFja1wiPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICBpc0NvbXBsZXRlZCB8fCBhbGxTb2x2ZWRcbiAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImZlZWRiYWNrLWJhbm5lciBzdWNjZXNzXCI+XG4gICAgICAgICAgICAgICAgICBcdTI3MTMgUHJlc2VydmVkIGluIEN1cmF0b3IncyBGb2xpbyAoJHtub2RlLmNhdGFsb2dOdW1iZXJ9KSEgJHtub2RlLnByZXNlcnZhdGlvbk5vdGV9XG4gICAgICAgICAgICAgICAgPC9kaXY+YFxuICAgICAgICAgICAgICA6IGA8ZGl2IGNsYXNzPVwiZmVlZGJhY2stYmFubmVyIGluZm9cIj5cbiAgICAgICAgICAgICAgICAgIENoZWNrICR7Y2xhbXBlZElkeCArIDF9IG9mICR7bm9kZS5xdWVzdGlvbnMubGVuZ3RofSBcdTAwQjcgU2VsZWN0IHRoZSBiZXN0IGFyY2hpdmFsIGFuc3dlciBhYm92ZS5cbiAgICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgJHtcbiAgICAgICAgICBpc0NvbXBsZXRlZCB8fCBhbGxTb2x2ZWRcbiAgICAgICAgICAgID8gYDxkaXYgc3R5bGU9XCJtYXJnaW4tdG9wOjEycHg7ZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpmbGV4LWVuZDtnYXA6OHB4O2ZsZXgtd3JhcDp3cmFwO1wiPlxuICAgICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuIGJ0bi1wcmltYXJ5IGJ0bi1jb21wYWN0XCIgaWQ9XCJidG4taW52LXJldHVybi1tYXBcIj5SZXR1cm4gdG8gTWFwPC9idXR0b24+XG4gICAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICAgIDogJydcbiAgICAgICAgfVxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIC8vIEJpbmQgY2xpY2thYmxlIHZvY2FidWxhcnkgdGVybXNcbiAgICB0aGlzLmludkJvZHlcbiAgICAgIC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtdm9jYWJdJylcbiAgICAgIC5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHZvY2FiSWQgPSBidG4uZGF0YXNldC52b2NhYjtcbiAgICAgICAgICBpZiAoIXZvY2FiSWQgfHwgIVZPQ0FCX0dMT1NTQVJZW3ZvY2FiSWRdKSByZXR1cm47XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLnNob3dJbmxpbmVWb2NhYih2b2NhYklkKTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgIC8vIEJpbmQgcHV6emxlIGNob2ljZXNcbiAgICB0aGlzLmludkJvZHlcbiAgICAgIC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtcS1pZF0nKVxuICAgICAgLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgcUlkID0gYnRuLmRhdGFzZXQucUlkITtcbiAgICAgICAgICBjb25zdCBjaG9pY2VJZCA9IGJ0bi5kYXRhc2V0LmNob2ljZUlkITtcbiAgICAgICAgICB0aGlzLmhhbmRsZVB1enpsZUNob2ljZShub2RlLCBxSWQsIGNob2ljZUlkLCBidG4pO1xuICAgICAgICB9KTtcbiAgICAgIH0pO1xuXG4gICAgY29uc3QgcmV0dXJuQnRuID0gdGhpcy5pbnZCb2R5LnF1ZXJ5U2VsZWN0b3I8SFRNTEJ1dHRvbkVsZW1lbnQ+KFxuICAgICAgJyNidG4taW52LXJldHVybi1tYXAnXG4gICAgKTtcbiAgICBpZiAocmV0dXJuQnRuKSB7XG4gICAgICByZXR1cm5CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuY2xvc2VJbnZlc3RpZ2F0aW9uKCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dJbmxpbmVWb2NhYih2b2NhYklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXJtID0gVk9DQUJfR0xPU1NBUllbdm9jYWJJZF07XG4gICAgY29uc3QgYm94ID0gdGhpcy5pbnZCb2R5LnF1ZXJ5U2VsZWN0b3IoJyNpbnYtdm9jYWItYm94Jyk7XG4gICAgaWYgKCF0ZXJtIHx8ICFib3gpIHJldHVybjtcbiAgICBib3guaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInZvY2FiLWNhcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInZvY2FiLWNhcmQtdGl0bGVcIj5cbiAgICAgICAgICA8c3Bhbj5Wb2NhYnVsYXJ5IFx1MDBCNyAke3Rlcm0udGVybX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2PiR7dGVybS5kZWZpbml0aW9ufTwvZGl2PlxuICAgICAgICA8ZGl2IHN0eWxlPVwibWFyZ2luLXRvcDo1cHg7Zm9udC1zaXplOjEzcHg7Y29sb3I6dmFyKC0taW5kaWdvLW1pZCk7XCI+XG4gICAgICAgICAgPHN0cm9uZz5SZWFsLVdvcmxkIENvbm5lY3Rpb246PC9zdHJvbmc+ICR7dGVybS5yZWFsV29ybGRMaW5rfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUXVlc3Rpb25IdG1sKHE6IFB1enpsZVF1ZXN0aW9uKTogc3RyaW5nIHtcbiAgICBjb25zdCBzb2x2ZWQgPSB0aGlzLmFjdGl2ZVB1enpsZVNvbHZlZC5oYXMocS5pZCk7XG4gICAgY29uc3QgdmlzdWFsSHRtbCA9IHEudmlzdWFsVHlwZSA/IHRoaXMuYnVpbGRWaXN1YWxDdWVIdG1sKHEpIDogJyc7XG5cbiAgICBjb25zdCBjaG9pY2VzSHRtbCA9IHEuY2hvaWNlc1xuICAgICAgLm1hcCgoYykgPT4ge1xuICAgICAgICBjb25zdCBpc0NvcnJlY3QgPSBzb2x2ZWQgJiYgYy5pZCA9PT0gcS5jb3JyZWN0Q2hvaWNlSWQ7XG4gICAgICAgIHJldHVybiBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJjaG9pY2UtYnRuICR7aXNDb3JyZWN0ID8gJ2NvcnJlY3QnIDogJyd9XCIgZGF0YS1xLWlkPVwiJHtxLmlkfVwiIGRhdGEtY2hvaWNlLWlkPVwiJHtjLmlkfVwiICR7c29sdmVkID8gJ2Rpc2FibGVkJyA6ICcnfT4ke2MubGFiZWx9PC9idXR0b24+YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cInB1enpsZS1pdGVtICR7c29sdmVkID8gJ3NvbHZlZCcgOiAnJ31cIj5cbiAgICAgICAgJHt2aXN1YWxIdG1sfVxuICAgICAgICA8ZGl2IGNsYXNzPVwicHV6emxlLXByb21wdFwiPiR7cS5wcm9tcHR9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2Utcm93XCI+JHtjaG9pY2VzSHRtbH08L2Rpdj5cbiAgICAgICAgJHtcbiAgICAgICAgICBzb2x2ZWRcbiAgICAgICAgICAgID8gYDxkaXYgc3R5bGU9XCJtYXJnaW4tdG9wOjZweDtmb250LXNpemU6MTNweDtjb2xvcjp2YXIoLS1zdWNjZXNzLWdyZWVuKTtmb250LXdlaWdodDo3MDA7XCI+JHtxLmV4cGxhbmF0aW9ufTwvZGl2PmBcbiAgICAgICAgICAgIDogJydcbiAgICAgICAgfVxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIeWRyb2xvZ2ljYWxEaWFncmFtU3ZnKCk6IHN0cmluZyB7XG4gICAgY29uc3QgczEgPSB0aGlzLmFjdGl2ZVB1enpsZVNvbHZlZC5oYXMoJ2NyX3ExJyk7XG4gICAgY29uc3QgczIgPSB0aGlzLmFjdGl2ZVB1enpsZVNvbHZlZC5oYXMoJ2NyX3EyJyk7XG4gICAgY29uc3QgczMgPSB0aGlzLmFjdGl2ZVB1enpsZVNvbHZlZC5oYXMoJ2NyX3EzJyk7XG4gICAgY29uc3QgczQgPSB0aGlzLmFjdGl2ZVB1enpsZVNvbHZlZC5oYXMoJ2NyX3E0Jyk7XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cImh5ZHJvLWRpYWdyYW1cIiBhcmlhLWxhYmVsPVwiVGlkYWwgUmljZSBIeWRyb2xvZ3kgRGlhZ3JhbVwiPlxuICAgICAgICA8c3ZnIHZpZXdCb3g9XCIwIDAgNDYwIDEyMFwiIHN0eWxlPVwiZGlzcGxheTpibG9jazt3aWR0aDoxMDAlO2hlaWdodDphdXRvO1wiPlxuICAgICAgICAgIDwhLS0gUml2ZXIgd2F0ZXIgLS0+XG4gICAgICAgICAgPHJlY3QgeD1cIjBcIiB5PVwiNDJcIiB3aWR0aD1cIjExOFwiIGhlaWdodD1cIjc4XCIgZmlsbD1cIiR7czIgPyAnIzNiNmVhNScgOiAnIzU4Nzg5OSd9XCIgLz5cbiAgICAgICAgICA8dGV4dCB4PVwiNThcIiB5PVwiNjhcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjZmRmNmU2XCIgZm9udC1zaXplPVwiMTFcIiBmb250LXdlaWdodD1cImJvbGRcIj5UaWRhbCBSaXZlcjwvdGV4dD5cbiAgICAgICAgICA8dGV4dCB4PVwiNThcIiB5PVwiODRcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjZGNlOWY3XCIgZm9udC1zaXplPVwiOS41XCI+RnJlc2h3YXRlciBvbiBUb3A8L3RleHQ+XG4gICAgICAgICAgPHJlY3QgeD1cIjBcIiB5PVwiOTZcIiB3aWR0aD1cIjExOFwiIGhlaWdodD1cIjI0XCIgZmlsbD1cIiMxZTM1NTJcIiAvPlxuICAgICAgICAgIDx0ZXh0IHg9XCI1OFwiIHk9XCIxMTJcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjYjhjYmUwXCIgZm9udC1zaXplPVwiOVwiPkhlYXZpZXIgU2FsdHdhdGVyPC90ZXh0PlxuXG4gICAgICAgICAgPCEtLSBDbGF5IEVtYmFua21lbnQgKERpa2UpIC0tPlxuICAgICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjExMiwxMjAgMTMwLDMwIDE2NiwzMCAxODQsMTIwXCIgZmlsbD1cIiR7czEgPyAnIzhiNWUzNCcgOiAnI2E4OTQ3YSd9XCIgc3Ryb2tlPVwiIzRkMzQxY1wiIHN0cm9rZS13aWR0aD1cIjJcIiAvPlxuICAgICAgICAgIDx0ZXh0IHg9XCIxNDhcIiB5PVwiMjJcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjMjQxYzE1XCIgZm9udC1zaXplPVwiMTBcIiBmb250LXdlaWdodD1cImJvbGRcIj4xLiBDbGF5IERpa2U8L3RleHQ+XG5cbiAgICAgICAgICA8IS0tIFdvb2RlbiBIb2xsb3ctTG9nIFRydW5rIEdhdGUgLS0+XG4gICAgICAgICAgPHJlY3QgeD1cIjExNlwiIHk9XCI2NFwiIHdpZHRoPVwiNjZcIiBoZWlnaHQ9XCIxNlwiIGZpbGw9XCIke3MyID8gJyNkNGE2NGEnIDogJyM3MzYyNGQnfVwiIHN0cm9rZT1cIiMyYjFlMTBcIiBzdHJva2Utd2lkdGg9XCIxLjVcIiAvPlxuICAgICAgICAgIDx0ZXh0IHg9XCIxNDhcIiB5PVwiOTZcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjZmRmNmU2XCIgZm9udC1zaXplPVwiOVwiIGZvbnQtd2VpZ2h0PVwiYm9sZFwiPjIuIFRydW5rIEdhdGU8L3RleHQ+XG5cbiAgICAgICAgICA8IS0tIFJpY2UgRmllbGQgUGFkZHkgLS0+XG4gICAgICAgICAgPHJlY3QgeD1cIjE4NFwiIHk9XCI3NlwiIHdpZHRoPVwiMTg2XCIgaGVpZ2h0PVwiNDRcIiBmaWxsPVwiIzZiNTYzY1wiIC8+XG4gICAgICAgICAgPHJlY3QgeD1cIjE4NFwiIHk9XCI2MFwiIHdpZHRoPVwiMTg2XCIgaGVpZ2h0PVwiMThcIiBmaWxsPVwiJHtzMyA/ICcjNGM4NmI4JyA6ICcjYjhjNGNmJ31cIiBvcGFjaXR5PVwiJHtzMyA/ICcwLjg4JyA6ICcwLjQ1J31cIiAvPlxuICAgICAgICAgIDx0ZXh0IHg9XCIyNzdcIiB5PVwiNDlcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZpbGw9XCIjMmQ1YTQzXCIgZm9udC1zaXplPVwiMTAuNVwiIGZvbnQtd2VpZ2h0PVwiYm9sZFwiPjMuIElycmlnYXRlZCBSaWNlIEZpZWxkPC90ZXh0PlxuICAgICAgICAgIDwhLS0gUmljZSBzdGFsa3MgLS0+XG4gICAgICAgICAgPGcgc3Ryb2tlPVwiJHtzMyA/ICcjM2I3MzQ1JyA6ICcjODU4MDY4J31cIiBzdHJva2Utd2lkdGg9XCIyXCI+XG4gICAgICAgICAgICA8bGluZSB4MT1cIjIxMFwiIHkxPVwiNzZcIiB4Mj1cIjIxMFwiIHkyPVwiNTRcIiAvPlxuICAgICAgICAgICAgPGxpbmUgeDE9XCIyMzVcIiB5MT1cIjc2XCIgeDI9XCIyMzVcIiB5Mj1cIjUyXCIgLz5cbiAgICAgICAgICAgIDxsaW5lIHgxPVwiMjYwXCIgeTE9XCI3NlwiIHgyPVwiMjYwXCIgeTI9XCI1NVwiIC8+XG4gICAgICAgICAgICA8bGluZSB4MT1cIjI4NVwiIHkxPVwiNzZcIiB4Mj1cIjI4NVwiIHkyPVwiNTJcIiAvPlxuICAgICAgICAgICAgPGxpbmUgeDE9XCIzMTBcIiB5MT1cIjc2XCIgeDI9XCIzMTBcIiB5Mj1cIjU0XCIgLz5cbiAgICAgICAgICAgIDxsaW5lIHgxPVwiMzM1XCIgeTE9XCI3NlwiIHgyPVwiMzM1XCIgeTI9XCI1M1wiIC8+XG4gICAgICAgICAgPC9nPlxuXG4gICAgICAgICAgPCEtLSBEcmFpbmFnZSBDYW5hbCAtLT5cbiAgICAgICAgICA8cmVjdCB4PVwiMzcwXCIgeT1cIjYyXCIgd2lkdGg9XCI5MFwiIGhlaWdodD1cIjU4XCIgZmlsbD1cIiR7czQgPyAnIzNjNmU5YycgOiAnIzhjODM3Nid9XCIgLz5cbiAgICAgICAgICA8dGV4dCB4PVwiNDE1XCIgeT1cIjU0XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmaWxsPVwiIzI0MWMxNVwiIGZvbnQtc2l6ZT1cIjEwXCIgZm9udC13ZWlnaHQ9XCJib2xkXCI+NC4gRHJhaW4gQ2FuYWw8L3RleHQ+XG4gICAgICAgICAgPHRleHQgeD1cIjQxNVwiIHk9XCI5MlwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZmlsbD1cIiNmZGY2ZTZcIiBmb250LXNpemU9XCI5LjVcIj4ke3M0ID8gJ0xvdyBUaWRlIE91dGZsb3cgXHUyMTkyJyA6ICdBd2FpdGluZyBDYWxpYnJhdGlvbid9PC90ZXh0PlxuICAgICAgICA8L3N2Zz5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVmlzdWFsQ3VlSHRtbChxOiBQdXp6bGVRdWVzdGlvbik6IHN0cmluZyB7XG4gICAgaWYgKHEudmlzdWFsVHlwZSA9PT0gJ2xlZGdlcl9lbnRyeScpIHtcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxkaXYgc3R5bGU9XCJiYWNrZ3JvdW5kOiNlZmUzYzY7Ym9yZGVyOjFweCBkYXNoZWQgdmFyKC0tYnJhc3MtZGFyayk7Ym9yZGVyLXJhZGl1czo1cHg7cGFkZGluZzo2cHggMTBweDttYXJnaW4tYm90dG9tOjdweDtmb250LWZhbWlseTpHZW9yZ2lhLHNlcmlmO2ZvbnQtc2l6ZToxMi41cHg7Y29sb3I6IzJiMjExNjtcIj5cbiAgICAgICAgICA8c3Ryb25nPkFyY2hpdmFsIExlZGdlciBFeHRyYWN0Ojwvc3Ryb25nPiAke3EudmlzdWFsQ2FwdGlvbiA/PyAnJ31cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGxldCBzdmdJbm5lciA9ICcnO1xuICAgIGlmIChxLnZpc3VhbFR5cGUgPT09ICd0ZXh0aWxlX3N0YXInKSB7XG4gICAgICBzdmdJbm5lciA9IGBcbiAgICAgICAgPHJlY3Qgd2lkdGg9XCI1NFwiIGhlaWdodD1cIjU0XCIgZmlsbD1cIiNmN2VkZDZcIiAvPlxuICAgICAgICA8cG9seWdvbiBwb2ludHM9XCIyNyw0IDMyLDIxIDUwLDI3IDMyLDMzIDI3LDUwIDIyLDMzIDQsMjcgMjIsMjFcIiBmaWxsPVwiIzFmMzM1MlwiIC8+XG4gICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjI3LDEyIDMxLDIzIDQyLDI3IDMxLDMxIDI3LDQyIDIzLDMxIDEyLDI3IDIzLDIzXCIgZmlsbD1cIiNkNGE2NGFcIiAvPlxuICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHEudmlzdWFsVHlwZSA9PT0gJ3RleHRpbGVfY2FiaW4nKSB7XG4gICAgICBzdmdJbm5lciA9IGBcbiAgICAgICAgPHJlY3Qgd2lkdGg9XCI1NFwiIGhlaWdodD1cIjU0XCIgZmlsbD1cIiMxZjMzNTJcIiAvPlxuICAgICAgICA8cmVjdCB4PVwiNlwiIHk9XCI2XCIgd2lkdGg9XCI0MlwiIGhlaWdodD1cIjQyXCIgZmlsbD1cIiNlOGQ0YWNcIiAvPlxuICAgICAgICA8cmVjdCB4PVwiMTJcIiB5PVwiMTJcIiB3aWR0aD1cIjMwXCIgaGVpZ2h0PVwiMzBcIiBmaWxsPVwiIzJmNGI3NVwiIC8+XG4gICAgICAgIDxyZWN0IHg9XCIxOFwiIHk9XCIxOFwiIHdpZHRoPVwiMThcIiBoZWlnaHQ9XCIxOFwiIGZpbGw9XCIjZDRhNjRhXCIgLz5cbiAgICAgIGA7XG4gICAgfSBlbHNlIGlmIChxLnZpc3VhbFR5cGUgPT09ICd0ZXh0aWxlX2Nyb3Nzcm9hZHMnKSB7XG4gICAgICBzdmdJbm5lciA9IGBcbiAgICAgICAgPHJlY3Qgd2lkdGg9XCI1NFwiIGhlaWdodD1cIjU0XCIgZmlsbD1cIiNmN2VkZDZcIiAvPlxuICAgICAgICA8cG9seWdvbiBwb2ludHM9XCIyNyw0IDM4LDI3IDI3LDUwIDE2LDI3XCIgZmlsbD1cIiMxZjMzNTJcIiAvPlxuICAgICAgICA8cG9seWdvbiBwb2ludHM9XCI0LDI3IDI3LDE2IDUwLDI3IDI3LDM4XCIgZmlsbD1cIiMyZjRiNzVcIiAvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiMjdcIiBjeT1cIjI3XCIgcj1cIjZcIiBmaWxsPVwiI2Q0YTY0YVwiIC8+XG4gICAgICBgO1xuICAgIH1cblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwidGV4dGlsZS1yb3dcIj5cbiAgICAgICAgPHN2ZyBjbGFzcz1cInRleHRpbGUtc3dhdGNoXCIgdmlld0JveD1cIjAgMCA1NCA1NFwiPiR7c3ZnSW5uZXJ9PC9zdmc+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTIuNXB4O2NvbG9yOnZhcigtLWluay1tdXRlZCk7bGluZS1oZWlnaHQ6MS4zNTtcIj5cbiAgICAgICAgICA8c3Ryb25nPkFyY2hpdmFsIFRleHRpbGUgU3dhdGNoOjwvc3Ryb25nPjxici8+JHtxLnZpc3VhbENhcHRpb24gPz8gJyd9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUHV6emxlQ2hvaWNlKFxuICAgIG5vZGU6IEhpc3RvcmljYWxOb2RlLFxuICAgIHFJZDogc3RyaW5nLFxuICAgIGNob2ljZUlkOiBzdHJpbmcsXG4gICAgY2xpY2tlZEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnRcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcSA9IG5vZGUucXVlc3Rpb25zLmZpbmQoKGl0ZW0pID0+IGl0ZW0uaWQgPT09IHFJZCk7XG4gICAgaWYgKCFxIHx8IHRoaXMuYWN0aXZlUHV6emxlU29sdmVkLmhhcyhxSWQpKSByZXR1cm47XG5cbiAgICBpZiAoY2hvaWNlSWQgPT09IHEuY29ycmVjdENob2ljZUlkKSB7XG4gICAgICB0aGlzLmFjdGl2ZVB1enpsZVNvbHZlZC5hZGQocUlkKTtcbiAgICAgIGNvbnN0IGlzTm93Q29tcGxldGUgPSB0aGlzLmFjdGl2ZVB1enpsZVNvbHZlZC5zaXplID49IG5vZGUucXVlc3Rpb25zLmxlbmd0aDtcblxuICAgICAgaWYgKGlzTm93Q29tcGxldGUpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2hpbWUoKTtcbiAgICAgICAgdGhpcy5zdG9yZS5jb21wbGV0ZU5vZGUobm9kZS5pZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICBjb25zdCBuZXh0SWR4ID0gbm9kZS5xdWVzdGlvbnMuZmluZEluZGV4KFxuICAgICAgICAgIChpdGVtKSA9PiAhdGhpcy5hY3RpdmVQdXp6bGVTb2x2ZWQuaGFzKGl0ZW0uaWQpXG4gICAgICAgICk7XG4gICAgICAgIGlmIChuZXh0SWR4ID49IDApIHtcbiAgICAgICAgICB0aGlzLmFjdGl2ZVF1ZXN0aW9uSW5kZXggPSBuZXh0SWR4O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMucmVuZGVySW52ZXN0aWdhdGlvbkJvZHkobm9kZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVJldHJ5KCk7XG4gICAgICBjbGlja2VkQnRuLmNsYXNzTGlzdC5hZGQoJ3dyb25nJyk7XG4gICAgICBjb25zdCBmZWVkYmFjayA9IHRoaXMuaW52Qm9keS5xdWVyeVNlbGVjdG9yKCcjaW52LXRhc2stZmVlZGJhY2snKTtcbiAgICAgIGlmIChmZWVkYmFjaykge1xuICAgICAgICBmZWVkYmFjay5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImZlZWRiYWNrLWJhbm5lciB3YXJuXCI+XG4gICAgICAgICAgICBOb3QgcXVpdGVcdTIwMTRyZWNoZWNrIHRoZSBwcmltYXJ5IHNvdXJjZSBxdW90ZSBhbmQgY29udGV4dCBvbiB0aGUgbGVmdCwgdGhlbiB0cnkgYW5vdGhlciBvcHRpb24uXG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZUludmVzdGlnYXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5pbnZNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmN1cnJlbnRJbnZlc3RpZ2F0aW9uSWQgPSBudWxsO1xuICAgIGlmICh0aGlzLndpek1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIHRoaXMuc3RvcmUuc2V0TW9kYWxPcGVuKCdub25lJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvcGVuV2l6YXJkTW9kYWwod2l6YXJkSWQ6IFdpemFyZElkKTogdm9pZCB7XG4gICAgY29uc3QgZ3VpZGUgPSBXSVpBUkRfR1VJREVTW3dpemFyZElkXTtcbiAgICB0aGlzLndpekV5ZWJyb3cudGV4dENvbnRlbnQgPSBndWlkZS5leWVicm93O1xuICAgIHRoaXMud2l6VGl0bGUudGV4dENvbnRlbnQgPSBndWlkZS50aXRsZTtcbiAgICB0aGlzLndpekJvZHkuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJjb250ZXh0LXRleHRcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206MTBweDtcIj4ke2d1aWRlLmludHJvfTwvcD5cbiAgICAgICAgPHVsIGNsYXNzPVwid2l6YXJkLXN0ZXBzXCI+XG4gICAgICAgICAgJHtndWlkZS5zdGVwcy5tYXAoKHMpID0+IGA8bGk+JHtzfTwvbGk+YCkuam9pbignJyl9XG4gICAgICAgIDwvdWw+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ2b2NhYi1jYXJkXCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOjE0cHg7XCI+XG4gICAgICAgICAgPHN0cm9uZz4ke2d1aWRlLnJlYWxXb3JsZE5vdGV9PC9zdHJvbmc+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2p1c3RpZnktY29udGVudDpmbGV4LWVuZDtcIj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImJ0biBidG4tcHJpbWFyeSBidG4tY29tcGFjdFwiIGlkPVwiYnRuLXdpei1jb250aW51ZVwiPkdvdCBJdCwgQ3VyYXRvcjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLndpekJvZHlcbiAgICAgIC5xdWVyeVNlbGVjdG9yKCcjYnRuLXdpei1jb250aW51ZScpXG4gICAgICA/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmNsb3NlV2l6YXJkKCk7XG4gICAgICB9KTtcblxuICAgIHRoaXMud2l6TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlV2l6YXJkKCk6IHZvaWQge1xuICAgIHRoaXMud2l6TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMucXVldWVkV2l6YXJkKSB7XG4gICAgICBjb25zdCBuZXh0ID0gdGhpcy5xdWV1ZWRXaXphcmQ7XG4gICAgICB0aGlzLnF1ZXVlZFdpemFyZCA9IG51bGw7XG4gICAgICB0aGlzLm9wZW5XaXphcmRNb2RhbChuZXh0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuaW52TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy5zdG9yZS5zZXRNb2RhbE9wZW4oJ25vbmUnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9wZW5Gb2xpb01vZGFsKG1vZGU6ICdmb2xpbycgfCAnZ2xvc3NhcnknKTogdm9pZCB7XG4gICAgdGhpcy5zdG9yZS5zZXRNb2RhbE9wZW4obW9kZSk7XG5cbiAgICBpZiAobW9kZSA9PT0gJ2ZvbGlvJykge1xuICAgICAgY29uc3Qgc2F2ZSA9IHRoaXMuc3RvcmUuZ2V0U2F2ZSgpO1xuICAgICAgY29uc3QgYWxsRG9uZSA9IHNhdmUuY29tcGxldGVkTm9kZXMubGVuZ3RoID49IEhJU1RPUklDQUxfTk9ERVMubGVuZ3RoO1xuICAgICAgdGhpcy5mb2xpb0V5ZWJyb3cudGV4dENvbnRlbnQgPSBgUHVibGljLUhpc3RvcnkgRXhoaWJpdGlvbiBDYXRhbG9nIFx1MDBCNyAke3NhdmUuY29tcGxldGVkTm9kZXMubGVuZ3RofSBvZiAke0hJU1RPUklDQUxfTk9ERVMubGVuZ3RofSBQcmVzZXJ2ZWRgO1xuICAgICAgdGhpcy5mb2xpb1RpdGxlLnRleHRDb250ZW50ID0gXCJDdXJhdG9yJ3MgRm9saW9cIjtcblxuICAgICAgY29uc3QgY29tcGxldGlvbkJhbm5lciA9IGFsbERvbmVcbiAgICAgICAgPyBgPGRpdiBjbGFzcz1cImNvbXBsZXRpb24tYmFubmVyXCI+XG4gICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7bGV0dGVyLXNwYWNpbmc6MC4xNGVtO3RleHQtdHJhbnNmb3JtOnVwcGVyY2FzZTtjb2xvcjp2YXIoLS1icmFzcy1icmlnaHQpO2ZvbnQtd2VpZ2h0OjcwMDtcIj5FeGhpYml0aW9uIENvbXBsZXRlIFx1MDBCNyBNYXN0ZXIgQ3VyYXRvcjwvZGl2PlxuICAgICAgICAgICAgPGgzIHN0eWxlPVwibWFyZ2luOjRweCAwIDZweDtmb250LXNpemU6MjFweDtcIj5BcmNoaXZlcyBvZiBSZXNpbGllbmNlIFByZXNlcnZlZDwvaDM+XG4gICAgICAgICAgICA8cCBzdHlsZT1cIm1hcmdpbjowO2ZvbnQtc2l6ZToxNC41cHg7bGluZS1oZWlnaHQ6MS40NTtcIj5cbiAgICAgICAgICAgICAgWW91IGhhdmUgY2F0YWxvZ2VkIGFsbCBzaXggcHJpbWFyeSBzb3VyY2UgYXJjaGl2ZXNcdTIwMTRjb25uZWN0aW5nIFdlc3QgQWZyaWNhbiBoeWRyb2xvZ2ljYWwgcmljZSBzY2llbmNlLCBNaWRkbGUgUGFzc2FnZSBzb2xpZGFyaXR5LCBHdWxsYWggR2VlY2hlZSBsaXZpbmcgY3JhZnQsIHNlbGYtbGliZXJhdGVkIE1hcm9vbiBjb21tdW5pdGllcywgYW5kIGNvZGVkIGZyZWVkb20gbmV0d29ya3MuXG4gICAgICAgICAgICA8L3A+XG4gICAgICAgICAgPC9kaXY+YFxuICAgICAgICA6ICcnO1xuXG4gICAgICBjb25zdCBjYXJkc0h0bWwgPSBISVNUT1JJQ0FMX05PREVTLm1hcCgobm9kZSkgPT4ge1xuICAgICAgICBjb25zdCBwcmVzZXJ2ZWQgPSB0aGlzLnN0b3JlLmlzQ29tcGxldGVkKG5vZGUuaWQpO1xuICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc3RvcmUuaXNVbmxvY2tlZChub2RlLmlkKTtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZm9saW8tY2FyZCAke3ByZXNlcnZlZCA/ICcnIDogJ2xvY2tlZCd9XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZm9saW8tY2FyZC1oZWFkXCI+XG4gICAgICAgICAgICAgIDxpbWcgc3JjPVwiJHtub2RlLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHtub2RlLnRpdGxlfVwiIC8+XG4gICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhdGFsb2ctdGFnXCI+JHtub2RlLmNhdGFsb2dOdW1iZXJ9IFx1MDBCNyAke25vZGUueWVhcnN9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtd2VpZ2h0OjcwMDtmb250LXNpemU6MTVweDtjb2xvcjp2YXIoLS1pbmRpZ28tZGVlcCk7bGluZS1oZWlnaHQ6MS4yO1wiPiR7bm9kZS50aXRsZX08L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTMuNXB4O2xpbmUtaGVpZ2h0OjEuNDI7Y29sb3I6dmFyKC0taW5rLXByaW1hcnkpO1wiPlxuICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgIHByZXNlcnZlZFxuICAgICAgICAgICAgICAgICAgPyBub2RlLnByZXNlcnZhdGlvbk5vdGVcbiAgICAgICAgICAgICAgICAgIDogdW5sb2NrZWRcbiAgICAgICAgICAgICAgICAgICAgPyAnUmVhZHkgZm9yIHByaW1hcnktc291cmNlIGludmVzdGlnYXRpb24gb24gdGhlIENyaXNpcyBUaW1lbGluZSBNYXAuJ1xuICAgICAgICAgICAgICAgICAgICA6ICdMb2NrZWQgXHUyMDE0IGludmVzdGlnYXRlIGVhcmxpZXIgY29ubmVjdGVkIGFyY2hpdmVzIHRvIHVubG9jay4nXG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgcHJlc2VydmVkXG4gICAgICAgICAgICAgICAgPyBgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMi41cHg7Y29sb3I6dmFyKC0taW5kaWdvLW1pZCk7Ym9yZGVyLXRvcDoxcHggc29saWQgcmdiYSgxMjUsOTEsMzEsMC4yOCk7cGFkZGluZy10b3A6NnB4O1wiPlxuICAgICAgICAgICAgICAgICAgICA8c3Ryb25nPkN1cmF0b3IgU2tpbGw6PC9zdHJvbmc+ICR7bm9kZS5yZWFsV29ybGRDb25uZWN0aW9ufVxuICAgICAgICAgICAgICAgICAgPC9kaXY+YFxuICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgIH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pLmpvaW4oJycpO1xuXG4gICAgICB0aGlzLmZvbGlvQm9keS5pbm5lckhUTUwgPSBgJHtjb21wbGV0aW9uQmFubmVyfTxkaXYgY2xhc3M9XCJmb2xpby1ncmlkXCI+JHtjYXJkc0h0bWx9PC9kaXY+YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mb2xpb0V5ZWJyb3cudGV4dENvbnRlbnQgPSAnQWNjZXNzaWJsZSBLXHUyMDEzMTIgVm9jYWJ1bGFyeSBSZWZlcmVuY2UnO1xuICAgICAgdGhpcy5mb2xpb1RpdGxlLnRleHRDb250ZW50ID0gJ0V4aGliaXRpb24gR2xvc3NhcnknO1xuXG4gICAgICBjb25zdCB0ZXJtc0h0bWwgPSBPYmplY3QudmFsdWVzKFZPQ0FCX0dMT1NTQVJZKVxuICAgICAgICAubWFwKFxuICAgICAgICAgICh0ZXJtKSA9PiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImZvbGlvLWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXdlaWdodDo3MDA7Zm9udC1zaXplOjE2cHg7Y29sb3I6dmFyKC0taW5kaWdvLWRlZXApO1wiPiR7dGVybS50ZXJtfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxNHB4O2xpbmUtaGVpZ2h0OjEuNDU7XCI+JHt0ZXJtLmRlZmluaXRpb259PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEyLjVweDtjb2xvcjp2YXIoLS1pbmRpZ28tbWlkKTtib3JkZXItdG9wOjFweCBzb2xpZCByZ2JhKDEyNSw5MSwzMSwwLjI1KTtwYWRkaW5nLXRvcDo1cHg7XCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+UmVhbC1Xb3JsZCBMaW5rOjwvc3Ryb25nPiAke3Rlcm0ucmVhbFdvcmxkTGlua31cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgXG4gICAgICAgIClcbiAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICB0aGlzLmZvbGlvQm9keS5pbm5lckhUTUwgPSBgPGRpdiBjbGFzcz1cImZvbGlvLWdyaWRcIj4ke3Rlcm1zSHRtbH08L2Rpdj5gO1xuICAgIH1cblxuICAgIHRoaXMuZm9saW9Nb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VGb2xpb01vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuZm9saW9Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN0b3JlLnNldE1vZGFsT3Blbignbm9uZScpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZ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O0FBQzlCLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksUUFBUTtBQUNWLGVBQU8saUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDbEQsYUFBRyxlQUFlO0FBQUEsUUFDcEIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFFRCxRQUFJLGFBQWEsT0FBTyxLQUFLO0FBRTdCLFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQVE7QUFDVixlQUFPLE1BQU0sWUFBWTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsY0FBTSxjQUFjLEtBQUssTUFBTSxTQUFTLFVBQVU7QUFDbEQsWUFBSSxlQUFlLFlBQVksTUFBTSxTQUFTLEdBQUc7QUFDL0MsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHdCQUFZLFFBQVEsRUFBRTtBQUFBLFVBQ3hCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixhQUFLLEtBQUssTUFBTTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxLQUFLLEtBQUs7QUFBQSxNQUNqQjtBQUFBLE1BQ0EsU0FBUyxJQUFZO0FBQ25CLGNBQU0sV0FBVyxFQUFFO0FBQUEsTUFDckI7QUFBQSxNQUNBLG9CQUFvQixJQUFZO0FBQzlCLGNBQU0sYUFBYSxFQUFFO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
