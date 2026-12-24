// ============================================================
// shared.js — ProgressScape
// Shared state and functions for all standalone pages.
// Extracted from index.html. Do not edit manually — regenerate
// from source when the feature set changes.
// ============================================================

// ============================================================
// TIER DEFINITIONS
// ============================================================
// Each tier ENDS at a fixed entry, given by its permanent ID (item.order).
// Inserting new content anywhere never pushes entries into the wrong tier.
// Ironman order uses the same anchors unless a tier sets ironEndId.
// The last tier takes the rest.
const TIERS = [
  { id: 'early',  label: 'Early Game Content',  endId: 148 },   // Dragon Slayer I
  { id: 'mid',    label: 'Mid Game Content',    endId: 278 },   // TzTok-Jad
  // Ironman: the quest cape comes only 6 entries after Jad in the Ironman guide, so the
  // Ironman late tier ends at the same content instead - Armadyl Armour Set, the entry
  // right before Base 70 / Hard diaries, exactly where the normal late tier ends.
  { id: 'late',   label: 'Late Game Content',   endId: 396, ironEndId: 394 },   // Quest point cape! (Ironman: Armadyl Armour Set)
  { id: 'end',    label: 'End Game Content',    endId: null },  // ... Collection log completion
];

// Position range [from, to] of every tier within a list (normal or Ironman order).
function psTierRanges(list) {
  list = list || getActiveData();
  var iron = !!list._iron;                        // set on the Ironman list by getActiveData
  var ranges = {}, start = 1;
  TIERS.forEach(function(t) {
    var end = list.length;
    var endId = (iron && t.ironEndId !== undefined) ? t.ironEndId : t.endId;
    if (endId != null) {
      // The Ironman list can hold an entry twice (a 'start' marker and the real
      // completion) - the tier ends at the completion, i.e. the last occurrence.
      var idx = -1;
      list.forEach(function(e, i) { if (e.order === endId) idx = i; });
      if (idx === -1) {
        console.warn('[ProgressScape] Tier anchor ID ' + endId + ' (' + t.id + ') is not in the list - tier left empty.');
        end = start - 1;
      } else {
        end = idx + 1;
      }
    }
    ranges[t.id] = [start, end];
    start = Math.max(start, end + 1);
  });
  return ranges;
}

function psInTier(item, tier, ranges) {
  var r = ranges[tier.id], p = item._pos;
  return p >= r[0] && p <= r[1];
}

function getTierForItem(item, list) {
  list = list || getActiveData();
  var ranges = psTierRanges(list);
  var entry = list.find(function(e) { return e.order === item.order; }) || item;
  return TIERS.find(function(t) { return psInTier(entry, t, ranges); }) || TIERS[TIERS.length - 1];
}

function getTierForOrder(order) {
  return getTierForItem({ order: order });
}

// Quest point cape requires every quest. Rebuilt on load so new quests are
// always included without editing data.js.
function psSyncQuestCapeReqs() {
  if (typeof SPINE_DATA === 'undefined') return;
  var cape = SPINE_DATA.find(function(d) { return d.order === 396; }) ||
             SPINE_DATA.find(function(d) { return /quest point cape/i.test(d.name); });
  if (!cape) return;
  var quests = SPINE_DATA.filter(function(d) { return d.type === 'Quest' && d !== cape; });
  cape.questPrereqs = quests.map(function(d) { return d.name; }).join('; ');
  var qp = quests.reduce(function(s, d) { return s + (d.qp || 0); }, 0);
  cape.skillReqs = 'All quests completed (' + qp + ' Quest Points)';
}
psSyncQuestCapeReqs();

// Quest totals the way the game counts them: Recipe for Disaster is ONE quest, done when all ten
// parts are. The parts stay as separate entries in the list because they're done at different stages.
// Part numbers follow the wiki (100.1 to 100.10).
var PS_RFD_PARTS = ["Another Cook's Quest", 'Freeing the Mountain Dwarf', 'Freeing the Goblin generals', 'Freeing Pirate Pete', 'Freeing the Lumbridge Guide',
  'Freeing Evil Dave', 'Freeing King Awowogei', 'Freeing Sir Amik Varze', 'Freeing Skrach Uglogwee', 'Defeating the Culinaromancer'];
function psRfdPart(item) {        // 1-10, or 0 if it isn't part of Recipe for Disaster
  return item.name.indexOf('Recipe for Disaster/') === 0 ? PS_RFD_PARTS.indexOf(item.name.slice(20)) + 1 : 0;
}
function psRfdTag(item) {
  var n = psRfdPart(item);
  return n ? '<span class="ps-part" title="Recipe for Disaster counts as one quest, finished in ten parts">Part ' + n + ' of 10</span>' : '';
}
function psQuestCount(done) {
  var out = { done: 0, total: 0 }, parts = 0, got = 0;
  SPINE_DATA.forEach(function(e) {
    if (e.type !== 'Quest') return;
    if (psRfdPart(e)) { parts++; if (done.has(e.order)) got++; return; }
    out.total++; if (done.has(e.order)) out.done++;
  });
  if (parts) { out.total++; if (got === parts) out.done++; }
  return out;
}

// ============================================================
// STATE
// ============================================================
let playerStats = Object.fromEntries(['attack','hitpoints','mining','strength','agility','smithing','defence','herblore','fishing','ranged','thieving','cooking','prayer','crafting','firemaking','magic','fletching','woodcutting','runecraft','slayer','farming','construction','hunter','sailing'].map(s => [s, 1]));
let playerQP = 0;
let completedSet = new Set();
let activeFilters = new Set(['all']);
let showCompleted = true;
let randFilters = new Set(['Quest','Boss','Activity/Goal','Unlock','Miniquest','Diary','incomplete']);
let bossKC = {};
let obtainedDrops = {};
let spinHistory = [];
let currentSpinItem = null;

// Combat Oracle state
var caFilters = new Set(['Easy','Medium','Hard','Elite','Master','Grandmaster','ca-incomplete']);
var currentCombatItem = null;
var combatHistory = [];

// Collection Oracle state
var clogOracleFilters = new Set(['Bosses','Raids','Clues','Minigames','Other','clog-missing']);
var currentClogOracleItem = null;
var clogOracleHistory = [];
let userNotes = {};
let ironmanMode = false;
var currentDetailOrder = null;
// Track which accordion tiers are open (by tier id)
let openTiers = new Set();
let planMode = 'custom'; // tracks current planner modal mode

const SKILLS = [
  {name:'Attack',       icon:'https://oldschool.runescape.wiki/images/Attack_icon.png'},
  {name:'Hitpoints',    icon:'https://oldschool.runescape.wiki/images/Hitpoints_icon.png'},
  {name:'Mining',       icon:'https://oldschool.runescape.wiki/images/Mining_icon.png'},
  {name:'Strength',     icon:'https://oldschool.runescape.wiki/images/Strength_icon.png'},
  {name:'Agility',      icon:'https://oldschool.runescape.wiki/images/Agility_icon.png'},
  {name:'Smithing',     icon:'https://oldschool.runescape.wiki/images/Smithing_icon.png'},
  {name:'Defence',      icon:'https://oldschool.runescape.wiki/images/Defence_icon.png'},
  {name:'Herblore',     icon:'https://oldschool.runescape.wiki/images/Herblore_icon.png'},
  {name:'Fishing',      icon:'https://oldschool.runescape.wiki/images/Fishing_icon.png'},
  {name:'Ranged',       icon:'https://oldschool.runescape.wiki/images/Ranged_icon.png'},
  {name:'Thieving',     icon:'https://oldschool.runescape.wiki/images/Thieving_icon.png'},
  {name:'Cooking',      icon:'https://oldschool.runescape.wiki/images/Cooking_icon.png'},
  {name:'Prayer',       icon:'https://oldschool.runescape.wiki/images/Prayer_icon.png'},
  {name:'Crafting',     icon:'https://oldschool.runescape.wiki/images/Crafting_icon.png'},
  {name:'Firemaking',   icon:'https://oldschool.runescape.wiki/images/Firemaking_icon.png'},
  {name:'Magic',        icon:'https://oldschool.runescape.wiki/images/Magic_icon.png'},
  {name:'Fletching',    icon:'https://oldschool.runescape.wiki/images/Fletching_icon.png'},
  {name:'Woodcutting',  icon:'https://oldschool.runescape.wiki/images/Woodcutting_icon.png'},
  {name:'Runecraft',    icon:'https://oldschool.runescape.wiki/images/Runecraft_icon.png'},
  {name:'Slayer',       icon:'https://oldschool.runescape.wiki/images/Slayer_icon.png'},
  {name:'Farming',      icon:'https://oldschool.runescape.wiki/images/Farming_icon.png'},
  {name:'Construction', icon:'https://oldschool.runescape.wiki/images/Construction_icon.png'},
  {name:'Hunter',       icon:'https://oldschool.runescape.wiki/images/Hunter_icon.png'},
  {name:'Sailing',      icon:'https://oldschool.runescape.wiki/images/Sailing_icon.png'},
];

const TYPE_ICONS = {
  'Quest':         'https://oldschool.runescape.wiki/images/Quest_point_icon.png',
  'Boss':          'https://oldschool.runescape.wiki/images/Skull_icon.png',
  'Activity/Goal': 'https://oldschool.runescape.wiki/images/Minigame_map_icon.png',
  'Unlock':        'https://oldschool.runescape.wiki/images/Member_icon.png',
  'Miniquest':     'https://oldschool.runescape.wiki/images/Miniquest_icon.png',
  'Diary':         'https://oldschool.runescape.wiki/images/Achievement_Diaries.png',
};

// ============================================================
// INIT
// ============================================================
function recalcQPFromCompleted() {
  // Recompute playerQP by summing qp values of all completed items.
  // Fixes drift when quests were bulk-imported or RSN-synced without
  // the per-toggle QP increment running.
  let total = 0;
  completedSet.forEach(order => {
    const item = SPINE_DATA.find(d => d.order === order);
    if (item && item.qp > 0) total += item.qp;
  });
  playerQP = total;
  const qpInput = document.getElementById('qp-input');
  if (qpInput) qpInput.value = playerQP || '';
  saveToStorage();
}

function init() {
  loadFromStorage();
  recalcQPFromCompleted();
  buildSkillsGrid();
  autoDetectOpenTier();
  renderTable();
  updateProgress();
  updateCombatDisplay();
  renderFloatingHistory();
  setTimeout(updateHeaderHeight, 50);
  loadPlan();
  renderPlanner();
  loadFilterFromURL();
  fetchGEPrices(); // non-blocking — fires and forgets, page works fine if it fails
  buildBossDropLookup();
  psPrefillRsnInputs(); // restores last-looked-up RSN into any lookup box on this page
  if (!psRunPendingLookup()) psAutoSyncRSN(); // non-blocking — throttled background refresh, see PS_AUTO_SYNC_INTERVAL_MS
}

// ============================================================
// ANALYTICS
// ============================================================
// Thin wrapper over GA4's gtag. Every call is optional — if the tag is
// blocked, still loading, or the user runs an ad blocker, this no-ops
// rather than throwing and taking the calling feature down with it.
//
// PRIVACY: never pass an RSN, a player name, or anything else that
// identifies a person. Track that a lookup happened and how it turned
// out, never who it was for. The privacy page says so — keep it true.
function psTrack(eventName, params) {
  try {
    if (typeof gtag !== 'function') return;
    var p = params || {};
    p.page_area = psPage();
    gtag('event', eventName, p);
  } catch (e) { /* analytics must never break a feature */ }
}

// Which page fired the event, so funnels can be split by page.
function psPage() {
  try {
    var p = (location.pathname || '').split('/').pop() || 'index.html';
    return p.replace(/\.html$/, '') || 'index';
  } catch (e) { return 'unknown'; }
}

// ============================================================
// BOSS ↔ CLOG SYNC
// ============================================================

// One-time migration: push existing obtainedDrops into clogObtained.
// Called after clogObtained is loaded from localStorage. Idempotent.
function migrateBossDropsToClog() {
  var changed = false;
  Object.keys(obtainedDrops).forEach(function(dropKey) {
    if (!obtainedDrops[dropKey]) return;
    var dropName = dropKey.slice(dropKey.indexOf('-') + 1);
    var key = dropName.toLowerCase();
    if (!clogObtained[key]) {
      clogObtained[key] = true;
      changed = true;
    }
  });
  if (changed) saveClogObtained();
}

// The mirror of migrateBossDropsToClog(): pushes clogObtained back into
// obtainedDrops.
//
// obtainedDrops and clogObtained are two separate stores that only stay in
// step when something calls a sync function. syncClogToBossDrops() needs
// bossDropLookup, which is only built where BOSS_DATA is loaded — so before
// every page started loading boss_data.js, a plugin lookup run from My Stats
// or Progression wrote the collection log and silently skipped the boss half,
// leaving the Bosses page blank. Running this on load repairs saved data that
// already diverged that way, and costs nothing when the two are in step.
function reconcileClogToBossDrops() {
  if (typeof clogObtained === 'undefined' || !clogObtained) return;
  if (!bossDropLookup || !Object.keys(bossDropLookup).length) return;
  var changed = false;
  Object.keys(clogObtained).forEach(function(key) {
    if (!clogObtained[key]) return;
    (bossDropLookup[key] || []).forEach(function(entry) {
      var dropKey = entry.order + '-' + entry.dropName;
      if (!obtainedDrops[dropKey]) {
        obtainedDrops[dropKey] = true;
        changed = true;
      }
    });
  });
  if (changed) saveToStorage();
}

// Maps item name (lowercase) → [{order, dropName}] for all boss drops.
// Built once at init so sync lookups are O(1).
var bossDropLookup = {}; // itemName_lower → [{order, dropName}]

function buildBossDropLookup() {
  bossDropLookup = {};
  if (typeof BOSS_DATA === 'undefined') return;
  SPINE_DATA.forEach(function(spine) {
    if (spine.type !== 'Boss' && spine.entryType !== 'boss') return;
    var rich = bossFor(spine);
    if (!rich || !rich.drops) return;
    rich.drops.forEach(function(drop) {
      var key = drop.name.toLowerCase();
      if (!bossDropLookup[key]) bossDropLookup[key] = [];
      bossDropLookup[key].push({ order: spine.order, dropName: drop.name });
    });
  });
}

// Sync a boss drop state change → clog
function syncDropToClog(dropName, obtained) {
  if (typeof clogObtained === 'undefined') return;
  var key = dropName.toLowerCase();
  if (obtained) {
    clogObtained[key] = true;
  } else {
    // Only clear from clog if no other boss source still has it obtained
    var otherSources = (bossDropLookup[key] || []).some(function(entry) {
      return !!obtainedDrops[entry.order + '-' + entry.dropName];
    });
    if (!otherSources) delete clogObtained[key];
  }
  saveClogObtained();
}

// Sync a clog item state change → boss drops
function syncClogToBossDrops(itemName, obtained) {
  var key = itemName.toLowerCase();
  var entries = bossDropLookup[key] || [];
  if (!entries.length) return;
  entries.forEach(function(entry) {
    var dropKey = entry.order + '-' + entry.dropName;
    if (obtained) {
      obtainedDrops[dropKey] = true;
    } else {
      delete obtainedDrops[dropKey];
    }
  });
  if (entries.length) {
    saveToStorage();
    // Refresh boss cards if on bosses page
    var bossGrid = document.getElementById('bt-grid');
    if (bossGrid && bossGrid.children.length) {
      var affectedOrders = [...new Set(entries.map(function(e) { return e.order; }))];
      affectedOrders.forEach(function(order) { refreshBossCard(order); });
    }
  }
}

// ============================================================
// GE PRICE LAYER
// ============================================================

// Populated by fetchGEPrices(). Keyed by numeric item ID.
// { 12922: { high: 1234567, low: 1200000 }, ... }
window.GE_PRICES = null; // null = not yet fetched; {} = fetched but empty (error)

// Collect every item ID from SPINE_DATA notableDrops and BOSS_DATA drops.
// Returns a sorted array of unique positive integers.
function collectSpineItemIds() {
  var ids = new Set();
  // Legacy spine drop format: [name, rate, id]
  SPINE_DATA.forEach(function(item) {
    (item.notableDrops || []).forEach(function(drop) {
      if (drop.length > 2 && typeof drop[2] === 'number' && drop[2] > 0) {
        ids.add(drop[2]);
      }
    });
  });
  // Rich BOSS_DATA drop format: { name, rate, id, qty, gphr }
  if (typeof BOSS_DATA !== 'undefined') {
    Object.values(BOSS_DATA).forEach(function(boss) {
      (boss.drops || []).forEach(function(drop) {
        if (typeof drop.id === 'number' && drop.id > 0) {
          ids.add(drop.id);
        }
      });
    });
  }
  return Array.from(ids).sort(function(a, b) { return a - b; });
}

var GE_CACHE_KEY = 'ps_ge_prices_v3';
var GE_CACHE_TTL = 24 * 60 * 60 * 1000;

async function fetchGEPrices() {
  // Check localStorage cache first
  try {
    var cached = localStorage.getItem(GE_CACHE_KEY);
    if (cached) {
      var parsed = JSON.parse(cached);
      if (parsed && parsed.ts && (Date.now() - parsed.ts) < GE_CACHE_TTL && parsed.data) {
        window.GE_PRICES = parsed.data;
        setTimeout(refreshGEPriceSurfaces, 0);
        return;
      }
    }
  } catch(e) {}

  try {
    // Fetch ALL prices at once — simpler, cheaper for the wiki, no ID limit issues
    var resp = await fetch('https://prices.runescape.wiki/api/v1/osrs/latest', {
      headers: { 'User-Agent': 'ProgressScape/1.0 (progressscape.net; OSRS progression tracker)' }
    });
    if (!resp.ok) { window.GE_PRICES = {}; return; }
    var json = await resp.json();
    window.GE_PRICES = json.data || {};
    try {
      localStorage.setItem(GE_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: window.GE_PRICES }));
    } catch(e) {}
    refreshGEPriceSurfaces();
  } catch (e) {
    window.GE_PRICES = {};
  }
}

function refreshGEPriceSurfaces() {
  // Always re-render boss tracker if on bosses page (prices affect cards)
  var bossGrid = document.getElementById('bt-grid');
  if (bossGrid) {
    renderBossTracker();
  }
  // Detail modal: re-open same item so drop rows get prices
  var detailOverlay = document.getElementById('detail-overlay');
  if (detailOverlay && detailOverlay.classList.contains('open')) {
    var titleEl = document.getElementById('detail-title');
    if (titleEl) {
      var currentItem = SPINE_DATA.find(function(d) { return d.name === titleEl.textContent; });
      if (currentItem) openDetail(currentItem.order);
    }
  }
}

// ============================================================
// GP/HR CALCULATION
// ============================================================

// Parses a drop rate string into a decimal probability.
// Returns null if the rate cannot be meaningfully converted to a number
// (e.g. point-based rewards, raid invocation weights, untradeable-only drops).
function parseDropRate(rateStr) {
  if (!rateStr) return null;
  var s = String(rateStr).trim().toLowerCase();
  if (s === 'guaranteed' || s === 'always' || s === 'always (wave 12)' || s === '1/1') return 1;
  var skip = [
    'via unsired', 'invocation-weighted', 'rare', 'reward tier',
    'kill all four awakened bosses', 'kill all 4 awakened',
    'bought with spirit flakes', '150 pts (each role)', '375 pts (each role)',
    ' pts', 'gamble', 'wave 12', 'of unique', 'common',
    'untradeable', 'take pages', 'per run', 'milestone'
  ];
  for (var i = 0; i < skip.length; i++) {
    if (s.indexOf(skip[i]) !== -1) return null;
  }
  s = s.replace(/^~/, '').replace(/\s+(per\b.*|each.*|unique.*|eclipse.*|blood.*|blue.*)$/, '').trim();
  var match = s.match(/^1\s*\/\s*([\d,.]+)$/);
  if (match) {
    var denom = parseFloat(match[1].replace(/,/g, ''));
    return denom > 0 ? 1 / denom : null;
  }
  var matchNM = s.match(/^([\d.]+)\s*\/\s*([\d,.]+)$/);
  if (matchNM) {
    var num = parseFloat(matchNM[1]);
    var den = parseFloat(matchNM[2].replace(/,/g, ''));
    return (num > 0 && den > 0) ? num / den : null;
  }
  return null;
}

// Calculates estimated GP/hr for a boss using live GE prices.
// Returns null if prices aren't loaded, killsPerHour is unknown,
// or no gphr-flagged drops have known prices.
function calcBossGpHr(rich) {
  if (!window.GE_PRICES || !rich.killsPerHour) return null;
  var kph = rich.killsPerHour;
  var drops = rich.drops || [];
  var totalGpPerKill = 0;
  var hasAnyPrice = false;

  drops.forEach(function(drop) {
    if (!drop.gphr || !drop.id) return;
    var rate = parseDropRate(drop.rate);
    if (rate === null) return;
    var entry = window.GE_PRICES[String(drop.id)];
    if (!entry || !entry.high) return;
    var qty = (typeof drop.qty === 'number' && drop.qty > 0) ? drop.qty : 1;
    totalGpPerKill += rate * qty * entry.high;
    hasAnyPrice = true;
  });

  if (!hasAnyPrice) return null;
  return Math.round(totalGpPerKill * kph);
}

// Formats a raw GP/hr number for display.
function fmtGpHr(gp) {
  if (!gp || gp <= 0) return null;
  if (gp >= 1000000) return (gp / 1000000).toFixed(1).replace(/\.0$/, '') + 'M gp/hr';
  if (gp >= 1000)    return Math.round(gp / 1000) + 'K gp/hr';
  return gp.toLocaleString() + ' gp/hr';
}

// ============================================================
// DRY TRACKER
// ============================================================

// P(at least 1 drop in kc kills) using geometric distribution.
// Returns 0–1. E.g. 0.69 means 69% of players would have it by now.
function dropProbability(rate, kc) {
  if (!rate || rate <= 0 || kc <= 0) return 0;
  return 1 - Math.pow(1 - rate, kc);
}

// Returns dry tracker data for a single drop given current KC.
// { pct: 0-100, label: string, severity: 'lucky'|'normal'|'dry'|'very-dry' }
function getDryInfo(drop, kc) {
  if (!kc || kc <= 0) return null;
  var rate = parseDropRate(drop.rate);
  if (!rate || rate >= 1) return null; // skip guaranteed/unparseable
  var prob = dropProbability(rate, kc);
  var pct = Math.round(prob * 100);
  var severity;
  if (prob >= 0.75)      severity = 'very-dry';  // in the driest 25%
  else if (prob >= 0.50) severity = 'dry';        // below median
  else if (prob >= 0.25) severity = 'normal';     // above median, not exceptional
  else                   severity = 'lucky';       // top 25%, very lucky to not have it yet? No — invert:
  // Actually: high prob = expected to have it = if you DON'T have it = dry.
  // prob = chance of HAVING it. So high prob without the drop = very dry.
  // Severity labels from player perspective (not having the drop):
  //   prob < 0.25 → lucky (few would have it, totally fine)
  //   prob 0.25–0.50 → normal
  //   prob 0.50–0.75 → dry (more than half would have it by now)
  //   prob > 0.75 → very dry
  return { pct: pct, prob: prob, severity: severity };
}

// Returns the single driest un-obtained drop for a boss at current KC.
// Used for the card-level dry summary.
function getDriestDrop(drops, obtainedDrops, bossOrder, kc) {
  if (!kc || kc <= 0) return null;
  var worst = null;
  drops.forEach(function(drop) {
    var dropKey = bossOrder + '-' + drop.name;
    if (obtainedDrops[dropKey]) return;
    var info = getDryInfo(drop, kc);
    if (!info) return;
    if (!worst || info.prob > worst.prob) {
      worst = { drop: drop, info: info };
    }
  });
  return worst;
}

// Expected kills to obtain all drops (un-obtained ones for 'remaining').
// Returns { remaining: N, total: N, drops: [{name, expected, obtained}] }
function calcAvgKillsToCompletion(drops, obtainedDrops, bossOrder) {
  var result = { remaining: 0, total: 0, drops: [] };
  drops.forEach(function(drop) {
    var rate = parseDropRate(drop.rate);
    if (!rate || rate >= 1) return;
    var expected = Math.round(1 / rate);
    var obtained = !!obtainedDrops[bossOrder + '-' + drop.name];
    result.total += expected;
    result.drops.push({ name: drop.name, expected: expected, obtained: obtained });
    if (!obtained) result.remaining += expected;
  });
  return result;
}

// Returns a formatted price string for an item ID, or null if unavailable.
// Uses the 'high' (instant buy) price — what a player would pay.
// fmt: 'full' = "1,234,567 gp"  |  'short' = "1.2M" / "234K" / "5,432 gp"
function gePrice(itemId, fmt) {
  if (!window.GE_PRICES || !itemId) return null;
  var entry = window.GE_PRICES[String(itemId)];
  if (!entry || !entry.high) return null;
  var gp = entry.high;
  if (fmt === 'short') {
    if (gp >= 1000000) return (gp / 1000000).toFixed(gp >= 10000000 ? 0 : 1).replace(/\.0$/, '') + 'M';
    if (gp >= 1000)    return (gp / 1000).toFixed(gp >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'K';
    return gp.toLocaleString() + ' gp';
  }
  return gp.toLocaleString() + ' gp';
}


function loadFromStorage() {
  try {
    const s = localStorage.getItem('osrs_spine_stats');
    if (s) playerStats = JSON.parse(s);
    const q = localStorage.getItem('osrs_spine_qp');
    if (q) playerQP = parseInt(q) || 0;
    const c = localStorage.getItem('osrs_spine_completed');
    if (c) completedSet = new Set(JSON.parse(c));
    const n = localStorage.getItem('osrs_spine_notes');
    if (n) userNotes = JSON.parse(n);
    const k = localStorage.getItem('osrs_spine_kc');
    if (k) bossKC = JSON.parse(k);
    const od = localStorage.getItem('osrs_spine_drops');
    if (od) obtainedDrops = JSON.parse(od);
    const sh = localStorage.getItem('osrs_spine_spinhistory');
    if (sh) spinHistory = JSON.parse(sh);
    const im = localStorage.getItem('osrs_spine_ironman');
    if (im) ironmanMode = JSON.parse(im);
    const ot = localStorage.getItem('osrs_spine_opentiers');
    if (ot) openTiers = new Set(JSON.parse(ot));
  } catch(e) {}
}

function saveToStorage() {
  localStorage.setItem('osrs_spine_stats', JSON.stringify(playerStats));
  localStorage.setItem('osrs_spine_qp', playerQP);
  localStorage.setItem('osrs_spine_completed', JSON.stringify([...completedSet]));
  localStorage.setItem('osrs_spine_notes', JSON.stringify(userNotes));
  localStorage.setItem('osrs_spine_kc', JSON.stringify(bossKC));
  if (typeof psInsightsRefresh === 'function') psInsightsRefresh();   // unlocks, rarity, tier moments
  localStorage.setItem('osrs_spine_drops', JSON.stringify(obtainedDrops));
  localStorage.setItem('osrs_spine_spinhistory', JSON.stringify(spinHistory));
  localStorage.setItem('osrs_spine_ironman', JSON.stringify(ironmanMode));
  localStorage.setItem('osrs_spine_opentiers', JSON.stringify([...openTiers]));
}

function saveNote(order, text) {
  if (text.trim()) {
    userNotes[order] = text;
  } else {
    delete userNotes[order];
  }
  localStorage.setItem('osrs_spine_notes', JSON.stringify(userNotes));
  const row = document.querySelector(`tr[data-order="${order}"]:not([data-start-marker])`)
           || document.querySelector(`tr[data-order="${order}"]`);
  if (row) {
    const ind = row.querySelector('.note-indicator');
    if (text.trim()) {
      if (!ind) {
        const nameCell = row.querySelector('.td-name');
        if (nameCell) nameCell.insertAdjacentHTML('beforeend', '<span class="note-indicator" title="Has notes">📝</span>');
      }
    } else {
      if (ind) ind.remove();
    }
  }
}

// ============================================================
// IRONMAN TOGGLE
// ============================================================
function toggleIronman() {
  ironmanMode = !ironmanMode;
  psTrack('ironman_toggle', { state: ironmanMode ? 'on' : 'off' });
  const btn = document.getElementById('ironman-toggle-btn');
  if (btn) {
    btn.classList.toggle('active', ironmanMode);
    btn.title = ironmanMode ? 'Ironman Mode: ON' : 'Ironman Mode: OFF';
  }
  saveToStorage();
  autoDetectOpenTier();
  renderTable();
  updateProgress();   // the total changes: Ironman-only entries count only in Ironman mode
}

// ---------------------------------------------------------------
// ID-BASED LOOKUPS
//   Cross-file links resolve on spine id (item.order), not name, so renaming
//   a spine entry can never orphan its boss data or CA tasks again.
//   Name is kept as a fallback and as the human-readable label.
// ---------------------------------------------------------------
// Class-safe type key. A slash in a class name needs escaping in CSS and was
// emitted three different ways, so .badge-Activity\/Goal never matched in the
// main table. Sanitise once: 'Activity/Goal' -> 'ActivityGoal'.
function psTypeClass(t) { return String(t || '').replace(/[^A-Za-z]/g, ''); }

var BOSS_BY_ID = null;
function bossFor(item) {
  if (!item || typeof BOSS_DATA === 'undefined') return null;
  if (!BOSS_BY_ID) {
    BOSS_BY_ID = {};
    Object.keys(BOSS_DATA).forEach(function (n) {
      var b = BOSS_DATA[n];
      if (b && b.spineId != null) BOSS_BY_ID[b.spineId] = b;
    });
  }
  return (item.order != null && BOSS_BY_ID[item.order]) || BOSS_DATA[item.name] || null;
}

// ---------------------------------------------------------------
// IDENTITY vs POSITION
//   item.order = PERMANENT ID. Assigned once, never changes. It is the key
//                for completedSet, bossKC, obtainedDrops, userNotes.
//                Reordering the list must NEVER change it.
//   item._pos  = display position, derived from array order at runtime.
//                To move an entry in the list, move the object in data.js /
//                ironman_data.js. Nothing needs renumbering.
// ---------------------------------------------------------------
function assignPositions(arr) {
  arr.forEach((e, i) => { e._pos = i + 1; });
  return arr;
}

// Entries with ironOnly: true (e.g. Anti-dragon Shield) only exist in Ironman mode.
function psInMode(item) { return !item.ironOnly || ironmanMode; }
var _psNormalList = null;
function psNormalList() {
  if (!_psNormalList || _psNormalList._n !== SPINE_DATA.length) {
    _psNormalList = SPINE_DATA.filter(function(e) { return !e.ironOnly; });
    _psNormalList._n = SPINE_DATA.length;
  }
  return _psNormalList;
}

function getActiveData() {
  if (!ironmanMode) return assignPositions(psNormalList());
  if (typeof IRONMAN_DATA === 'undefined' || !IRONMAN_DATA || !IRONMAN_DATA.length) return assignPositions(psNormalList());
  // Build ordered list using IRONMAN_DATA
  const nameToSpine = {};
  SPINE_DATA.forEach(e => { nameToSpine[e.name] = e; });
  const seen = new Set();
  const result = [];
  const unmatched = [];
  IRONMAN_DATA.forEach((imEntry) => {
    const spine = nameToSpine[imEntry.name];
    if (!spine) { unmatched.push(imEntry.name); return; }
    const key = `${imEntry.name}-${imEntry.type}`;
    if (seen.has(key)) return;
    seen.add(key);
    // NOTE: `order` is deliberately NOT overwritten. It is the stable identity
    // used as the completion key everywhere (completedSet, notes, KC, drops).
    // `imOrder` is the display position in Ironman mode.
    result.push({
      ...spine,
      imOrder: imEntry.imOrder,
      imType: imEntry.type,
      isStartMarker: imEntry.type === 'partial'
    });
  });
  assignPositions(result);
  result._iron = true;
  if (unmatched.length && !getActiveData._warnedUnmatched) {
    getActiveData._warnedUnmatched = true;
    console.warn('[ProgressScape] ' + unmatched.length +
      ' IRONMAN_DATA name(s) have no SPINE_DATA match and were dropped:', unmatched);
  }
  return result;
}

// ============================================================
// AUTO-DETECT OPEN TIER
// ============================================================
function autoDetectOpenTier() {
  // If user has manually set openTiers, keep them unless empty
  if (openTiers.size > 0) return;

  const data = getActiveData();
  const ranges = psTierRanges(data);
  // Find first tier that isn't 100% complete
  for (const tier of TIERS) {
    const tierItems = data.filter(item => psInTier(item, tier, ranges));
    if (tierItems.length === 0) continue;
    const allDone = tierItems.every(item => completedSet.has(SPINE_DATA.find(s=>s.name===item.name)?.order || item.order));
    if (!allDone) {
      openTiers.add(tier.id);
      return;
    }
  }
  // All done — open end game
  openTiers.add('end');
}

function toggleTier(tierId) {
  if (openTiers.has(tierId)) {
    openTiers.delete(tierId);
  } else {
    openTiers.add(tierId);
  }
  saveToStorage();
  renderTable();
  setTimeout(updateTierFloat, 20);
}

// ============================================================
// SKILL REQUIREMENTS PARSING
// ============================================================
function parseSkillReqs(reqStr) {
  if (!reqStr) return [];
  const results = [];
  const parts = reqStr.split(';').map(s => s.trim());
  for (const part of parts) {
    const m = part.match(/^(.+?)\s+(\d+)(\s*\(.*?\))?$/);
    if (m) {
      // Normalise "Combat level" -> "combat", "Total level" -> "total level"
      let skillName = m[1].trim();
      if (/^combat\s+level$/i.test(skillName)) skillName = 'combat';
      else if (/^total\s+level$/i.test(skillName)) skillName = 'total level';
      results.push({
        skill: skillName,
        level: parseInt(m[2]),
        note: m[3] ? m[3].trim() : '',
        boostable: part.toLowerCase().includes('boostable') && !part.toLowerCase().includes('unboostable'),
        unboostable: part.toLowerCase().includes('unboostable'),
        isQP: skillName.toLowerCase().includes('quest point')
      });
    }
  }
  return results;
}

function getCombatLevel() {
  const s = playerStats;
  if (!s || Object.keys(s).length === 0) return 3;
  const defence = s.defence || 1;
  const hitpoints = s.hitpoints || 10;
  const prayer = s.prayer || 1;
  const attack = s.attack || 1;
  const strength = s.strength || 1;
  const ranged = s.ranged || 1;
  const magic = s.magic || 1;
  const base = 0.25 * (defence + hitpoints + Math.floor(prayer / 2));
  const melee = 0.325 * (attack + strength);
  const rangedCalc = 0.325 * Math.floor(ranged * 1.5);
  const magicCalc = 0.325 * Math.floor(magic * 1.5);
  return Math.floor(base + Math.max(melee, rangedCalc, magicCalc));
}

function getTotalLevel() {
  if (!playerStats || Object.keys(playerStats).length === 0) return 0;
  // Sum all 24 skills; any not entered yet default to 1 (same as OSRS hiscores behaviour)
  return SKILLS.reduce((sum, s) => sum + (playerStats[s.name.toLowerCase()] || 1), 0);
}

function meetsReqs(item) {
  const hasSkillStats = Object.keys(playerStats).length > 0;
  const hasQP = playerQP > 0;
  if (!hasSkillStats && !hasQP) return null;
  const reqs = parseSkillReqs(item.skillReqs);
  for (const req of reqs) {
    if (req.isQP) {
      if (!hasQP) continue;
      if (playerQP < req.level) return false;
    } else if (req.skill.toLowerCase() === 'combat') {
      if (!hasSkillStats) continue;
      if (getCombatLevel() < req.level) return false;
    } else if (req.skill.toLowerCase() === 'total level' || req.skill.toLowerCase() === 'total') {
      if (!hasSkillStats) continue;
      if (getTotalLevel() < req.level) return false;
    } else {
      if (!hasSkillStats) continue;
      const have = playerStats[req.skill.toLowerCase()] || 1;
      if (have < req.level) return false;
    }
  }
  if (item.questPrereqs) {
    const prereqs = item.questPrereqs.split(';').map(s => s.trim()).filter(Boolean);
    for (const prereq of prereqs) {
      const found = SPINE_DATA.find(d => d.name.toLowerCase() === prereq.toLowerCase());
      if (found && !completedSet.has(found.order)) return false;
    }
  }
  return true;
}

// Long prerequisite lists (e.g. Quest point cape = every quest): incomplete
// first, a done count, the first few shown and the rest behind "Show more".
function psPrereqDone(p) {
  var f = SPINE_DATA.find(function(d) { return d.name.toLowerCase() === p.toLowerCase(); });
  return !!(f && completedSet.has(f.order));
}
function psPrereqOrder(names) {
  if (names.length <= 8) return names;
  return names.filter(function(p) { return !psPrereqDone(p); }).concat(names.filter(psPrereqDone));
}
function psLongList(names, items) {
  if (items.length <= 8) return items.join('');
  var done = names.filter(psPrereqDone).length;
  return '<div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:0.35rem">' + done + ' / ' + names.length + ' complete</div>' +
    items.slice(0, 6).join('') +
    '<details><summary style="cursor:pointer;font-size:0.8rem;color:var(--gold);margin-top:0.2rem">Show ' + (items.length - 6) + ' more</summary>' +
    items.slice(6).join('') + '</details>';
}

function isAutoAchievable(item) {
  if (item.type !== 'Activity/Goal') return false;
  // Base tasks now use explicit per-skill reqs — detect by name and use meetsReqs
  if (/^Base \d+$/.test(item.name)) {
    if (Object.keys(playerStats).length === 0) return false;
    return meetsReqs(item) === true;
  }
  return false;
}

// Check if item is within ±10 of player's skill levels (for Suggest Task)
function isAchievableNear(item) {
  const reqs = parseSkillReqs(item.skillReqs);
  if (!reqs.length) return meetsReqs(item) !== false;
  const hasStats = Object.keys(playerStats).length > 0;
  if (!hasStats) return false;
  let hasAnySkillReq = false;
  for (const req of reqs) {
    if (req.isQP || req.skill.toLowerCase() === 'combat' || req.skill.toLowerCase() === 'total') continue;
    hasAnySkillReq = true;
    const have = playerStats[req.skill.toLowerCase()] || 1;
    if (have < req.level) {
      if (req.level - have > 10) return false; // more than 10 levels away
    }
  }
  // Also must not fail QP or quest prereqs
  if (item.questPrereqs) {
    const prereqs = item.questPrereqs.split(';').map(s=>s.trim()).filter(Boolean);
    for (const prereq of prereqs) {
      const found = SPINE_DATA.find(d => d.name.toLowerCase() === prereq.toLowerCase());
      if (found && !completedSet.has(found.order)) return false;
    }
  }
  return true;
}

// ============================================================
// RSN LOOKUP
// ============================================================

// ── ProgressScape Plugin ─────────────────────────────────────
// The RuneLite plugin (Plugin Hub: "ProgressScape") does NOT run a local
// server. It PUSHES a snapshot to Supabase on sync, and the site READS it
// back here. That means progress is available even when RuneLite is closed,
// and works across devices.
//
// Plugin writes:
//   players        { username, account_type, quests, diaries, ca_completed, bosses }
//   collection_log { username, log_data }
//
//   quests   : { "Cook's Assistant": "FINISHED" | "IN_PROGRESS" | "NOT_STARTED", ... }
//   diaries  : { "Ardougne": { easy: bool, medium: bool, hard: bool, elite: bool }, ... }
//   bosses   : { "Zulrah": 1234, ... }
//   ca_completed : [ "Noxious Foe", ... ]
//
// The anon key is public by design; it is embedded in the published plugin
// too. Read access only is needed here.
const PROGRESSSCAPE_SUPABASE_URL = 'https://hbfnvijfjboxhamjmlhm.supabase.co';
const PROGRESSSCAPE_SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhiZm52aWpmamJveGhhbWptbGhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0NjcwNDYsImV4cCI6MjA4OTA0MzA0Nn0.wg9Ho_rZBXqH7ulFkT4p1pAamC5bpBDTRXI75_rCPAY';
const PROGRESSSCAPE_TIMEOUT_MS = 6000; // remote call, not localhost — allow for a cold start

async function psSupabaseGet(path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROGRESSSCAPE_TIMEOUT_MS);
  try {
    const resp = await fetch(PROGRESSSCAPE_SUPABASE_URL + '/rest/v1/' + path, {
      signal: controller.signal,
      headers: {
        apikey: PROGRESSSCAPE_SUPABASE_KEY,
        Authorization: 'Bearer ' + PROGRESSSCAPE_SUPABASE_KEY,
        Accept: 'application/json'
      }
    });
    clearTimeout(timer);
    if (!resp.ok) return null;
    const rows = await resp.json();
    return Array.isArray(rows) && rows.length ? rows[0] : null;
  } catch (e) {
    clearTimeout(timer);
    return null; // offline, timeout, CORS — fall back to hiscores silently
  }
}

// RSN matching is case-insensitive and treats underscores as spaces, because
// RuneScape display names and typed input differ on both.
async function fetchPluginData(rsn) {
  // Spaces, underscores and hyphens are interchangeable in OSRS names. In ilike "_" matches any
  // one character, so this finds the stored spelling whichever the person typed.
  const name = String(rsn || '').trim().replace(/[ _-]/g, '_').replace(/%/g, '');
  if (!name) return null;
  const enc = encodeURIComponent(name);

  const found = await psSupabaseList('players?username=ilike.' + enc + '&select=*&limit=5');
  // the wildcard can also match a different name ("a1b" for "a b"), so compare properly
  const same = (found || []).filter(p => psNameKey(p.username) === psNameKey(rsn));
  const player = same.find(p => p.username.toLowerCase() === String(rsn).trim().toLowerCase()) || same[0];
  if (!player) return null;

  const clog = await psSupabaseGet('collection_log?username=eq.' + encodeURIComponent(player.username) + '&select=log_data&limit=1');

  return {
    accountType: player.account_type || 'NORMAL',
    kc: player.bosses || {},
    quests: player.quests || {},
    diaries: player.diaries || {},
    caCompleted: Array.isArray(player.ca_completed) ? player.ca_completed : [],
    clog: (clog && clog.log_data) ? clog.log_data : null,
    xp: (player.xp && typeof player.xp === 'object') ? player.xp : null,
    syncedAt: player.updated_at || player.created_at || null
  };
}

// ── Plugin / hiscores name matching ──────────────────────────────────────
// Every place that turns hiscores or plugin names into our entries goes through these, so
// a naming difference is fixed once. (Checked against every name real players have synced.)
function psNorm(s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); }

// Names RuneLite uses for quests that differ from ours
var PS_QUEST_ALIAS = {
  'Recipe for Disaster - Wartface & Bentnoze': 'Recipe for Disaster/Freeing the Goblin generals',
  'Recipe for Disaster - Mountain Dwarf':      'Recipe for Disaster/Freeing the Mountain Dwarf',
  'Recipe for Disaster - Evil Dave':           'Recipe for Disaster/Freeing Evil Dave',
  'Recipe for Disaster - Pirate Pete':         'Recipe for Disaster/Freeing Pirate Pete',
  'Recipe for Disaster - Lumbridge Guide':     'Recipe for Disaster/Freeing the Lumbridge Guide',
  'Recipe for Disaster - Skrach Uglogwee':     'Recipe for Disaster/Freeing Skrach Uglogwee',
  'Recipe for Disaster - Sir Amik Varze':      'Recipe for Disaster/Freeing Sir Amik Varze',
  'Recipe for Disaster - King Awowogei':       'Recipe for Disaster/Freeing King Awowogei',
  'Recipe for Disaster - Culinaromancer':      'Recipe for Disaster/Defeating the Culinaromancer',
  'Into the Tombs':                            'Into the Tombs  (miniquest)',
  'Mage Arena I':                              'Mage Arena'
};

// Hiscores name -> [our boss entry, 'a' | 'b' | 'sum']. 'b' is the second boss of a paired
// card (Spindel, Artio, Calvar'ion); 'sum' adds several hiscores rows into one entry.
var PS_KC_ALIAS = {
  'Venenatis': ['Venenatis and Spindel', 'a'],  'Spindel':    ['Venenatis and Spindel', 'b'],
  'Callisto':  ['Callisto and Artio', 'a'],     'Artio':      ['Callisto and Artio', 'b'],
  "Vet'ion":   ["Vet'ion and Calvar'ion", 'a'], "Calvar'ion": ["Vet'ion and Calvar'ion", 'b'],
  'Dagannoth Rex': ['Dagannoth Kings', 'sum'], 'Dagannoth Prime': ['Dagannoth Kings', 'sum'], 'Dagannoth Supreme': ['Dagannoth Kings', 'sum'],
  'Nightmare': ["The Nightmare and Phosani's Nightmare", 'sum'], "Phosani's Nightmare": ["The Nightmare and Phosani's Nightmare", 'sum'],
  'Tombs of Amascut': ['Tombs of Amascut', 'sum'], 'Tombs of Amascut: Expert Mode': ['Tombs of Amascut', 'sum'],
  'Chambers of Xeric: Challenge Mode': ['Challenge Mode Chambers of Xeric', 'a'],
  'Theatre of Blood: Hard Mode':       ['Hard Mode Theatre of Blood', 'a'],
  'Lunar Chests':    ['Moons of Peril', 'a'],
  'Barrows Chests':  ['Barrows', 'a'],
  'Mimic':           ['The Mimic', 'a'],
  'The Royal Titans': ['Royal Titans', 'a']
};
// list: { 'Zulrah': 500, ... }  ->  { <order>: kc, '<order>_b': kc }
function psKcFromNames(list) {
  if (!psKcFromNames._m) {
    var m = {}, al = {};
    SPINE_DATA.forEach(function(e) { if (e.type === 'Boss' || e.entryType === 'boss') m[psNorm(e.name)] = e.order; });
    Object.keys(PS_KC_ALIAS).forEach(function(k) { al[psNorm(k)] = PS_KC_ALIAS[k]; });
    psKcFromNames._m = m; psKcFromNames._al = al;
  }
  var out = {};
  Object.keys(list || {}).forEach(function(name) {
    var kc = +list[name];
    if (!(kc >= 1)) return;
    var n = psNorm(name), a = psKcFromNames._al[n];
    var order = psKcFromNames._m[a ? psNorm(a[0]) : n];
    if (order === undefined) return;
    var key = a && a[1] === 'b' ? order + '_b' : order;
    out[key] = a && a[1] === 'sum' ? (out[key] || 0) + kc : Math.max(out[key] || 0, kc);
  });
  return out;
}
function psKcFromActivities(activities) {
  var o = {};
  (activities || []).forEach(function(a) { if (a.score > 0) o[a.name] = a.score; });
  return psKcFromNames(o);
}

// Collection log: names the plugin captured -> our slot names (lowercase set).
// Exact name first; then, when only ONE of our slots shares the name before the brackets
// ("Crawling hand" -> "Crawling hand (item)"), that slot. Slots that share an in-game name
// (chompy hats, ancient pages, decorative armour...) need the item id newer plugins send.
var PS_CLOG_ALIAS = { 'dragon sword': 'dragon shortsword' };
function psClogMatch(names, ids) {
  var bare = function(s) { return String(s).toLowerCase().replace(/\s*\([^)]*\)\s*$/, '').trim(); };
  var exact = {}, byBase = {}, idSet = {}, got = {}, bases = {};
  CLOG_DATA.forEach(function(it) {
    var k = it.name.toLowerCase();
    exact[psNorm(k)] = k;
    (byBase[bare(k)] = byBase[bare(k)] || {})[k] = true;
  });
  (names || []).forEach(function(raw) {
    var n = String(raw).replace(/ \(Members\)$/, '').toLowerCase();   // suffix added on free-to-play worlds
    n = PS_CLOG_ALIAS[n] || n;
    if (exact[psNorm(n)]) { got[exact[psNorm(n)]] = true; return; }
    bases[bare(n)] = true;
    var c = byBase[bare(n)] ? Object.keys(byBase[bare(n)]) : [];
    if (c.length === 1) got[c[0]] = true;
  });
  (ids || []).forEach(function(i) { idSet[i] = true; });
  if (ids && ids.length) CLOG_DATA.forEach(function(it) {
    if (idSet[it.id] && bases[bare(it.name)]) got[it.name.toLowerCase()] = true;
  });
  return got;
}

// The entries a plugin snapshot says are finished, without changing anything (used by the Group page).
// Same naming and Karamja rules as psApplyPluginData.
function psPluginDone(pluginData) {
  const byName = {}, out = [];
  SPINE_DATA.forEach(e => { byName[psNorm(e.name)] = e.order; });
  const add = n => { const o = byName[psNorm(n)]; if (o !== undefined) out.push(o); };
  Object.entries(pluginData.quests || {}).forEach(([q, st]) => { if (st === 'FINISHED') add(PS_QUEST_ALIAS[q] || q); });
  Object.entries(pluginData.diaries || {}).forEach(([region, t]) => {
    if (!t || typeof t !== 'object') return;
    ['easy', 'medium', 'hard', 'elite'].forEach(tier => {
      const old = region === 'Karamja' && !t.tasks && tier !== 'elite';
      if ((old ? t.elite : t[tier]) === true) add(tier + ' ' + region + ' Diary');
    });
  });
  return out;
}

// Applies a plugin snapshot to the in-memory state. Returns a summary of what
// was matched so the status line can be specific about it.
function psApplyPluginData(pluginData, bossKC) {
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  const byName = {};
  SPINE_DATA.forEach(e => { byName[norm(e.name)] = e.order; });
  const stat = { kc: 0, quests: 0, diaries: 0, ca: 0, clog: 0 };

  // Boss kill counts — these beat the hiscores, which only cover ranked bosses
  const pkc = psKcFromNames(pluginData.kc);
  Object.keys(pkc).forEach(k => { bossKC[k] = Math.max(bossKC[k] || 0, pkc[k]); stat.kc++; });

  // Quests — the hiscores cannot see these at all
  Object.entries(pluginData.quests || {}).forEach(([questName, state]) => {
    if (state !== 'FINISHED') return;
    const order = byName[norm(PS_QUEST_ALIAS[questName] || questName)];
    if (order !== undefined && !completedSet.has(order)) { completedSet.add(order); stat.quests++; }
  });
  if (stat.quests) stat.quests = psQuestCount(new Set(psPluginDone(pluginData))).done;

  // Diaries — plugin gives region + tier; spine names them "Easy Ardougne Diary"
  // Newer plugins also send tiers.tasks = { easy: '0110…', … }: one character per task in
  // OSRS Wiki task order. Kept aside until the diary card has loaded diary_data.js (psDMergePlugin).
  const dPending = {};
  Object.entries(pluginData.diaries || {}).forEach(([region, tiers]) => {
    if (!tiers || typeof tiers !== 'object') return;
    ['easy', 'medium', 'hard', 'elite'].forEach(tier => {
      const label = tier.charAt(0).toUpperCase() + tier.slice(1) + ' ' + region + ' Diary';
      const order = byName[norm(label)];
      const bits = tiers.tasks && tiers.tasks[tier];
      if (order !== undefined && typeof bits === 'string' && /^[01]+$/.test(bits)) dPending[order] = bits;
      // Plugin versions before per-task sync read the Karamja Easy/Medium/Hard tiers from the wrong
      // place, so their answer is ignored - except that Elite done means the other three are done.
      const oldKaramja = region === 'Karamja' && !tiers.tasks && tier !== 'elite';
      const done = oldKaramja ? tiers.elite === true : tiers[tier] === true;
      if (region === 'Karamja' && tiers.tasks && !done && order !== undefined && completedSet.has(order)) {
        completedSet.delete(order);   // clears a wrong tick left by an older plugin version
      }
      if (!done) return;
      if (order !== undefined && !completedSet.has(order)) { completedSet.add(order); stat.diaries++; }
    });
  });
  if (Object.keys(dPending).length) {
    try { localStorage.setItem('osrs_spine_diarytasks_plugin', JSON.stringify(dPending)); } catch (e) {}
    if (typeof psDMergePlugin === 'function') psDMergePlugin();
  }

  // Combat achievements — caCompleted is an object keyed by task id
  if (typeof CA_DATA !== 'undefined' && typeof caCompleted !== 'undefined'
      && pluginData.caCompleted.length) {
    const done = new Set(pluginData.caCompleted.map(norm));
    CA_DATA.forEach(t => {
      if (done.has(norm(t.name)) && !caCompleted[t.id]) { caCompleted[t.id] = true; stat.ca++; }
    });
    // Was writing to a 'ps_ca_completed' key that loadCaStorage() never
    // reads — combat.html only ever reads/writes 'osrs_ca_completed', so
    // the sync appeared to work (in-memory caCompleted was correct for the
    // rest of this page view) but silently reverted on the next page load.
    // Route through the same save path the page's own UI uses instead of
    // duplicating the localStorage call.
    if (stat.ca && typeof saveCaStorage === 'function') saveCaStorage();
  }

  // Collection log — the plugin can only read the category currently OPEN in
  // game, so a snapshot holds one category at a time. Merge rather than
  // replace, so repeated syncs accumulate instead of overwriting.
  // clogObtained is an object keyed by lowercase item name.
  if (pluginData.clog && typeof CLOG_DATA !== 'undefined'
      && typeof clogObtained !== 'undefined') {
    const names = [];
    Object.entries(pluginData.clog).forEach(([cat, items]) => {
      if (cat !== 'ids' && Array.isArray(items)) names.push(...items);
    });
    const got = psClogMatch(names, pluginData.clog.ids);
    CLOG_DATA.forEach(item => {
      const key = item.name.toLowerCase();
      if (got[key] && !clogObtained[key]) {
        clogObtained[key] = true; stat.clog++;
        // clogObtained and the boss page's obtainedDrops are two separate
        // structures that only stay in sync when something calls
        // syncClogToBossDrops() — toggleClogItem() (the manual click
        // handler) does this, but this sync path didn't, which is why
        // items obtained via plugin sync showed on the Collection Log page
        // but never appeared as unlocked on the Boss page.
        if (typeof syncClogToBossDrops === 'function') syncClogToBossDrops(item.name, true);
      }
    });
    if (stat.clog && typeof saveClogObtained === 'function') saveClogObtained();
  }

  return stat;
}

// ── RSN persistence & background auto-refresh ────────────────
// Mirrors how the wiki's player lookup behaves: the last-looked-up name
// sticks around in the box across visits, and pages that show synced data
// (quest list, boss page, etc.) pick up a recent sync without the user
// having to revisit My Stats and click Lookup every time.
//
// The auto-refresh is throttled by PS_AUTO_SYNC_INTERVAL_MS rather than
// firing on every page load, so normal browsing across the site's several
// pages doesn't multiply Supabase reads — most page loads see a
// still-fresh timestamp and skip the network call entirely, using
// whatever's already in localStorage (which every page already reads on
// load regardless).
const PS_RSN_STORAGE_KEY = 'ps_last_rsn';
const PS_LAST_SYNC_KEY = 'ps_last_sync_ts';
const PS_AUTO_SYNC_INTERVAL_MS = 10 * 60 * 1000; // 10 min

function psSaveLastRsn(rsn) {
  try {
    localStorage.setItem(PS_RSN_STORAGE_KEY, rsn);
    localStorage.setItem(PS_LAST_SYNC_KEY, String(Date.now()));
  } catch (e) { /* localStorage unavailable — persistence just won't stick */ }
}

function psGetLastRsn() {
  try { return localStorage.getItem(PS_RSN_STORAGE_KEY) || ''; } catch (e) { return ''; }
}

// Prefills every RSN lookup box on the page (any input whose id starts with
// "rsn-input") with the last-looked-up name, so it survives closing and
// reopening the site instead of clearing every time.
function psPrefillRsnInputs() {
  const rsn = psGetLastRsn();
  if (!rsn) return;
  document.querySelectorAll('input[id^="rsn-input"]').forEach(el => {
    if (!el.value) el.value = rsn;
  });
}

// Silently refreshes the synced snapshot in the background when it's gone
// stale. Safe to call on every page — lookupRSN's own render calls are all
// individually guarded against whatever elements the current page doesn't
// have, so this just updates whichever of them are actually on screen.
async function psAutoSyncRSN() {
  const rsn = psGetLastRsn();
  if (!rsn) return;
  let lastSync = 0;
  try { lastSync = parseInt(localStorage.getItem(PS_LAST_SYNC_KEY) || '0', 10); } catch (e) {}
  if (Date.now() - lastSync < PS_AUTO_SYNC_INTERVAL_MS) return;
  try { await lookupRSN(null, null, null, { rsn, silent: true }); } catch (e) { /* offline / rename — retried once stale again */ }
}

async function lookupRSNFromStats() {
  await lookupRSN('rsn-input-stats', 'lookup-status-stats', 'lookup-status-stats-inner');
}

// ── Switching between players ────────────────────────────────────────────
// Everything on this device belongs to one player: the last one looked up. Looking up a
// different name asks first. Switching puts the current player's progress aside under
// 'ps_player_<name>' and loads the other player's (or starts clean), so nothing gets mixed.
var PS_PLAYER_PREFIX = 'ps_player_';
var PS_PENDING_LOOKUP = 'ps_pending_lookup';

function psStashKeys() {
  var out = [];
  for (var i = 0; i < localStorage.length; i++) {
    var k = localStorage.key(i);
    if (k && k.indexOf(PS_PLAYER_PREFIX) === 0) out.push(k);
  }
  return out;
}

// Returns 'switch' | 'rename' | 'cancel'
function psAskSwitch(from, to) {
  return new Promise(function(resolve) {
    var saved = null;
    try { saved = localStorage.getItem(PS_PLAYER_PREFIX + psNameKey(to)); } catch (e) {}
    var o = document.createElement('div');
    o.className = 'planner-modal-overlay open ps-switch';
    o.innerHTML = '<div class="planner-modal" role="dialog" aria-modal="true" aria-labelledby="ps-switch-t">' +
      '<div class="planner-modal-header"><span class="planner-modal-title" id="ps-switch-t">Switch to ' + _psEsc(to) + '?</span></div>' +
      '<div class="planner-modal-body"><p>This device is showing <strong>' + _psEsc(from) + '</strong>\'s progress.</p>' +
      '<p>Switching keeps ' + _psEsc(from) + '\'s progress saved here and ' +
      (saved ? 'brings back the progress saved for ' : 'starts fresh for ') + _psEsc(to) + '. Look up ' + _psEsc(from) + ' again to switch back.</p>' +
      '<div class="ps-switch-btns"><button class="btn" data-a="switch">Switch to ' + _psEsc(to) + '</button>' +
      '<button class="btn btn-ghost" data-a="cancel">Cancel</button></div>' +
      '<button class="ps-switch-link" data-a="rename">Same account, I changed my name</button>' +
      '<p class="ps-switch-tip">Only want a look? Use <a href="compare.html">Compare</a>.</p></div></div>';
    var prev = document.activeElement;
    function done(a) {
      document.removeEventListener('keydown', key, true);
      o.remove();
      if (prev && prev.focus) prev.focus();
      resolve(a);
    }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done('cancel'); }
      if (e.key === 'Tab') {   // keep focus inside the dialog
        var f = o.querySelectorAll('button, a'), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    o.addEventListener('click', function(e) {
      if (e.target === o) return done('cancel');
      var b = e.target.closest('[data-a]');
      if (b) done(b.dataset.a);
    });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(o);
    o.querySelector('[data-a="switch"]').focus();
  });
}

// Puts the current player's data aside, loads the other player's and reloads the page, which
// then looks them up. Returns false, with nothing changed, if the browser has no room to save.
function psSwitchPlayer(from, to) {
  var cur = {}, fromKey = PS_PLAYER_PREFIX + psNameKey(from), toKey = PS_PLAYER_PREFIX + psNameKey(to), next = null;
  PS_DATA_KEYS.forEach(function(k) { var v = localStorage.getItem(k); if (v !== null) cur[k] = v; });
  try {
    next = JSON.parse(localStorage.getItem(toKey) || 'null');
  } catch (e) { next = null; }
  try { localStorage.setItem(fromKey, JSON.stringify({ name: from, data: cur })); }
  catch (e) { return false; }
  PS_DATA_KEYS.forEach(function(k) { localStorage.removeItem(k); });
  try {
    if (next && next.data) Object.keys(next.data).forEach(function(k) {
      if (PS_DATA_KEYS.indexOf(k) >= 0) localStorage.setItem(k, next.data[k]);
    });
    localStorage.setItem(PS_RSN_STORAGE_KEY, to);
    localStorage.setItem(PS_LAST_SYNC_KEY, '0');
  } catch (e) {   // ran out of room half way: put everything back as it was
    PS_DATA_KEYS.forEach(function(k) { localStorage.removeItem(k); });
    localStorage.removeItem(fromKey);
    Object.keys(cur).forEach(function(k) { localStorage.setItem(k, cur[k]); });
    return false;
  }
  localStorage.removeItem(toKey);
  try { sessionStorage.setItem(PS_PENDING_LOOKUP, to); } catch (e) {}
  psTrack('switch_player', { restored: next ? 'yes' : 'no' });
  location.reload();
  return true;
}

// After a switch the reloaded page looks the new player up, with its normal status message.
function psRunPendingLookup() {
  var rsn = '';
  try { rsn = sessionStorage.getItem(PS_PENDING_LOOKUP) || ''; sessionStorage.removeItem(PS_PENDING_LOOKUP); } catch (e) {}
  if (!rsn) return false;
  var st = document.getElementById('rsn-input-stats') ? '-stats' : '';
  lookupRSN('rsn-input' + st, 'lookup-status' + st, 'lookup-status' + st + '-inner', { rsn: rsn }).catch(function() {});
  return true;
}

async function lookupRSN(inputId, statusDivId, statusInnerId, opts) {
  opts = opts || {};
  inputId = inputId || 'rsn-input';
  statusDivId = statusDivId || 'lookup-status';
  statusInnerId = statusInnerId || 'lookup-status-inner';
  const inputEl = document.getElementById(inputId);
  const rsn = (opts.rsn || (inputEl ? inputEl.value.trim() : '')).trim();
  if (!rsn) return;
  const statusDiv = opts.silent ? null : document.getElementById(statusDivId);
  const statusInner = opts.silent ? null : document.getElementById(statusInnerId);
  if (statusDiv) statusDiv.style.display = 'block';
  if (statusInner) {
    statusInner.className = 'status-inner';
    statusInner.textContent = '⏳ Looking up ' + rsn + '…';
  }
  try {
    // ── Step 1: Hiscores (always runs, baseline for all users) ──
    // Fetched via our own Cloudflare Worker proxy (no third-party CORS proxies).
    const HISCORES_PROXY_URL = 'https://progressscape-hiscores-proxy.whippahh.workers.dev';
    const proxyUrl = `${HISCORES_PROXY_URL}?player=${encodeURIComponent(rsn)}`;
    let data = null;
    try {
      const resp = await fetch(proxyUrl);
      if (resp.ok) {
        const parsed = await resp.json();
        if (parsed && (parsed.skills || parsed.activities)) data = parsed;
      }
    } catch { /* falls through to error below */ }
    // Not on the hiscores (new or unranked accounts): carry on if the plugin has synced them
    const pluginData = await fetchPluginData(rsn);
    if (!data && !pluginData) throw new Error('Player not found');

    // A different player from the one saved on this device: ask before touching anything
    const current = psGetLastRsn();
    if (!opts.silent && current && psNameKey(current) !== psNameKey(rsn)) {
      const answer = await psAskSwitch(current, rsn);
      if (answer === 'switch') {
        if (psSwitchPlayer(current, rsn)) return;   // the page is reloading
        if (statusInner) {
          statusInner.className = 'status-inner error';
          statusInner.textContent = '✗ Not enough browser storage to keep both players. Nothing was changed.';
        }
        return;
      }
      if (answer !== 'rename') {
        if (inputEl) inputEl.value = current;
        if (statusInner) statusInner.textContent = `Still showing ${current}`;
        return;
      }
    }
    if (!current) { try { localStorage.removeItem('ps_tiers_seen'); } catch (e) {} }   // first lookup: what's already done isn't news
    const onHiscores = !!data;
    if (!data) data = { skills: [], activities: [] };
    const skillMap = {
      'Attack':'attack','Defence':'defence','Strength':'strength','Hitpoints':'hitpoints',
      'Ranged':'ranged','Prayer':'prayer','Magic':'magic','Cooking':'cooking',
      'Woodcutting':'woodcutting','Fletching':'fletching','Fishing':'fishing',
      'Firemaking':'firemaking','Crafting':'crafting','Smithing':'smithing',
      'Mining':'mining','Herblore':'herblore','Agility':'agility','Thieving':'thieving',
      'Slayer':'slayer','Farming':'farming','Runecraft':'runecraft','Hunter':'hunter',
      'Construction':'construction','Sailing':'sailing'
    };
    const newStats = {};
    (data.skills || []).forEach(s => {
      const key = skillMap[s.name];
      if (key && s.level > 0) newStats[key] = Math.max(1, s.level);
    });
    // Off the hiscores there are no levels to read: keep what's saved for the same player
    if (onHiscores || psNameKey(rsn) !== psNameKey(psGetLastRsn())) {
      playerStats = newStats;
      psSetXPFromHiscores(data);
    }
    let kcUpdated = 0;
    const hkc = psKcFromActivities(data.activities);
    Object.keys(hkc).forEach(k => { bossKC[k] = hkc[k]; kcUpdated++; });

    // ── Step 2: ProgressScape plugin override (if available) ───
    // Runs concurrently with the render prep above; fails silently
    // if the plugin isn't installed or the user doesn't have it.
    let pluginSource = false;
    let pluginStat = null;
    if (pluginData) {
      pluginStat = psApplyPluginData(pluginData, bossKC);
      if (pluginStat.kc) kcUpdated = pluginStat.kc;
      pluginSource = true;
      if (pluginData.xp) psSetXPFromPlugin(pluginData.xp);   // exact XP for every skill
      // Ironman route follows the account type the plugin reports
      if (pluginData.accountType && pluginData.accountType !== 'NORMAL'
          && typeof ironmanMode !== 'undefined' && !ironmanMode) {
        ironmanMode = true;
        try { localStorage.setItem('osrs_spine_ironman', 'true'); } catch (e) {}
      }
    }

    // ── Step 3: Finalise & render ───────────────────────────────
    if (pluginSource) recalcQPFromCompleted();   // quest points follow the synced quests
    saveToStorage();
    syncSkillsGridFromStats();
    SPINE_DATA.forEach(item => {
      if (isAutoAchievable(item) && !completedSet.has(item.order)) completedSet.add(item.order);
    });
    SPINE_DATA.forEach(item => {
      if ((item.entryType === 'boss' || item.type === 'Boss') && bossKC[item.order] > 0) {
        if (!item.notableDrops || item.notableDrops.length === 0) {
          if (!completedSet.has(item.order)) completedSet.add(item.order);
        }
      }
    });
    autoDetectOpenTier();
    // Lookup outcome — the headline metric. `has_plugin` is the plugin
    // adoption rate; `account_type` splits normal vs ironman routes.
    // No RSN is sent, deliberately.
    psTrack('rsn_lookup', {
      has_plugin: pluginSource ? 'yes' : 'no',
      account_type: (pluginData && pluginData.accountType) ? pluginData.accountType : 'unknown',
      kc_found: kcUpdated,
      silent: (opts && opts.silent) ? 'auto_sync' : 'manual',
      clog_items: pluginStat ? pluginStat.clog : 0,
      ca_tasks: pluginStat ? pluginStat.ca : 0
    });
    renderTable();
    updateProgress();
    updateCombatDisplay();
    // Refresh whatever page-specific views are on screen too — each of
    // these no-ops safely if this page doesn't have the elements they
    // target, so it's safe to call all of them regardless of which page
    // triggered the sync (including a silent background refresh).
    renderDashboard();
    renderClogSidebar();
    renderClogMain();
    renderCaPage();
    renderBossTracker();
    renderPlanner();
    psSaveLastRsn(rsn);
    psSnapshotHiscores(rsn);     // daily history snapshot for hiscores-only players (server decides)
    psRenderSkillXP();
    if (typeof psInsightsRefresh === 'function') psInsightsRefresh();
    if (document.getElementById('ps-history')) psRenderHistory('ps-history', rsn);
    if (statusInner) {
      statusInner.className = 'status-inner success';
      if (pluginSource) {
        const bits = [];
        if (pluginStat.kc) bits.push(`${pluginStat.kc} boss KC`);
        if (pluginStat.quests) bits.push(`${pluginStat.quests} quests`);
        if (pluginStat.diaries) bits.push(`${pluginStat.diaries} diaries`);
        if (pluginStat.ca) bits.push(`${pluginStat.ca} combat tasks`);
        if (pluginStat.clog) bits.push(`${pluginStat.clog} log slots`);
        statusInner.textContent = `✓ Loaded ${rsn} — ` +
          (bits.length ? bits.join(', ') + ' synced from the ProgressScape plugin'
                       : 'plugin data found, nothing new to sync');
      } else {
        statusInner.textContent = `✓ Loaded ${rsn} from official Hiscores — ${kcUpdated} boss KC synced. ` +
          `That's all we can pull without the plugin. Install the ProgressScape RuneLite plugin and hit sync ` +
          `for full quest, diary, combat task and collection log tracking.`;
      }
    }
  } catch (e) {
    if (statusInner) {
      statusInner.className = 'status-inner error';
      statusInner.textContent = '✗ Could not load stats. Player may not exist or Hiscores may be unavailable.';
    }
    throw e;
  }
}

// ============================================================
// FILTERS & RENDERING
// ============================================================
function setFilter(f, silent) {
  if (f === 'all') {
    activeFilters = new Set(['all']);
  } else {
    activeFilters.delete('all');
    if (activeFilters.has(f)) {
      activeFilters.delete(f);
      if (activeFilters.size === 0) activeFilters.add('all');
    } else {
      activeFilters.add(f);
    }
  }
  document.querySelectorAll('.chip[data-filter]').forEach(el => {
    el.classList.toggle('active', activeFilters.has(el.dataset.filter));
  });
  renderTable();
  if (!silent) pushFilterState();
}

function renderTable() {
  const searchEl = document.getElementById('search-input');
  if (!searchEl) return;
  const search = searchEl.value.toLowerCase();
  const tbody = document.getElementById('main-tbody');
  const data = getActiveData();

  const typeFilters = ['Quest','Boss','Activity/Goal','Unlock','Miniquest','Diary'].filter(t => activeFilters.has(t));
  const hasLocked = activeFilters.has('locked');
  const hasAvailable = activeFilters.has('available');
  const isFiltered = !activeFilters.has('all') || search || !showCompleted;

  let filteredData = data.filter(item => {
    if (activeFilters.has('all')) return true;
    let pass = false;
    if (typeFilters.length > 0 && typeFilters.includes(item.type)) pass = true;
    if (hasLocked || hasAvailable) {
      const m = meetsReqs(item);
      if (hasLocked && m === false) pass = true;
      if (hasAvailable && (m === true || m === null)) pass = true;
    }
    return pass;
  });

  if (search) {
    filteredData = filteredData.filter(item =>
      item.name.toLowerCase().includes(search) ||
      item.location.toLowerCase().includes(search) ||
      item.type.toLowerCase().includes(search)
    );
  }

  if (!showCompleted) {
    filteredData = filteredData.filter(item => !completedSet.has(item.order));
  }

  document.getElementById('results-count').textContent = `${filteredData.length} items`;

  let html = '';
  const noResultsMsg = (isFiltered && (search || !activeFilters.has('all') || !showCompleted))
    ? `<tr><td colspan="10" style="text-align:center;padding:2rem;color:var(--text-muted);font-family:'IM Fell English',serif;font-style:italic">No items match the current filters.</td></tr>`
    : `<tr><td colspan="10" style="text-align:center;padding:2rem;color:var(--text-muted)">No items found.</td></tr>`;

  const tierRanges = psTierRanges(data);
  for (const tier of TIERS) {
    const tierItems = filteredData.filter(item => psInTier(item, tier, tierRanges));
    if (tierItems.length === 0) continue;
    const tierDone = tierItems.filter(item => completedSet.has(item.order)).length;
    const tierTotal = tierItems.length;
    const tierPct = Math.round((tierDone / tierTotal) * 100);
    const allComplete = tierDone === tierTotal;
    const isOpen = openTiers.has(tier.id);
    html += buildTierHeaderHtml(tier, tierDone, tierTotal, tierPct, allComplete, isOpen);
    if (isOpen) html += tierItems.map(item => buildRowHtml(item)).join('');
  }

  tbody.innerHTML = html || noResultsMsg;
  if (typeof psRareRows === 'function') psRareRows();
  updateHeaderHeight();
  updateTierFloat();
}

function buildTierHeaderHtml(tier, tierDone, tierTotal, tierPct, allComplete, isOpen) {
  return `<tr class="tier-header-row ${allComplete ? 'tier-complete' : ''}" data-tier="${tier.id}" onclick="toggleTier('${tier.id}')">
    <td colspan="10">
      <div class="tier-header-inner">
        <div class="tier-header-left">
          <span class="tier-chevron ${isOpen ? 'open' : ''}">${isOpen ? '▼' : '▶'}</span>
          <span class="tier-label">${tier.label}</span>
          ${allComplete ? '<span class="tier-done-badge">✓ Complete</span>' : ''}
        </div>
        <div class="tier-header-right">
          <div class="tier-progress-wrap">
            <div class="tier-progress-bar" style="width:${tierPct}%"></div>
          </div>
          <span class="tier-count">${tierDone}/${tierTotal}</span>
          <button class="tier-mark-all ${allComplete ? 'tier-all-done' : ''}" onclick="markTierDone('${tier.id}', event)">${allComplete ? '✓ All Done' : 'Mark All'}</button>
        </div>
      </div>
    </td>
  </tr>`;
}

function buildRowHtml(item) {
  const done = completedSet.has(item.order);
  const met = meetsReqs(item);
  const hasStats = Object.keys(playerStats).length > 0 || playerQP > 0;
  const autoAchieve = hasStats && !done && isAutoAchievable(item) && met !== false;

  let reqHtml = '';
  if (item.skillReqs) {
    const reqs = parseSkillReqs(item.skillReqs);
    reqHtml = reqs.map(r => {
      const have = r.isQP ? playerQP : r.skill.toLowerCase() === 'combat' ? getCombatLevel() : (playerStats[r.skill.toLowerCase()] || 1);
      const fail = hasStats && have < r.level;
      return `<span class="${fail ? 'req-unmet' : ''}">${r.isQP ? 'QP' : r.skill} ${r.level}${r.boostable ? ' (b)' : r.unboostable ? ' (u)' : ''}</span>`;
    }).join('<br>');
  }

  const _rowPre = item.questPrereqs ? item.questPrereqs.split(';').map(p => p.trim()).filter(Boolean) : [];
  const prereqHtml = _rowPre.length > 4
    ? (() => {
        const left = _rowPre.filter(p => !psPrereqDone(p));
        return left.slice(0, 2).map(p => `<span class="req-unmet" style="font-size:0.78rem">${p}</span>`).join('<br>') +
          `${left.length ? '<br>' : ''}<span style="font-size:0.72rem;color:var(--text-muted)">${left.length > 2 ? '+' + (left.length - 2) + ' more · ' : ''}${_rowPre.length - left.length}/${_rowPre.length} done</span>`;
      })()
    : item.questPrereqs
    ? item.questPrereqs.split(';').map(p => p.trim()).filter(Boolean)
        .map(p => {
          const found = SPINE_DATA.find(d => d.name.toLowerCase() === p.toLowerCase());
          const prereqDone = found && completedSet.has(found.order);
          return `<span class="${found && !prereqDone ? 'req-unmet' : ''}" style="font-size:0.78rem">${p}</span>`;
        }).join('<br>')
    : '';

  let tierHtml = '';
  if (item.bossTier) {
    const tierClass = item.bossTier.toLowerCase().replace(' tier','').trim();
    tierHtml = `<span class="boss-tier tier-${tierClass}">${item.bossTier}</span>`;
  }

  // Ironman type badge
  let imBadge = '';
  if (ironmanMode && item.imType && item.imType !== 'direct') {
    const imLabels = { partial: '⚡ Start here', unlock: '🔓 Unlock', unlock_teleport: '🔓 Teleport' };
    imBadge = `<span class="im-badge">${imLabels[item.imType] || item.imType}</span>`;
  }

  const hasKC = bossKC[item.order] > 0;
  let allDropsDone = false;
  let hasDrops = item.notableDrops && item.notableDrops.length > 0;
  if (hasKC && hasDrops) {
    allDropsDone = item.notableDrops.every(([dropName]) => !!obtainedDrops[`${item.order}-${dropName}`]);
  }
  const rowClass = done ? 'completed'
    : (hasKC && hasDrops && allDropsDone) ? 'row-kc-complete'
    : (hasKC && hasDrops && !allDropsDone) ? 'row-kc-progress'
    : (hasKC && !hasDrops) ? 'row-kc-complete'
    : autoAchieve ? 'row-achievable'
    : (met === false && hasStats ? 'row-locked' : '');

  const mobileDetail = [];
  if (item.location) {
    mobileDetail.push('📍 ' + item.location);
  } else if (item.skillReqs) {
    mobileDetail.push(item.skillReqs.split(';').map(s=>s.trim()).join(' · '));
  }
  const mobileDetailHtml = mobileDetail.length ? `<div class="card-detail">${mobileDetail.join('')}</div>` : '';

  const displayOrder = item._pos || item.order;

  // A 'partial' Ironman row is a START MARKER for a quest completed later.
  // It shares the quest's `order`, so it mirrors completion but is not tickable
  // in its own right — the real tick lives on the quest's own row.
  const startMarker = ironmanMode && item.isStartMarker;
  const checkCell = startMarker
    ? `<div class="check-cell check-cell-mirror" title="Ticks automatically when the quest is completed">
        <div class="check-box ${done ? 'checked' : ''}"></div>
      </div>`
    : `<div class="check-cell" onclick="event.stopPropagation(); toggleDone(${item.order})">
        <div class="check-box ${done ? 'checked' : ''}"></div>
      </div>`;

  return `<tr class="${rowClass}${startMarker ? ' row-start-marker' : ''}" data-order="${item.order}"${startMarker ? ' data-start-marker="1"' : ''} onclick="openDetail(${item.order})">
    <td>
      ${checkCell}
    </td>
    <td>${displayOrder}</td>
    <td class="td-name">${item.source ? `<a href="${item.source}" target="_blank" onclick="event.stopPropagation()">${item.name}</a>` : item.name}${psRfdTag(item)}${imBadge}${userNotes[item.order] ? '<span class="note-indicator" title="Has notes">📝</span>' : ''}${planAddBtn('spine', item.order, 'path-add-row')}${mobileDetailHtml}</td>
    <td><span class="type-badge badge-${psTypeClass(item.type)}">${TYPE_ICONS[item.type] ? `<img src="${TYPE_ICONS[item.type]}" alt="" style="width:12px;height:12px;object-fit:contain;vertical-align:middle;margin-right:3px;opacity:0.85">` : ''} ${item.type}</span>${tierHtml}</td>
    <td class="skill-req">${reqHtml}</td>
    <td class="skill-req">${prereqHtml}</td>
    <td class="qp-badge">${item.qp > 0 ? item.qp : ''}</td>
    <td class="location-cell">${item.location}</td>
    <td class="info-cell">${item.info.length > 100 ? item.info.substring(0,100)+'…' : item.info}</td>
    <td class="drops-cell">${(item.notableDrops && item.notableDrops.length) ? item.notableDrops.slice(0,3).map(d => `<span style="font-size:0.75rem;color:var(--text-muted)">${d[0]}<span style="color:var(--text-muted)"> ${d[1]}</span></span>`).join('<br>') : ''}</td>
  </tr>`;
}

function toggleDone(order) {
  const item = SPINE_DATA.find(d => d.order === order);
  psTrack('tick_entry', {
    entry_type: item ? (item.type || item.entryType || 'unknown') : 'unknown',
    action: completedSet.has(order) ? 'untick' : 'tick',
    ironman: (typeof ironmanMode !== 'undefined' && ironmanMode) ? 'yes' : 'no'
  });
  if (completedSet.has(order)) {
    completedSet.delete(order);
    if (item && item.qp > 0) {
      playerQP = Math.max(0, playerQP - item.qp);
      const qpInput = document.getElementById('qp-input');
      if (qpInput) qpInput.value = playerQP;
    }
    // For bosses, un-mark all drops
    if (item && (item.type === 'Boss' || item.entryType === 'boss')) {
      var rich = bossFor(item);
      var drops = rich && rich.drops ? rich.drops : (item.notableDrops || []).map(function(d){ return {name: d[0]}; });
      drops.forEach(function(d) {
        var key = order + '-' + d.name;
        delete obtainedDrops[key];
        syncDropToClog(d.name, false);
      });
    }
  } else {
    completedSet.add(order);
    if (item && item.qp > 0) {
      playerQP += item.qp;
      const qpInput = document.getElementById('qp-input');
      if (qpInput) qpInput.value = playerQP;
    }
    // For bosses, mark all drops as obtained
    if (item && (item.type === 'Boss' || item.entryType === 'boss')) {
      var rich2 = bossFor(item);
      var drops2 = rich2 && rich2.drops ? rich2.drops : (item.notableDrops || []).map(function(d){ return {name: d[0]}; });
      drops2.forEach(function(d) {
        var key = order + '-' + d.name;
        obtainedDrops[key] = true;
        syncDropToClog(d.name, true);
      });
    }
  }
  saveToStorage();
  renderTable();
  updateProgress();
  // Refresh boss card if on bosses page
  if (document.getElementById('bt-grid')) refreshBossCard(order);
}

function markTierDone(tierId, e) {
  e.stopPropagation();
  var tier = TIERS.find(function(t) { return t.id === tierId; });
  if (!tier) return;
  var data = getActiveData();

  // Start with all items in this tier
  var ranges = psTierRanges(data);
  var tierItems = data.filter(function(item) { return psInTier(item, tier, ranges); });

  // Apply active type filters — only mark what's currently visible
  var typeFilters = ['Quest','Boss','Activity/Goal','Unlock','Miniquest','Diary'].filter(function(t) { return activeFilters.has(t); });
  var hasLocked = activeFilters.has('locked');
  var hasAvailable = activeFilters.has('available');
  if (!activeFilters.has('all')) {
    tierItems = tierItems.filter(function(item) {
      var pass = false;
      if (typeFilters.length > 0 && typeFilters.includes(item.type)) pass = true;
      if (hasLocked || hasAvailable) {
        var m = meetsReqs(item);
        if (hasLocked && m === false) pass = true;
        if (hasAvailable && (m === true || m === null)) pass = true;
      }
      return pass;
    });
  }

  // Apply search filter
  var search = (document.getElementById('search-input') || {}).value || '';
  search = search.toLowerCase().trim();
  if (search) {
    tierItems = tierItems.filter(function(item) {
      return item.name.toLowerCase().includes(search) ||
             item.location.toLowerCase().includes(search) ||
             item.type.toLowerCase().includes(search);
    });
  }

  var allDone = tierItems.every(function(item) { return completedSet.has(item.order); });
  tierItems.forEach(function(item) {
    if (allDone) { completedSet.delete(item.order); }
    else { completedSet.add(item.order); }
  });
  recalcQPFromCompleted();
  saveToStorage();
  renderTable();
  updateProgress();
}

function updateProgress() {
  const progDone = document.getElementById('prog-done');
  if (!progDone) return;
  const inMode = SPINE_DATA.filter(psInMode);
  const done = inMode.filter(i => completedSet.has(i.order)).length;
  const total = inMode.length;
  const pct = Math.round((done / total) * 100);
  progDone.textContent = done;
  document.getElementById('prog-total').textContent = total;
  document.getElementById('prog-pct').textContent = pct + '%';
  document.getElementById('prog-fill').style.width = pct + '%';
}

function toggleShowCompleted() {
  showCompleted = !showCompleted;
  document.getElementById('toggle-completed-label').textContent = showCompleted ? 'Hide Completed' : 'Show Completed';
  renderTable();
}

function clearProgress() {
  if (!confirm('Clear all progress? This cannot be undone.')) return;
  completedSet.clear();
  playerQP = 0;
  openTiers.clear();
  autoDetectOpenTier();
  try { localStorage.removeItem('osrs_spine_badges_seen'); } catch(e) {}
  saveToStorage();
  const qpInput = document.getElementById('qp-input');
  if (qpInput) qpInput.value = 0;
  renderTable();
  updateProgress();
}

// ============================================================
// DETAIL MODAL
// ============================================================
// ── Lazy-loaded wiki data: the big files load the first time a card of that kind opens ──
var PS_LAZY = { quest: ['Quests/quest_data.js', 'QUEST_DATA'], diary: ['Diaries/diary_data.js', 'DIARY_DATA'], boss: ['Bosses/boss_wiki.js', 'BOSS_WIKI'] };
var _psLazy = {};
function psLazy(kind, cb) {
  var d = PS_LAZY[kind];
  if (typeof window[d[1]] !== 'undefined' || _psLazy[kind] === 'failed') return cb();
  if (_psLazy[kind]) { _psLazy[kind].push(cb); return; }
  _psLazy[kind] = [cb];
  var s = document.createElement('script');
  function fin() { var cbs = _psLazy[kind]; _psLazy[kind] = typeof window[d[1]] !== 'undefined' ? 'ok' : 'failed'; cbs.forEach(function(f) { f(); }); }
  s.onload = fin; s.onerror = fin; s.src = d[0];
  document.head.appendChild(s);
}
function psLazyKind(item) {
  return (item.type === 'Quest' || item.type === 'Miniquest') ? 'quest' : item.type === 'Diary' ? 'diary' :
         (item.type === 'Boss' || item.entryType === 'boss') ? 'boss' : null;
}
// ── QUEST CARD (data from the OSRS Wiki, see quest_data.js) ─────────────
function _qe(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function psWikiUrl(title) { return 'https://oldschool.runescape.wiki/w/' + encodeURIComponent(String(title).replace(/ /g, '_')).replace(/%2F/g, '/'); }
function psSkillIcon(name) {
  var s = SKILLS.find(function(x) { return x.name.toLowerCase() === String(name).toLowerCase(); });
  return s ? s.icon : '';
}
function psQuestTab(id) {
  document.querySelectorAll('#detail-body .detail-tab').forEach(function(b) { b.classList.toggle('active', b.dataset.qtab === id); });
  document.querySelectorAll('#detail-body .detail-tab-panel').forEach(function(p) { p.classList.toggle('active', p.dataset.tab === id); });
}
function psQuestTagsHtml(q) {
  var t = [];
  if (q.difficulty) t.push(q.difficulty);
  if (q.length) t.push(q.length);
  if (q.members === false) t.push('Free to play');
  return t.map(function(x) { return ' <span class="detail-tag">' + _qe(x) + '</span>'; }).join('');
}
function psQuestLinksHtml(item) {
  var q = (typeof QUEST_DATA !== 'undefined' && (item.type === 'Quest' || item.type === 'Miniquest')) ? QUEST_DATA[item.name] : null;
  if (!q) return '';
  return '<a href="' + psWikiUrl(q.wiki || item.name) + '" target="_blank" rel="noopener" style="text-decoration:none"><button class="detail-action-btn detail-action-ghost">Wiki guide ↗</button></a>' +
    (q.quickGuide ? '<a href="' + psWikiUrl((q.wiki || item.name) + '/Quick guide') + '" target="_blank" rel="noopener" style="text-decoration:none"><button class="detail-action-btn detail-action-ghost">Quick guide ↗</button></a>' : '');
}
// Item tick boxes: saved per quest in localStorage ('osrs_spine_questitems'), keyed by quest order
// then item text, so they survive reloads and are wiped by "Clear all data" (key is in PS_DATA_KEYS).
var _qTicks = null;
function psQTicks() {
  if (_qTicks) return _qTicks;
  try { _qTicks = JSON.parse(localStorage.getItem('osrs_spine_questitems') || '{}') || {}; } catch (e) { _qTicks = {}; }
  return _qTicks;
}
// List entries are either a string or {t: text, sub: [nested lines]} (wiki nested bullets).
function psQTxt(x) { return typeof x === 'string' ? x : x.t; }
function psQSubs(x) {
  return (typeof x === 'object' && x.sub && x.sub.length) ? '<div class="qsubs">' + x.sub.map(function(z) { return '<div class="qsub">' + _qe(z) + '</div>'; }).join('') + '</div>' : '';
}
function psQTickCount(item, q) {
  var a = psQTicks()[item.order] || [];
  return (q.items || []).filter(function(t) { return a.indexOf(psQTxt(t)) >= 0; }).length;
}
function psQTickToggle(order, idx) {
  var item = SPINE_DATA.find(function(d) { return d.order === order; });
  var q = item && QUEST_DATA[item.name];
  if (!q || !q.items[idx]) return;
  var t = psQTicks(), txt = psQTxt(q.items[idx]), a = t[order] || [], i = a.indexOf(txt);
  if (i >= 0) a.splice(i, 1); else a.push(txt);
  if (a.length) t[order] = a; else delete t[order];
  try { localStorage.setItem('osrs_spine_questitems', JSON.stringify(t)); } catch (e) {}
  var rows = document.querySelectorAll('#qitems .qtick');
  if (rows[idx]) rows[idx].classList.toggle('on', i < 0);
  var c = document.getElementById('qitems-count');
  if (c) c.textContent = psQTickCount(item, q) + ' of ' + q.items.length + ' ticked';
}
// Long lists: show the first few rows, tuck the rest behind a toggle that sits at the END of the list
// (so it reads "Show N more" while collapsed and "Show less" at the bottom once open).
// Only hides rows when that removes 2 or more.
function psQMore(rows, noun) {
  var LIMIT = 5;
  if (rows.length <= LIMIT + 1) return rows.join('');
  var rest = rows.length - LIMIT;
  return rows.slice(0, LIMIT).join('') + '<div class="qhid">' + rows.slice(LIMIT).join('') + '</div>' +
    '<button type="button" class="qmore-btn" data-n="' + rest + '" data-noun="' + noun + '" onclick="psQToggleMore(this)">▾ Show ' + rest + ' more ' + noun + '</button>';
}
function psQToggleMore(btn) {
  var hid = btn.previousElementSibling;
  var open = hid.classList.toggle('open');
  btn.textContent = open ? '▴ Show less' : '▾ Show ' + btn.dataset.n + ' more ' + btn.dataset.noun;
}
function psQuestItemsHtml(item, q) {
  var a = psQTicks()[item.order] || [];
  var rows = q.items.map(function(x, i) {
    return '<div class="qtick' + (a.indexOf(psQTxt(x)) >= 0 ? ' on' : '') + '" onclick="psQTickToggle(' + item.order + ',' + i + ')"><span class="qbx"></span><span>' + _qe(psQTxt(x)) + psQSubs(x) + '</span></div>';
  });
  return '<div class="qitems-count" id="qitems-count">' + psQTickCount(item, q) + ' of ' + q.items.length + ' ticked</div>' +
    '<div class="qlist" id="qitems">' + psQMore(rows, 'items') + '</div>';
}
function psReqRowHtml(label, have, need, boostable) {
  var ok = have >= need;
  return '<div class="qreq ' + (ok ? 'ok' : 'no') + '"><span class="qreq-mark">' + (ok ? '✓' : '✗') + '</span>' +
    '<span class="qreq-name">' + _qe(label) + ' ' + need + (boostable === false ? ' <small>(unboostable)</small>' : boostable ? ' <small>(boostable)</small>' : '') + '</span>' +
    '<span class="qreq-have">you: ' + have + '</span></div>';
}
function psPreqRowHtml(name, found) {
  var done = !!(found && completedSet.has(found.order));
  return '<div class="qreq ' + (done ? 'ok' : 'todo') + (found ? ' qprereq' : '') + '"' +
    (found ? ' onclick="closeDetailBtn(); setTimeout(function(){openDetail(' + found.order + ')},50)"' : '') + '>' +
    '<span class="qreq-mark">' + (done ? '✓' : '○') + '</span><span class="qreq-name">' + _qe(name) + '</span></div>';
}
function psQuestCardHtml(item, q) {
  function row(l, v) { return '<div class="detail-row"><div class="detail-row-label">' + l + '</div><div class="detail-row-val">' + v + '</div></div>'; }
  function list(a, cls, noun) {
    var rows = a.map(function(x) { return '<div>' + _qe(psQTxt(x)) + psQSubs(x) + '</div>'; });
    return '<div class="qlist ' + (cls || '') + '">' + (noun ? psQMore(rows, noun) : rows.join('')) + '</div>';
  }
  var ov = '', ifx = '', rw = '';

  // Overview
  if (item.location) ov += row('Location', _qe(item.location));
  if (q.start) ov += row('Start', _qe(q.start));
  var chips = [];
  function chip(label, have, need, flag) { chips.push(psReqRowHtml(label, have, need, flag)); }
  (q.skills || []).forEach(function(s) { chip(s.skill, playerStats[s.skill.toLowerCase()] || 1, s.level, s.boostable); });
  if (q.qpReq) chip('Quest Points', playerQP, q.qpReq, null);
  if (q.combatReq) chip('Combat Level', getCombatLevel(), q.combatReq, null);
  if (chips.length) ov += row('Skill Reqs', chips.join(''));
  var pre = (q.prereq || []).map(function(p) {
    return psPreqRowHtml(p, SPINE_DATA.find(function(d) { return d.name.toLowerCase() === p.toLowerCase(); }));
  });
  (q.prereqStarted || []).forEach(function(p) { pre.push('<div class="qreq todo"><span class="qreq-mark">○</span><span class="qreq-name">' + _qe(p) + ' <small>(started)</small></span></div>'); });
  if (pre.length) ov += row('Quest Prereqs', pre.join(''));
  if (q.otherReq && q.otherReq.length) ov += row('Also needs', list(q.otherReq, 'qplain'));
  if (item.info) ov += row('Notes', '<span style="font-family:\'IM Fell English\',serif;font-style:italic">' + item.info + '</span>');
  ov += row('My Notes', '<textarea id="user-note-ta" class="user-note-ta" placeholder="Add your own notes…" onblur="saveNote(' + item.order + ', this.value)" onclick="event.stopPropagation()">' + (userNotes[item.order] || '') + '</textarea>');

  // Items & fights
  if (q.items && q.items.length) ifx += row('Items needed', psQuestItemsHtml(item, q));
  if (q.kills && q.kills.length) ifx += row('Enemies to defeat', list(q.kills, 'qkills', 'enemies'));
  if (q.ironman) ifx += row('Ironman', '<div class="qnote">' + _qe(q.ironman) + '</div>');
  if (q.recommended && q.recommended.length) ifx += row('Recommended', list(q.recommended, 'qplain', 'suggestions'));

  // Rewards
  var qp = q.qp != null ? q.qp : item.qp;
  if (qp) rw += row('Quest points', '<span class="qp-badge">' + qp + ' QP</span>');
  if (q.xp && q.xp.length) rw += row('Experience', '<div class="qxlist">' + q.xp.map(function(x) {
    var ic = psSkillIcon(x.skill);
    return (ic ? '<img src="' + ic + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '<span></span>') + '<span>' + _qe(x.skill) + '</span><span class="qx-n">' + x.xp.toLocaleString('en-US') + '</span>';
  }).join('') + '</div>');
  if (q.rewards && q.rewards.length) rw += row('Also unlocks', list(q.rewards, 'qplain', 'unlocks'));

  var empty = '<div class="qempty">Nothing listed on the wiki for this quest.</div>';
  var tabs = [['ov', 'Overview', ov], ['if', 'Items & fights', ifx || empty], ['rw', 'Rewards', rw || empty]];
  return '<div class="detail-tabs">' + tabs.map(function(t, i) {
    return '<button class="detail-tab' + (i === 0 ? ' active' : '') + '" data-qtab="' + t[0] + '" onclick="psQuestTab(\'' + t[0] + '\')">' + t[1] + '</button>';
  }).join('') + '</div>' + tabs.map(function(t, i) {
    return '<div class="detail-tab-panel' + (i === 0 ? ' active' : '') + '" data-tab="' + t[0] + '">' + t[2] + '</div>';
  }).join('');
}

// ── DIARY CARD (data from the OSRS Wiki, see diary_data.js) ─────────────
// Task ticks: saved per diary in localStorage ('osrs_spine_diarytasks'), keyed by the
// diary's permanent ID (item.order) then the task text, so a reordered wiki list keeps ticks.
// A diary marked complete shows every task ticked. The plugin fills these in: its task
// list (in OSRS Wiki order) waits in 'osrs_spine_diarytasks_plugin' until diary_data.js is
// loaded, then replaces the ticks for each diary it covers - the game is the source of truth.
var _dTicks = null;
function psDTicks() {
  if (!_dTicks) {
    try { _dTicks = JSON.parse(localStorage.getItem('osrs_spine_diarytasks') || '{}') || {}; } catch (e) { _dTicks = {}; }
  }
  psDMergePlugin();
  return _dTicks;
}
function psDMergePlugin() {
  if (typeof DIARY_DATA === 'undefined' || typeof SPINE_DATA === 'undefined') return;
  var p = null;
  try { p = JSON.parse(localStorage.getItem('osrs_spine_diarytasks_plugin') || 'null'); } catch (e) {}
  if (!p) return;
  if (!_dTicks) {
    try { _dTicks = JSON.parse(localStorage.getItem('osrs_spine_diarytasks') || '{}') || {}; } catch (e) { _dTicks = {}; }
  }
  Object.keys(p).forEach(function(order) {
    var item = SPINE_DATA.find(function(x) { return String(x.order) === order; });
    var d = item && DIARY_DATA[item.name];
    // skip if the wiki's task list has changed length since the plugin's list was made
    if (!d || p[order].length !== d.tasks.length) return;
    var done = d.tasks.filter(function(t, i) { return p[order].charAt(i) === '1'; }).map(function(t) { return t.t; });
    if (done.length) _dTicks[order] = done; else delete _dTicks[order];
  });
  try {
    localStorage.setItem('osrs_spine_diarytasks', JSON.stringify(_dTicks));
    localStorage.removeItem('osrs_spine_diarytasks_plugin');
  } catch (e) {}
}
function psDDone(item, d) {
  if (completedSet.has(item.order)) return d.tasks.length;
  var a = psDTicks()[item.order] || [];
  return d.tasks.filter(function(t) { return a.indexOf(t.t) >= 0; }).length;
}
function psDTickToggle(order, idx) {
  var item = SPINE_DATA.find(function(x) { return x.order === order; });
  var d = item && DIARY_DATA[item.name];
  if (!d || completedSet.has(order)) return;
  var t = psDTicks(), a = t[order] || [], txt = d.tasks[idx].t, i = a.indexOf(txt);
  if (i >= 0) a.splice(i, 1); else a.push(txt);
  if (a.length) t[order] = a; else delete t[order];
  try { localStorage.setItem('osrs_spine_diarytasks', JSON.stringify(t)); } catch (e) {}
  var row = document.querySelector('#dtasks .dtask[data-i="' + idx + '"]');
  if (row) row.classList.toggle('on', i < 0);
  psDProgress(item, d);
}
function psDProgress(item, d) {
  var n = psDDone(item, d), tot = d.tasks.length, el = document.getElementById('dprog');
  if (!el) return;
  el.innerHTML = '<div class="dprog-txt">' + n + ' of ' + tot + ' tasks done' +
    (n === tot && !completedSet.has(item.order) ? ' <span class="dprog-ready">· all done, mark the diary complete below</span>' : '') +
    '</div><div class="dprog-bar"><div style="width:' + Math.round(n / tot * 100) + '%"></div></div>';
  var tab = document.querySelector('#detail-body .detail-tab[data-qtab="dt"]');
  if (tab) tab.textContent = 'Tasks (' + n + '/' + tot + ')';
}
function psDiaryReqLine(t) {
  var bits = [];
  (t.skills || []).forEach(function(s) {
    var have = playerStats[s.skill.toLowerCase()] || 1;
    bits.push('<span class="' + (have >= s.level ? 'dr-ok' : 'dr-no') + '">' + _qe(s.skill) + ' ' + s.level +
      (s.boostable === false ? ' <small>(unboostable)</small>' : '') + '</span>');
  });
  (t.quests || []).forEach(function(q) {
    var f = SPINE_DATA.find(function(x) { return x.name.toLowerCase() === q.toLowerCase(); });
    var ok = f && completedSet.has(f.order);
    bits.push('<span class="' + (ok ? 'dr-ok' : 'dr-no') + '">' + _qe(q) + '</span>');
  });
  (t.started || []).forEach(function(q) { bits.push('<span>Started ' + _qe(q) + '</span>'); });
  // anything else the wiki lists (items, other conditions) that is not a skill or quest line
  (t.req || []).forEach(function(r) {
    var txt = psQTxt(r);
    if (/^(completion of|started)\b/i.test(txt)) return;
    if ((t.skills || []).length && /^[A-Z][a-z]+ \d+( and [A-Z][a-z]+ \d+)*[,.]?$/.test(txt.replace(/, /g, ' and '))) return;
    bits.push('<span class="dr-item">' + _qe(txt) + '</span>');
  });
  return bits.length ? '<div class="dtask-req">' + bits.join('<span class="dr-sep"> · </span>') + '</div>' : '';
}
function psDiaryCardHtml(item, d) {
  function row(l, v) { return '<div class="detail-row"><div class="detail-row-label">' + l + '</div><div class="detail-row-val">' + v + '</div></div>'; }
  var locked = completedSet.has(item.order), ticked = psDTicks()[item.order] || [];
  var tasks = '<div id="dprog"></div>' + (locked ? '<div class="dprog-locked">Marked complete - every task counts as done.</div>' : '') +
    '<div class="qlist" id="dtasks">' + d.tasks.map(function(t, i) {
      var on = locked || ticked.indexOf(t.t) >= 0;
      return '<div class="qtick dtask' + (on ? ' on' : '') + (locked ? ' locked' : '') + '" data-i="' + i + '" onclick="psDTickToggle(' + item.order + ',' + i + ')">' +
        '<span class="qbx"></span><span class="dtask-body"><span class="dtask-t">' + _qe(t.t) + '</span>' + psDiaryReqLine(t) +
        (t.note ? '<span class="dtask-note">' + _qe(t.note) + '</span>' : '') + '</span></div>';
    }).join('') + '</div>';

  var rq = '';
  var sk = (d.skills || []).map(function(s) { return psReqRowHtml(s.skill, playerStats[s.skill.toLowerCase()] || 1, s.level, s.boostable === false ? false : null); });
  if (sk.length) rq += row('Skill Reqs', sk.join(''));
  var qs = (d.quests || []).map(function(q) { return psPreqRowHtml(q, SPINE_DATA.find(function(x) { return x.name.toLowerCase() === q.toLowerCase(); })); });
  (d.started || []).forEach(function(q) { qs.push('<div class="qreq todo"><span class="qreq-mark">○</span><span class="qreq-name">' + _qe(q) + ' <small>(started)</small></span></div>'); });
  if (qs.length) rq += row('Quest Prereqs', qs.join(''));
  if (!rq) rq = '<div class="qempty">No skill or quest requirements.</div>';

  var rw = '<div class="qlist">' + (d.rewards || []).map(function(x) { return '<div>' + _qe(psQTxt(x)) + psQSubs(x) + '</div>'; }).join('') + '</div>';
  var tabs = [['dt', 'Tasks (' + psDDone(item, d) + '/' + d.tasks.length + ')', tasks], ['dr', 'Requirements', rq], ['dw', 'Rewards', rw]];
  return '<div class="detail-tabs">' + tabs.map(function(t, i) {
    return '<button class="detail-tab' + (i === 0 ? ' active' : '') + '" data-qtab="' + t[0] + '" onclick="psQuestTab(\'' + t[0] + '\')">' + t[1] + '</button>';
  }).join('') + '</div>' + tabs.map(function(t, i) {
    return '<div class="detail-tab-panel' + (i === 0 ? ' active' : '') + '" data-tab="' + t[0] + '">' + t[2] + '</div>';
  }).join('');
}

// ── BOSS CARD (wiki data: boss_wiki.js, your data: boss_data.js) ───────
// Collection-log ticks use the same keys as the site's drop ticks (order-itemName),
// combat-task ticks are keyed by the game's own task id.
var PS_WIMG = 'https://oldschool.runescape.wiki/images/';
var PS_ICON = {
  combat: 'Combat_icon.png', hitpoints: 'Hitpoints_icon.png', slayer: 'Slayer_icon.png', kph: 'Attack_icon.png',
  stab: 'White_dagger.png', slash: 'White_scimitar.png', crush: 'White_warhammer.png',
  magic: 'Magic_defence_icon.png', ranged: 'Ranged_defence_icon.png',
  Magic: 'Magic_icon.png', Ranged: 'Ranged_icon.png', Melee: 'Attack_icon.png', Typeless: 'Hitpoints_icon.png',
  Slash: 'White_scimitar.png', Stab: 'White_dagger.png', Crush: 'White_warhammer.png', Dragonfire: 'Fire_rune.png',
  Fire: 'Fire_rune.png', Water: 'Water_rune.png', Earth: 'Earth_rune.png', Air: 'Air_rune.png',
  players: 'Multicombat.png', pet: 'Pet_shop_icon.png'
};
function psIco(k, cls) { return PS_ICON[k] ? '<img class="' + (cls || 'bico') + '" src="' + PS_WIMG + PS_ICON[k] + '" alt="" onerror="this.style.display=\'none\'">' : ''; }
function psBTicks() { return obtainedDrops; }
function psBCaDone(gid) { var t = getCaByGameId(gid); return !!(t && caCompleted[t.id]); }
function psBossRerender(tab) {
  var item = SPINE_DATA.find(function(x) { return x.order === currentDetailOrder; });
  if (!item || typeof BOSS_WIKI === 'undefined' || !BOSS_WIKI[item.name]) return;
  var body = document.getElementById('detail-body'), p = body.querySelector('.detail-tab-panel.active');
  var st = p ? p.scrollTop : 0, same = body.querySelector('.detail-tab.active') && body.querySelector('.detail-tab.active').dataset.qtab === tab;
  body.innerHTML = psBossCardHtml(item, BOSS_WIKI[item.name], bossFor(item) || {}, bossKC[item.order] || 0, tab);
  if (same) { var q = body.querySelector('.detail-tab-panel.active'); if (q) q.scrollTop = st; }
}
function psSetKC(order, v) { updateKC(order, v); psBossRerender('bo'); }
function psSetKCB(order, v) {
  bossKC[order + '_b'] = Math.max(0, parseInt(v) || 0);
  saveToStorage();
  psBossRerender('bo');
}
function psBPart(btn, i) {
  var card = btn.closest('.detail-tab-panel') || document;
  card.querySelectorAll('.bpsw-b').forEach(function(b, j) { b.classList.toggle('on', j === i); });
  card.querySelectorAll('.bpart').forEach(function(p) { p.hidden = +p.dataset.p !== i; });
}
// Items whose wiki picture isn't simply <name>.png (stack sizes, colours, capital letters)
var PS_ITEM_ICON = {
  "Abyssal pearls": "Abyssal_pearls_5", "Acorn": "Acorn_5", "Adamant arrow": "Adamant_arrow_5",
  "Adamant arrow(p++)": "Adamant_arrow(p++)_5", "Adamant bolts(unf)": "Adamant_bolts(unf)_5", "Alchemical Hydra": "Ikkle_Hydra_(serpentine)_chathead",
  "Alchemist labcoat": "Alchemist_labcoat_(apron_off)", "Alchemist pants": "Alchemist_pants_(apron_off)", "Alchemist's amulet": "Alchemist's_amulet_(uncharged)",
  "Ancient essence": "Ancient_essence_500", "Atlatl dart": "Atlatl_dart_5", "Attas seed": "Attas_seed_5",
  "Avantoe seed": "Avantoe_seed_5", "Baby mole": "Baby_Mole", "Blood moon chestplate": "Blood_Moon_chestplate",
  "Blood moon helm": "Blood_Moon_helm", "Blood moon tassets": "Blood_Moon_tassets", "Blue moon chestplate": "Blue_Moon_chestplate",
  "Blue moon helm": "Blue_Moon_helm", "Blue moon spear": "Blue_Moon_spear", "Blue moon tassets": "Blue_Moon_tassets",
  "Bolt rack": "Bolt_rack_5", "Bones to Peaches": "Bones_to_peaches", "Breach of the scarab": "Breach_of_the_Scarab",
  "Brimstone key": "Brimstone_key_1", "Bronze arrow": "Bronze_arrow_5", "Cabbage seed": "Cabbage_seed_5",
  "Cactus seed": "Cactus_seed_5", "Cadantine seed": "Cadantine_seed_5", "Calquat tree seed": "Calquat_tree_seed_5",
  "Celastrus seed": "Celastrus_seed_5", "Claws of callisto": "Claws_of_Callisto", "Coins": "Coins_10000",
  "Cow slippers": "Cow_slippers_(1)", "Crystal shard": "Crystal_shard_5", "Deadman's cape": "Deadman's_cape_(cosmetic)",
  "Deadman's chest": "Deadman's_chest_(cosmetic)", "Deadman's legs": "Deadman's_legs_(cosmetic)", "Diamond bolt tips": "Diamond_bolt_tips_5",
  "Diamond bolts (e)": "Diamond_bolts_(e)_5", "Dragon arrow": "Dragon_arrow_5", "Dragon bolts (unf)": "Dragon_bolts_(unf)_5",
  "Dragon javelin tips": "Dragon_javelin_tips_5", "Dragonfruit tree seed": "Dragonfruit_tree_seed_5", "Dragonstone bolt tips": "Dragonstone_bolt_tips_5",
  "Dragonstone bolts (e)": "Dragonstone_bolts_(e)_5", "Dwarf weed seed": "Dwarf_weed_seed_5", "Eclipse moon chestplate": "Eclipse_Moon_chestplate",
  "Eclipse moon helm": "Eclipse_Moon_helm", "Eclipse moon tassets": "Eclipse_Moon_tassets", "Emerald bolt tips": "Emerald_bolt_tips_5",
  "Eye of ayak": "Eye_of_Ayak", "Eye of the corruptor": "Eye_of_the_Corruptor", "Eye of the duke": "Eye_of_the_Duke",
  "Fangs of venenatis": "Fangs_of_Venenatis", "Golden Armadyl special attack": "Golden_Armadyl_special_attack_(item)", "Golden Bandos special attack": "Golden_Bandos_special_attack_(item)",
  "Golden Saradomin special attack": "Golden_Saradomin_special_attack_(item)", "Golden Zamorak special attack": "Golden_Zamorak_special_attack_(item)", "Hallowed mark": "Hallowed_mark_25",
  "Hespori seed": "Hespori_seed_5", "Huasca seed": "Huasca_seed_5", "Iasor seed": "Iasor_seed_5",
  "Ikkle Hydra": "Ikkle_Hydra_(serpentine)", "Irit seed": "Irit_seed_5", "Iron arrow": "Iron_arrow_5",
  "Jal-nib-rek": "Jal-Nib-Rek", "Jar of chemicals": "Jar_of_Chemicals", "Jar of darkness": "Jar_of_Darkness",
  "Jar of decay": "Jar_of_Decay", "Jar of dirt": "Jar_of_Dirt", "Jar of dreams": "Jar_of_Dreams",
  "Jar of eyes": "Jar_of_Eyes", "Jar of feathers": "Jar_of_Feathers", "Jar of miasma": "Jar_of_Miasma",
  "Jar of sand": "Jar_of_Sand", "Jar of smoke": "Jar_of_Smoke", "Jar of souls": "Jar_of_Souls",
  "Jar of spirits": "Jar_of_Spirits", "Jar of stone": "Jar_of_Stone", "Jar of swamp": "Jar_of_Swamp",
  "Jar of venom": "Jar_of_Venom", "Javelin shaft": "Javelin_shaft_5", "Jewel of amascut": "Jewel_of_Amascut",
  "Jewel of the sun": "Jewel_of_the_Sun", "Kalphite princess": "Kalphite_Princess", "Kronos seed": "Kronos_seed_5",
  "Kwuarm seed": "Kwuarm_seed_5", "Lantadyme seed": "Lantadyme_seed_5", "Lil' zik": "Lil'_Zik",
  "Limpwurt seed": "Limpwurt_seed_5", "Little nightmare": "Little_Nightmare", "Magic seed": "Magic_seed_5",
  "Mahogany seed": "Mahogany_seed_5", "Maple seed": "Maple_seed_5", "Medallion fragment": "Medallion_fragment_(1)",
  "Mithril arrow": "Mithril_arrow_5", "Mithril bolts": "Mithril_bolts_5", "Mokhaiotl waystone": "Mokhaiotl_waystone_5",
  "Muphin": "Muphin_(ranged)", "Mystic Vigour prayer scroll": "Mystic_vigour_prayer_scroll", "Oathplate shards": "Oathplate_shards_10",
  "Onion seed": "Onion_seed_5", "Onyx bolt tips": "Onyx_bolt_tips_5", "Onyx bolts": "Onyx_bolts_5",
  "Onyx bolts (e)": "Onyx_bolts_(e)_5", "Palm tree seed": "Palm_tree_seed_5", "Papaya tree seed": "Papaya_tree_seed_5",
  "Pendant of ates (inert)": "Pendant_of_Ates_(inert)", "Pet Chaos Elemental": "Pet_chaos_elemental", "Pet dagannoth prime": "Pet_Dagannoth_Prime",
  "Pet dagannoth rex": "Pet_Dagannoth_Rex", "Pet dagannoth supreme": "Pet_Dagannoth_Supreme", "Pet general graardor": "Pet_General_Graardor",
  "Pet k'ril tsutsaroth": "Pet_K'ril_Tsutsaroth", "Pet kraken": "Pet_Kraken", "Pet kree'arra": "Pet_Kree'arra",
  "Pet penance queen": "Pet_Penance_Queen", "Pet smoke devil": "Pet_Smoke_Devil", "Pet snakeling": "Pet_Snakeling",
  "Pet zilyana": "Pet_Zilyana", "Phosani's Nightmare": "Little_Nightmare_chathead", "Pineapple seed": "Pineapple_seed_5",
  "Poison ivy seed": "Poison_ivy_seed_5", "Potato cactus seed": "Potato_cactus_seed_5", "Potato seed": "Potato_seed_5",
  "Prescription goggles": "Prescription_goggles_(unfocused)", "Prince black dragon": "Prince_Black_Dragon", "Purple sweets": "Purple_sweets_10",
  "Ranarr seed": "Ranarr_seed_5", "Redwood tree seed": "Redwood_tree_seed_5", "Remnant of akkha": "Remnant_of_Akkha",
  "Remnant of ba-ba": "Remnant_of_Ba-Ba", "Remnant of kephri": "Remnant_of_Kephri", "Remnant of zebak": "Remnant_of_Zebak",
  "Revenant ether": "Revenant_ether_5", "Robin hood hat": "Robin_Hood_hat", "Ruby bolt tips": "Ruby_bolt_tips_5",
  "Rune arrow": "Rune_arrow_5", "Rune javelin tips": "Rune_javelin_tips_5", "Runite bolts": "Runite_bolts_5",
  "Runite bolts (unf)": "Runite_bolts_(unf)_5", "Sapphire bolt tips": "Sapphire_bolt_tips_5", "Scythe of vitur (uncharged)": "Scythe_of_Vitur_(uncharged)",
  "Skull of vet'ion": "Skull_of_Vet'ion", "Smol heredit": "Smol_Heredit", "Snapdragon seed": "Snapdragon_seed_5",
  "Snape grass seed": "Snape_grass_seed_5", "Soul cape": "Soul_cape_(red)", "Spirit flakes": "Spirit_flakes_9",
  "Spirit seed": "Spirit_seed_5", "Staff of the dead": "Staff_of_the_Dead", "Strawberry seed": "Strawberry_seed_5",
  "Sunfire splinters": "Sunfire_splinters_4", "Sunken treasure": "Sunken_treasure_5", "Sweetcorn seed": "Sweetcorn_seed_5",
  "Teak seed": "Teak_seed_5", "Thread of elidinis": "Thread_of_Elidinis", "Toadflax seed": "Toadflax_seed_5",
  "Tomato seed": "Tomato_seed_5", "Tome of earth (empty)": "Tome_of_Earth_(empty)", "Tome of fire (empty)": "Tome_of_Fire_(empty)",
  "Tome of water (empty)": "Tome_of_Water_(empty)", "Tonalztics of ralos (uncharged)": "Tonalztics_of_Ralos_(uncharged)", "Torstol seed": "Torstol_seed_5",
  "Trident of the seas (full)": "Trident_of_the_Seas_(full)", "Vet'ion jr.": "Vet'ion_Jr.", "Watermelon seed": "Watermelon_seed_5",
  "White lily seed": "White_lily_seed_5", "Whiteberry seed": "Whiteberry_seed_5", "Wildblood seed": "Wildblood_seed_5",
  "Willow seed": "Willow_seed_5", "Yew seed": "Yew_seed_5", "Zulrah's scales": "Zulrah's_scales_5"
};
function psItemIcon(name) {
  var n = String(name), pg = /^Ancient page \((\d+)\)$/.exec(n);
  if (pg) n = +pg[1] % 2 ? 'Ancient page' : 'Ancient page (2)';
  else if (/^Mysterious page \(/.test(n)) n = 'Mysterious page';
  else if (Object.prototype.hasOwnProperty.call(PS_ITEM_ICON, n)) n = PS_ITEM_ICON[n];
  return PS_WIMG + encodeURIComponent(n.replace(/ /g, '_')).replace(/%2F/g, '/') + '.png';
}
function psRateOf(w, name) {
  var d = (w.drops || []).find(function(x) { return x.name.toLowerCase() === name.toLowerCase(); });
  return d ? d.rate : '';
}
function psParseRate(r) {
  var m = String(r || '').replace(/,/g, '').match(/^~?(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) / parseFloat(m[2]) : null;
}
function psBossTab(id) { psQuestTab(id); }
function psBClogToggle(order, name) {
  var k = order + '-' + name, on = !obtainedDrops[k];
  if (on) obtainedDrops[k] = true; else delete obtainedDrops[k];
  if (typeof syncDropToClog === 'function') syncDropToClog(name, on);
  saveToStorage();
  psBossRerender('bc');
}
function psBCaToggle(gid) {
  var t = getCaByGameId(gid);
  if (!t) return;
  if (caCompleted[t.id]) delete caCompleted[t.id]; else caCompleted[t.id] = true;
  saveCaStorage();
  psBossRerender('bt');
}
// "30 (Magic), 32 (Ranged), 80 (Dragonfire)" -> one row per attack, with an icon
function psMaxHitRows(s) {
  var parts = String(s || '').split(/,\s*(?![^()]*\))/).map(function(x) { return x.trim(); }).filter(Boolean);
  return parts.map(function(p) {
    var m = p.match(/^(\d[\d,]*)\s*\((.*)\)$/), val = m ? m[1] : p, what = m ? m[2] : '';
    var key = /magic/i.test(what) ? 'Magic' : /ranged/i.test(what) ? 'Ranged' : /melee|slash|stab|crush/i.test(what) ? 'Melee' :
              /fire/i.test(what) ? 'Dragonfire' : what ? 'Typeless' : 'Melee';
    return '<div class="bmh">' + psIco(key) + '<span class="bmh-w">' + _qe(what || 'Any') + '</span><b>' + _qe(val) + '</b></div>';
  }).join('');
}
function psProg(id, txt, n, tot) {
  return '<div class="bprog"><div class="dprog-txt">' + txt + '</div><div class="dprog-bar"><div style="width:' + (tot ? Math.round(n / tot * 100) : 0) + '%"></div></div></div>';
}
function psBossCardHtml(item, w, rich, kc, tab) {
  function row(l, v) { return v ? '<div class="detail-row"><div class="detail-row-label">' + l + '</div><div class="detail-row-val">' + v + '</div></div>' : ''; }
  rich = rich || {};
  // Paired bosses (Venenatis and Spindel...): two kill counts, and a switch between each boss's stats
  var pair = (typeof PAIRED_BOSSES !== 'undefined') ? PAIRED_BOSSES[item.name] : null;
  var parts = (pair && w.parts && w.parts.length > 1) ? w.parts : null;
  var kcB = pair ? getPairedKC(item.order) : 0;
  var kcAll = kc + kcB;     // drops and pets are shared, so chances use both bosses' kills
  function kcBox(label, val, fn) {
    return '<div class="bkc"><label>' + label + '</label><input type="number" min="0" value="' + val + '" onchange="' + fn + '(' + item.order + ',this.value)"></div>';
  }

  function statsHtml(s, withKc) {
    var img = psBossImg(s.image || (parts ? null : rich.image));
    var tiles = [];
    if (s.combat) tiles.push(['combat', 'Combat', s.combat]);
    if (s.hitpoints) tiles.push(['hitpoints', 'Hitpoints', s.hitpoints.toLocaleString()]);
    if (s.slayerLevel) tiles.push(['slayer', 'Slayer', s.slayerLevel]);
    if (w.players) tiles.push(['players', 'Players', w.players]);
    if (rich.killsPerHour && !parts) tiles.push(['kph', 'Kills / hr', '~' + rich.killsPerHour]);
    var o = '<div class="bhero">' + (img ? '<div class="bhero-img"><img src="' + img + '" alt="" onerror="this.parentNode.style.display=\'none\'"></div>' : '') +
      '<div class="bhero-r">' + (withKc ? kcBox('Kill count', kc, 'psSetKC') : '') +
      '<div class="bstats">' + tiles.map(function(t) { return '<div>' + psIco(t[0]) + '<span>' + t[1] + '</span><b>' + _qe(t[2]) + '</b></div>'; }).join('') + '</div></div></div>';
    var weak = [];
    if (s.elementalWeakness) { var el = s.elementalWeakness.split(' ')[0]; weak.push('<span class="bchip good">' + psIco(el) + _qe(s.elementalWeakness) + ' spells</span>'); }
    if (s.weakestMelee) weak.push('<span class="bchip good">' + psIco(s.weakestMelee) + _qe(s.weakestMelee) + '</span>');
    if (!weak.length && rich.weakness) weak.push('<span class="bchip good">' + _qe(rich.weakness) + '</span>');
    o += row('Weakness', weak.join(''));
    if (s.defence) {
      var dl = [['Stab', 'stab', 'stab'], ['Slash', 'slash', 'slash'], ['Crush', 'crush', 'crush'], ['Magic', 'magic', 'magic'], ['Ranged', 'standard', 'ranged']];
      var have = dl.filter(function(x) { return s.defence[x[1]] != null; });
      var lo = Math.min.apply(null, have.map(function(x) { return s.defence[x[1]]; }));
      o += row('Defence', '<div class="bdef">' + have.map(function(x) {
        var v = s.defence[x[1]];
        return '<div class="' + (v === lo ? 'lo' : '') + '">' + psIco(x[2], 'bico-l') + '<span>' + x[0] + '</span><b>' + (v > 0 ? '+' : '') + v + '</b></div>';
      }).join('') + '</div>');
    }
    if (s.maxHit) o += row('Max hit', '<div class="bmhs">' + psMaxHitRows(s.maxHit) + '</div>');
    if (s.attackStyle) o += row('Attacks', s.attackStyle.split(/,\s*/).map(function(a) { return '<span class="bchip">' + psIco(a) + _qe(a) + '</span>'; }).join(''));
    return o;
  }

  // ── Overview
  var ov;
  if (parts) {
    ov = '<div class="bpair-kc">' + kcBox(_qe(pair.a) + ' kills', kc, 'psSetKC') + kcBox(_qe(pair.b) + ' kills', kcB, 'psSetKCB') + '</div>' +
      '<div class="bpsw">' + parts.map(function(p, i) {
        return '<button class="bpsw-b' + (i ? '' : ' on') + '" onclick="psBPart(this,' + i + ')">' + _qe(p.name) + '</button>';
      }).join('') + '</div>' +
      parts.map(function(p, i) { return '<div class="bpart" data-p="' + i + '"' + (i ? ' hidden' : '') + '>' + statsHtml(p, false) + '</div>'; }).join('');
  } else {
    ov = statsHtml(w, true);
  }
  var flags = [];
  if (w.aggressive) flags.push('<span class="bchip' + (/^yes/i.test(w.aggressive) ? ' warn' : '') + '">' + (/^yes/i.test(w.aggressive) ? 'Aggressive' : 'Not aggressive') + '</span>');
  if (w.poisonous && !/^no/i.test(w.poisonous)) flags.push('<span class="bchip bad">' + (/venom/i.test(w.poisonous) ? 'Venomous' : 'Poisonous') + '</span>');
  if (rich.instanced) flags.push('<span class="bchip">Instanced</span>');
  if (rich.multiCombat) flags.push('<span class="bchip">Multi-combat</span>');
  if (rich.wilderness) flags.push('<span class="bchip bad">Wilderness</span>');
  ov += row('Traits', flags.join(''));
  if (w.slayerLevel || (w.slayerCategory && /bosses/i.test(w.slayerCategory)))
    ov += row('Slayer', (w.slayerLevel ? psReqRowHtml('Slayer', playerStats.slayer || 1, w.slayerLevel, false) : '') +
      (w.slayerCategory ? '<div class="bmuted">Counts for: ' + _qe(w.slayerCategory) + '</div>' : ''));
  ov += row('Location', _qe(w.location || rich.location || item.location || ''));
  if (item.skillReqs) {
    var reqs = parseSkillReqs(item.skillReqs);
    ov += row('Skill Reqs', reqs.length ? reqs.map(function(r) {
      var hv = r.isQP ? playerQP : (playerStats[r.skill.toLowerCase()] || 1);
      return psReqRowHtml(r.isQP ? 'Quest Points' : r.skill, hv, r.level, r.unboostable ? false : r.boostable ? true : null);
    }).join('') : _qe(item.skillReqs));
  }
  if (item.questPrereqs) ov += row('Quest Prereqs', item.questPrereqs.split(';').map(function(p) { p = p.trim();
    return psPreqRowHtml(p, SPINE_DATA.find(function(d) { return d.name.toLowerCase() === p.toLowerCase(); })); }).join(''));
  if (rich.petName) {
    var pet = (w.clog || []).find(function(c) { return c.name.toLowerCase() === String(rich.petName).toLowerCase(); });
    var pr = psParseRate(rich.petRate), pct = pr && kcAll ? Math.round((1 - Math.pow(1 - pr, kcAll)) * 100) : null;
    ov += row('Pet', '<div class="bpet">' + (pet && pet.img ? '<img src="' + pet.img + '" alt="" onerror="this.style.display=\'none\'">' : '') +
      '<div><b>' + _qe(rich.petName) + '</b>' + (rich.petRate ? ' <span class="bmuted">' + _qe(rich.petRate) + '</span>' : '') +
      (pct != null ? '<div class="bpet-bar"><div style="width:' + pct + '%"></div></div><div class="bmuted">' + pct + '% of players would have it by ' + kcAll + ' KC</div>' : '') + '</div></div>');
  }

  // ── Collection log: icon grid like the in-game log
  var t = psBTicks(), clog = w.clog || [];
  var got = clog.filter(function(c) { return t[item.order + '-' + c.name]; }).length;
  var cl = clog.length ? psProg('', got + ' of ' + clog.length + ' collection log slots &middot; tap to tick', got, clog.length) +
    '<div class="bgrid">' + clog.map(function(c) {
      var on = !!t[item.order + '-' + c.name], rate = psRateOf(w, c.name), p = psParseRate(rate), dry = '';
      if (!on && p && p < 1 && kcAll > 0) {
        var pr2 = 1 - Math.pow(1 - p, kcAll);
        if (pr2 >= 0.5) dry = '<span class="bdry ' + (pr2 >= 0.75 ? 'vd' : 'd') + '" title="' + Math.round(pr2 * 100) + '% of players would have this by ' + kcAll + ' KC">' + Math.round(pr2 * 100) + '% dry</span>';
      }
      return '<div class="btile' + (on ? ' on' : '') + '" onclick="psBClogToggle(' + item.order + ',\'' + c.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + '\')" title="' + _qe(c.name) + (c.pct ? ' - ' + _qe(c.pct) + ' of WikiSync players have it' : '') + '">' +
        (on ? '<span class="btile-ok">✓</span>' : '') +
        '<img src="' + (c.img || psItemIcon(c.name)) + '" alt="" onerror="this.style.visibility=\'hidden\'">' +
        '<span class="btile-n">' + _qe(c.name) + '</span>' +
        '<span class="btile-r">' + (_qe(rate) || '&nbsp;') + '</span>' + dry + '</div>';
    }).join('') + '</div>' : '<div class="qempty">No collection log entries for this boss.</div>';

  // ── Drops (full table, grouped, with icons)
  var groups = [], gmap = {};
  (w.drops || []).forEach(function(d) { var g = d.group || 'Drops'; if (!gmap[g]) { gmap[g] = []; groups.push(g); } gmap[g].push(d); });
  var uniq = {}; clog.forEach(function(c) { uniq[c.name.toLowerCase()] = c.img; });
  var dr = groups.length ? groups.map(function(g, gi) {
    return '<details class="bgrp"' + (gi < 2 ? ' open' : '') + '><summary>' + _qe(g) + ' <span>(' + gmap[g].length + ')</span></summary>' +
      gmap[g].map(function(d) {
        var u = uniq[d.name.toLowerCase()];
        return '<div class="bdrop' + (u !== undefined ? ' uniq' : '') + '"><img src="' + (u || psItemIcon(d.name)) + '" alt="" onerror="this.style.visibility=\'hidden\'"><span>' + _qe(d.name) + '</span><span class="bq">' + _qe(d.qty) + '</span><span class="br">' + _qe(d.rate) + '</span></div>';
      }).join('') + '</details>';
  }).join('') : '<div class="qempty">The wiki has no drop table on this page (raids and minigames list rewards under the collection log).</div>';

  // ── Combat tasks
  var tasks = w.tasks || [];
  var done = tasks.filter(function(x) { return psBCaDone(x.id); }), pts = done.reduce(function(s, x) { return s + (x.points || 0); }, 0);
  var allPts = tasks.reduce(function(s, x) { return s + (x.points || 0); }, 0);
  var order = ['Easy', 'Medium', 'Hard', 'Elite', 'Master', 'Grandmaster'];
  var ct = tasks.length ? psProg('', done.length + ' of ' + tasks.length + ' tasks &middot; ' + pts + ' / ' + allPts + ' points', done.length, tasks.length) +
    '<div class="qlist">' + tasks.slice().sort(function(a, b) { return order.indexOf(a.tier) - order.indexOf(b.tier); }).map(function(x) {
      return '<div class="qtick dtask' + (psBCaDone(x.id) ? ' on' : '') + '" onclick="psBCaToggle(' + x.id + ')"><span class="qbx"></span>' +
        '<img class="btier-ico" src="' + PS_WIMG + 'Combat_Achievements_-_' + x.tier.toLowerCase() + '_tier_icon.png" alt="" title="' + _qe(x.tier) + '" onerror="this.style.display=\'none\'">' +
        '<span class="dtask-body"><span class="dtask-t">' + _qe(x.name) + '</span>' +
        '<span class="dtask-req">' + _qe(x.desc) + '</span>' +
        '<span class="bmeta"><span class="btier t-' + x.tier.toLowerCase() + '">' + _qe(x.tier) + ' &middot; ' + (x.points || '?') + ' pt' + (x.points === 1 ? '' : 's') + '</span>' +
        '<span class="btype">' + _qe(x.type) + '</span>' + (x.pct ? '<span class="bpct">' + _qe(x.pct) + ' of players</span>' : '') + '</span></span></div>';
    }).join('') + '</div>' : '<div class="qempty">No combat tasks for this boss.</div>';

  var tabs = [['bo', 'Overview', ov], ['bc', 'Log ' + got + '/' + clog.length, cl], ['bd', 'Drops', dr], ['bt', 'Tasks ' + done.length + '/' + tasks.length, ct]];
  tab = tab || 'bo';
  return '<div class="detail-tabs">' + tabs.map(function(x) {
    return '<button class="detail-tab' + (x[0] === tab ? ' active' : '') + '" data-qtab="' + x[0] + '" onclick="psBossTab(\'' + x[0] + '\')">' + x[1] + '</button>';
  }).join('') + '</div>' + tabs.map(function(x) {
    return '<div class="detail-tab-panel' + (x[0] === tab ? ' active' : '') + '" data-tab="' + x[0] + '">' + x[2] + '</div>';
  }).join('');
}

// ── UNLOCK / ACTIVITY CARD (same layout as the quest, diary and boss cards) ──
function psSimpleCardHtml(item, tab) {
  function row(l, v) { return v ? '<div class="detail-row"><div class="detail-row-label">' + l + '</div><div class="detail-row-val">' + v + '</div></div>' : ''; }
  function note(t) { return '<span class="snote">' + _qe(t) + '</span>'; }
  var isUnlock = item.type === 'Unlock';

  // Overview: what it is, how to get it, why it is worth it
  var ov = '';
  var chips = [];
  if (item.unlockCategory) chips.push('<span class="bchip">' + _qe(item.unlockCategory) + '</span>');
  if (chips.length) ov += row('Type', chips.join(''));
  if (item.location) ov += row('Location', _qe(item.location));
  var info = String(item.info || '').split(/\s+\|\s+/).filter(Boolean);
  if (info.length > 1) {
    ov += row(isUnlock ? 'How to get' : 'What it is', '<div class="sinfo">' + _qe(info[0]) + '</div>');
    ov += row('Why it matters', '<div class="sinfo">' + _qe(info.slice(1).join(' ')) + '</div>');
  } else if (info.length) {
    ov += row('About', '<div class="sinfo">' + _qe(info[0]) + '</div>');
  }
  ov += row('My Notes', '<textarea id="user-note-ta" class="user-note-ta" placeholder="Add your own notes…" onblur="saveNote(' + item.order + ', this.value)" onclick="event.stopPropagation()">' + (userNotes[item.order] || '') + '</textarea>');

  // Requirements: levels as the usual rows; any wording that is not a plain "Skill 50" kept as written
  var rq = '', sk = [], loose = [];
  String(item.skillReqs || '').split(';').map(function(s) { return s.trim(); }).filter(Boolean).forEach(function(part) {
    var r = parseSkillReqs(part)[0];
    if (!r) { loose.push(part); return; }
    var nm = r.skill.toLowerCase();
    var have = r.isQP ? playerQP : nm === 'combat' ? getCombatLevel() : nm === 'total level' ? getTotalLevel() : (playerStats[nm] || 1);
    var label = r.isQP ? 'Quest Points' : nm === 'combat' ? 'Combat Level' : nm === 'total level' ? 'Total Level' : r.skill;
    var flag = r.unboostable ? false : r.boostable ? true : null;
    var extra = r.note && !/^\((un)?boostable\)$/i.test(r.note) ? note(r.note.replace(/^\(|\)$/g, '')) : '';
    sk.push(psReqRowHtml(label, have, r.level, flag) + extra);
  });
  if (sk.length) rq += row('Skill Reqs', sk.join(''));
  var qs = [];
  String(item.questPrereqs || '').split(';').map(function(s) { return s.trim(); }).filter(Boolean).forEach(function(p) {
    var m = p.match(/^(.*?)\s*\(([^)]*)\)\s*$/), nm = m ? m[1] : p;
    var found = SPINE_DATA.find(function(d) { return d.name.toLowerCase() === nm.toLowerCase(); });
    if (found) qs.push(psPreqRowHtml(nm, found) + (m ? note(m[2]) : ''));
    else loose.push(p);
  });
  if (qs.length) rq += row('Quest Prereqs', qs.join(''));
  if (loose.length) rq += row('Also needs', '<div class="qlist qplain">' + loose.map(function(t) { return '<div>' + _qe(t) + '</div>'; }).join('') + '</div>');
  if (!rq) rq = '<div class="qempty">No requirements listed.</div>';

  var tabs = [['so', 'Overview', ov], ['sr', 'Requirements', rq]];

  // Notable drops (some activities): tick like the boss log
  var drops = item.notableDrops || [];
  if (drops.length) {
    var got = drops.filter(function(d) { return obtainedDrops[item.order + '-' + d[0]]; }).length;
    var sd = '<div class="bgrid">' + drops.map(function(d) {
      var on = !!obtainedDrops[item.order + '-' + d[0]], price = d[2] ? gePrice(d[2], 'short') : '';
      return '<div class="btile' + (on ? ' on' : '') + '" onclick="psSDropToggle(' + item.order + ',\'' + String(d[0]).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + '\')" title="' + _qe(d[0]) + '">' +
        (on ? '<span class="btile-ok">✓</span>' : '') +
        '<img src="' + psItemIcon(d[0]) + '" alt="" onerror="this.style.visibility=\'hidden\'">' +
        '<span class="btile-n">' + _qe(d[0]) + '</span>' +
        '<span class="btile-r">' + (_qe(d[1]) || '&nbsp;') + (price ? ' · ' + _qe(price) : '') + '</span></div>';
    }).join('') + '</div>';
    tabs.push(['sd', 'Drops ' + got + '/' + drops.length, sd]);
  }

  var act = tab && tabs.some(function(t) { return t[0] === tab; }) ? tab : 'so';
  return '<div class="detail-tabs">' + tabs.map(function(t) {
    return '<button class="detail-tab' + (t[0] === act ? ' active' : '') + '" data-qtab="' + t[0] + '" onclick="psQuestTab(\'' + t[0] + '\')">' + t[1] + '</button>';
  }).join('') + '</div>' + tabs.map(function(t) {
    return '<div class="detail-tab-panel' + (t[0] === act ? ' active' : '') + '" data-tab="' + t[0] + '">' + t[2] + '</div>';
  }).join('');
}
function psSDropToggle(order, name) {
  var k = order + '-' + name, on = !obtainedDrops[k];
  if (on) obtainedDrops[k] = true; else delete obtainedDrops[k];
  if (typeof syncDropToClog === 'function') syncDropToClog(name, on);
  saveToStorage();
  var item = SPINE_DATA.find(function(x) { return x.order === order; });
  var body = document.getElementById('detail-body');
  if (item && body && currentDetailOrder === order) body.innerHTML = psSimpleCardHtml(item, 'sd');
}

function openDetail(order) {
  (function(){ var it = SPINE_DATA.find(function(d){ return d.order === order; });
    psTrack('open_detail', { entry_type: it ? (it.type || it.entryType || 'unknown') : 'unknown' }); })();
  const item = SPINE_DATA.find(d => d.order === order);
  if (!item) return;
  var _lk = psLazyKind(item);
  if (_lk && typeof window[PS_LAZY[_lk][1]] === 'undefined' && _psLazy[_lk] !== 'failed') { psLazy(_lk, function() { openDetail(order); }); return; }
  document.getElementById('detail-title').textContent = item.name;
  const badgeHtml = `<span class="type-badge badge-${psTypeClass(item.type)}">${TYPE_ICONS[item.type] ? '<img src="' + TYPE_ICONS[item.type] + '" alt="" style="width:12px;height:12px;object-fit:contain;vertical-align:middle;margin-right:3px;opacity:0.85">' : ''} ${item.type}</span>`;
  document.getElementById('detail-subtitle').innerHTML = badgeHtml +
    (item.bossTier ? ` <span class="boss-tier tier-${item.bossTier.toLowerCase().replace(' tier','').trim()}" style="margin-left:0.5rem">${item.bossTier}</span>` : '') +
    psRfdTag(item) +
    `<div id="ps-crowd" data-order="${item.order}"></div>`;
  if (typeof psCrowdLine === 'function') psCrowdLine(item.order);

  const isBoss = item.type === 'Boss' || item.entryType === 'boss';
  const hasStats = Object.keys(playerStats).length > 0;

  if (isBoss) {
    // ── TABBED BOSS MODAL ──────────────────────────────────────
    var richModal = bossFor(item);
    var currentKC = bossKC[item.order] || 0;

    // ── Tab: Info ──
    var infoRows = [];
    infoRows.push(['Order', '#' + item.order]);
    if (richModal) {
      if (richModal.location) infoRows.push(['Location', richModal.location +
        (richModal.instanced ? ' <span class="detail-tag">instanced</span>' : '') +
        (richModal.wilderness ? ' <span class="detail-tag detail-tag-danger">⚠ Wilderness</span>' : '') +
        (richModal.multiCombat ? ' <span class="detail-tag">multi</span>' : '')]);
      if (richModal.weakness)    infoRows.push(['Weakness', richModal.weakness]);
      if (richModal.combatLevel) infoRows.push(['Combat Level', richModal.combatLevel]);
      if (richModal.killsPerHour) infoRows.push(['Kills / hr', '~' + richModal.killsPerHour + ' (avg)']);
      var wikiName = item.name.replace(/ /g, '_');
      infoRows.push(['Wiki', '<a href="https://oldschool.runescape.wiki/w/' + encodeURIComponent(wikiName) + '" target="_blank" style="color:var(--gold-light)">View on OSRS Wiki ↗</a>']);
      if (richModal.petName) {
        var petRateModal = parseDropRate(richModal.petRate);
        if (petRateModal && currentKC > 0) {
          var petPct = Math.round(dropProbability(petRateModal, currentKC) * 100);
          infoRows.push(['Pet', richModal.petName + ' — <strong>' + petPct + '%</strong> chance at ' + currentKC + ' KC <span style="font-size:0.72rem;color:var(--text-muted)">(' + richModal.petRate + ')</span>']);
        } else {
          infoRows.push(['Pet', richModal.petName + (richModal.petRate ? ' <span style="font-size:0.72rem;color:var(--text-muted)">(' + richModal.petRate + ')</span>' : '')]);
        }
      }
    } else if (item.location) {
      infoRows.push(['Location', item.location]);
    }
    var pairedModal = PAIRED_BOSSES[item.name];
    if (pairedModal) {
      var kcBModal = getPairedKC(item.order);
      infoRows.push(['Kill Count', `
        <div style="display:flex;flex-direction:column;gap:0.5rem">
          <div style="display:flex;align-items:center;gap:0.75rem">
            <span style="font-size:0.75rem;color:var(--text-muted);width:70px">${pairedModal.a}</span>
            <input type="number" min="0" value="${currentKC}"
              style="background:var(--stone);border:1px solid var(--stone-lighter);border-radius:3px;color:var(--gold);font-family:'Cinzel',serif;font-size:1rem;font-weight:700;padding:0.3rem 0.6rem;width:90px;outline:none;text-align:center"
              onchange="updateKC(${item.order}, this.value)" oninput="updateKC(${item.order}, this.value)">
            <span style="font-size:0.8rem;color:var(--text-muted)">KC</span>
          </div>
          <div style="display:flex;align-items:center;gap:0.75rem">
            <span style="font-size:0.75rem;color:var(--text-muted);width:70px">${pairedModal.b}</span>
            <input type="number" min="0" value="${kcBModal}"
              style="background:var(--stone);border:1px solid var(--stone-lighter);border-radius:3px;color:var(--gold);font-family:'Cinzel',serif;font-size:1rem;font-weight:700;padding:0.3rem 0.6rem;width:90px;outline:none;text-align:center"
              onchange="updatePairedKC(${item.order}, this.value)" oninput="updatePairedKC(${item.order}, this.value)">
            <span style="font-size:0.8rem;color:var(--text-muted)">KC</span>
          </div>
        </div>`]);
    } else {
      infoRows.push(['Kill Count', `<div style="display:flex;align-items:center;gap:0.75rem">
        <input type="number" min="0" id="kc-input-${item.order}" value="${currentKC}"
          style="background:var(--stone);border:1px solid var(--stone-lighter);border-radius:3px;color:var(--gold);font-family:'Cinzel',serif;font-size:1rem;font-weight:700;padding:0.3rem 0.6rem;width:90px;outline:none;text-align:center"
          onchange="updateKC(${item.order}, this.value)" oninput="updateKC(${item.order}, this.value)">
        <span style="font-size:0.8rem;color:var(--text-muted)">kills logged</span>
      </div>`]);
    }
    if (item.skillReqs) {
      const reqs = parseSkillReqs(item.skillReqs);
      const html = reqs.map(r => {
        const have = r.isQP ? playerQP : r.skill.toLowerCase() === 'combat' ? getCombatLevel() : (playerStats[r.skill.toLowerCase()] || 1);
        const fail = hasStats && have < r.level;
        return psReqRowHtml(r.isQP ? 'Quest Points' : r.skill, have, r.level, r.unboostable ? false : r.boostable ? true : null);
      }).join('');
      infoRows.push(['Skill Reqs', html || item.skillReqs]);
    }
    if (item.questPrereqs) {
      const prereqs = item.questPrereqs.split(';').map(s => s.trim()).filter(Boolean);
      const _pp = psPrereqOrder(prereqs);
      const html = psLongList(_pp, _pp.map(p => {
        const found = SPINE_DATA.find(d => d.name.toLowerCase() === p.toLowerCase());
        const done = found && completedSet.has(found.order);
        return psPreqRowHtml(p, found);
      }));
      infoRows.push(['Quest Prereqs', html]);
    }
    if (item.info) infoRows.push(['Notes', `<span style="font-family:'IM Fell English',serif;font-style:italic">${item.info}</span>`]);
    infoRows.push(['My Notes', `<textarea id="user-note-ta" class="user-note-ta" placeholder="Add your own notes…" onblur="saveNote(${item.order}, this.value)" onclick="event.stopPropagation()">${userNotes[item.order] || ''}</textarea>`]);

    var infoTabHtml = infoRows.map(([l,v]) =>
      `<div class="detail-row"><div class="detail-row-label">${l}</div><div class="detail-row-val">${v}</div></div>`
    ).join('');

    // ── Tab: Drops ──
    var modalDrops = richModal && richModal.drops && richModal.drops.length
      ? richModal.drops
      : (item.notableDrops || []).map(function(d) { return { name: d[0], rate: d[1], id: d[2] || null }; });

    var dropsTabHtml = '';
    if (modalDrops.length) {
      var completion = calcAvgKillsToCompletion(modalDrops, obtainedDrops, item.order);
      var completionBar = '';
      if (completion.total > 0) {
        var cpct = Math.round((completion.total - completion.remaining) / completion.total * 100);
        completionBar = '<div style="margin-bottom:0.75rem">' +
          '<div style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--text-muted);margin-bottom:4px">' +
            '<span>' + (completion.remaining === 0 ? '✓ All drops obtained' : '~' + completion.remaining.toLocaleString() + ' avg kills remaining') + '</span>' +
            (completion.remaining !== completion.total && completion.remaining > 0 ? '<span>' + completion.total.toLocaleString() + ' from scratch</span>' : '') +
          '</div>' +
          '<div style="height:4px;background:rgba(255,255,255,0.08);border-radius:2px"><div style="height:100%;width:' + cpct + '%;background:var(--gold-dark);border-radius:2px"></div></div>' +
        '</div>';
      }
      dropsTabHtml = completionBar + modalDrops.map(function(drop) {
        var dropName = drop.name, dropRate = drop.rate, itemId = drop.id;
        const dropKey = `${item.order}-${dropName}`;
        const mainEntry = SPINE_DATA.find(d => d.order !== item.order && d.name.toLowerCase() === dropName.toLowerCase());
        const dropDone = !!obtainedDrops[dropKey];
        const price = gePrice(itemId, 'short');
        const priceHtml = price ? `<span style="font-size:0.72rem;color:var(--gold);white-space:nowrap;margin-left:0.25rem">${price}</span>` : '';
        var dryStr = '';
        if (!dropDone && currentKC > 0) {
          var dryInfo = getDryInfo(drop, currentKC);
          if (dryInfo && dryInfo.prob >= 0.25) {
            var dryCol = dryInfo.severity === 'very-dry' ? 'var(--js-15)' : dryInfo.severity === 'dry' ? 'var(--js-16)' : 'var(--js-17)';
            dryStr = `<span style="font-size:0.7rem;color:${dryCol};margin-left:0.25rem;font-weight:600" title="${dryInfo.pct}% of players would have this by ${currentKC} KC">${dryInfo.pct}% dry</span>`;
          }
        }
        return `<div style="display:flex;align-items:center;gap:0.6rem;margin-bottom:0.35rem;padding:0.3rem 0.5rem;background:rgba(0,0,0,0.2);border-radius:3px">
          <div class="check-box ${dropDone ? 'checked' : ''}" style="width:14px;height:14px;flex-shrink:0"
            onclick="toggleDropDone('${dropKey}', ${item.order}, ${mainEntry ? mainEntry.order : 'null'})" title="Mark obtained"></div>
          <span style="flex:1;font-size:0.83rem;color:${dropDone ? 'var(--js-1)' : 'var(--text-light)'}${mainEntry ? ';cursor:pointer' : ''}"
            ${mainEntry ? `onclick="closeDetailBtn(); setTimeout(()=>openDetail(${mainEntry.order}),50)"` : ''}>
            ${dropName}${dropDone ? ' <span style="font-size:0.7rem">✓</span>' : ''}${mainEntry ? ' <span style="color:var(--gold);font-size:0.7rem">→</span>' : ''}
          </span>
          <span style="font-size:0.73rem;color:var(--text-muted);white-space:nowrap">${dropRate}</span>
          ${dryStr}${priceHtml}
        </div>`;
      }).join('');
    } else {
      dropsTabHtml = '<div style="color:var(--text-muted);font-style:italic;padding:1rem 0">No drops tracked for this boss.</div>';
    }

    // ── Tab: Combat Tasks ──
    var caTabHtml = '';
    var caTasks = getCaTasksForBoss(item);
    if (caTasks.length > 0) {
      var caTotal = caTasks.length;
      var caDone = caTasks.filter(function(t) { return caCompleted[t.id]; }).length;
      var caPct = Math.round(caDone / caTotal * 100);
      caTabHtml = '<div class="detail-ca-section">' +
        '<div class="detail-ca-header">' +
          '<div class="detail-ca-bar"><div class="detail-ca-bar-fill" style="width:' + caPct + '%"></div></div>' +
          '<span class="detail-ca-frac">' + caDone + ' / ' + caTotal + ' tasks</span>' +
          '<button class="detail-ca-link" onclick="closeDetailBtn();setCaBossFilter(\'' + item.name + '\');showPage(\'combat\');event.stopPropagation()">↗ View all CAs</button>' +
        '</div>' +
        caTasks.map(function(t) {
          var done = !!caCompleted[t.id];
          var tierKey = t.tier === 'Grandmaster' ? 'gm' : t.tier.toLowerCase();
          return '<div class="detail-ca-task" onclick="toggleCaTask(\'' + t.id + '\')">' +
            '<div class="detail-ca-task-check' + (done ? ' done' : '') + '">' + (done ? '✓' : '') + '</div>' +
            '<span class="detail-ca-task-name' + (done ? ' done' : '') + '">' + t.name + '</span>' +
            '<span class="detail-ca-task-tier ' + tierKey + '">' + t.tier + '</span>' +
          '</div>';
        }).join('') +
      '</div>';
    } else {
      caTabHtml = '<div style="color:var(--text-muted);font-style:italic;padding:1rem 0">No combat tasks for this boss.</div>';
    }

    // ── Render tabbed layout ──
    var tabs = [
      { id: 'info',   label: 'Info',           content: infoTabHtml },
      { id: 'drops',  label: 'Drops (' + modalDrops.length + ')', content: dropsTabHtml },
      { id: 'ca',     label: 'Combat Tasks' + (caTasks.length ? ' (' + caTasks.length + ')' : ''), content: caTabHtml },
    ];
    var defaultTab = 'info';

    var tabsHtml = '<div class="detail-tabs">' +
      tabs.map(function(t) {
        return '<button class="detail-tab' + (t.id === defaultTab ? ' active' : '') + '" onclick="switchDetailTab(\'' + t.id + '\')">' + t.label + '</button>';
      }).join('') +
    '</div>';

    var panelsHtml = tabs.map(function(t) {
      return '<div class="detail-tab-panel' + (t.id === defaultTab ? ' active' : '') + '" data-tab="' + t.id + '">' + t.content + '</div>';
    }).join('');

    document.getElementById('detail-body').innerHTML = tabsHtml + panelsHtml;
    if (typeof BOSS_WIKI !== 'undefined' && BOSS_WIKI[item.name]) {
      try { document.getElementById('detail-body').innerHTML = psBossCardHtml(item, BOSS_WIKI[item.name], richModal || {}, bossKC[item.order] || 0); }
      catch (e) { console.error('boss card', e); }
    }

  } else {
    // ── NON-BOSS ──────────────────────────
    var _qd = (typeof QUEST_DATA !== 'undefined' && (item.type === 'Quest' || item.type === 'Miniquest')) ? QUEST_DATA[item.name] : null;
    var _dd = (typeof DIARY_DATA !== 'undefined' && item.type === 'Diary') ? DIARY_DATA[item.name] : null;
    if (_dd) {
      document.getElementById('detail-body').innerHTML = psDiaryCardHtml(item, _dd);
    } else if (_qd) {
      document.getElementById('detail-subtitle').insertAdjacentHTML('beforeend', psQuestTagsHtml(_qd));
      document.getElementById('detail-body').innerHTML = psQuestCardHtml(item, _qd);
    } else if (item.type === 'Unlock' || item.type === 'Activity/Goal') {
      document.getElementById('detail-body').innerHTML = psSimpleCardHtml(item);
    } else {
    const rows = [];
    rows.push(['Order', `#${item.order}`]);
    if (item.location) rows.push(['Location', item.location]);
    if (item.qp > 0) rows.push(['Quest Points', `<span class="qp-badge">${item.qp} QP</span>`]);
    if (item.skillReqs) {
      const reqs = parseSkillReqs(item.skillReqs);
      const html = reqs.map(r => {
        const have = r.isQP ? playerQP : r.skill.toLowerCase() === 'combat' ? getCombatLevel() : r.skill.toLowerCase() === 'total level' ? getTotalLevel() : (playerStats[r.skill.toLowerCase()] || 1);
        const fail = hasStats && have < r.level;
        return psReqRowHtml(r.isQP ? 'Quest Points' : r.skill, have, r.level, r.unboostable ? false : r.boostable ? true : null);
      }).join('');
      rows.push(['Skill Reqs', html || item.skillReqs]);
    }
    if (item.questPrereqs) {
      const prereqs = item.questPrereqs.split(';').map(s => s.trim()).filter(Boolean);
      const _pp = psPrereqOrder(prereqs);
      const html = psLongList(_pp, _pp.map(p => {
        const found = SPINE_DATA.find(d => d.name.toLowerCase() === p.toLowerCase());
        const done = found && completedSet.has(found.order);
        return psPreqRowHtml(p, found);
      }));
      rows.push(['Quest Prereqs', html]);
    }
    if (item.info) rows.push(['Notes', `<span style="font-family:'IM Fell English',serif;font-style:italic">${item.info}</span>`]);
    if (item.notableDrops && item.notableDrops.length > 0) {
      const dropsHtml = item.notableDrops.map(([dropName, dropRate, itemId]) => {
        const dropKey = `${item.order}-${dropName}`;
        const mainEntry = SPINE_DATA.find(d => d.order !== item.order && d.name.toLowerCase() === dropName.toLowerCase());
        const dropDone = !!obtainedDrops[dropKey];
        const price = gePrice(itemId, 'short');
        const priceHtml = price ? `<span style="font-size:0.72rem;color:var(--gold);white-space:nowrap;margin-left:0.25rem">${price}</span>` : '';
        return `<div style="display:flex;align-items:center;gap:0.6rem;margin-bottom:0.35rem;padding:0.3rem 0.5rem;background:rgba(0,0,0,0.2);border-radius:3px">
          <div class="check-box ${dropDone ? 'checked' : ''}" style="width:14px;height:14px;flex-shrink:0"
            onclick="toggleDropDone('${dropKey}', ${item.order}, ${mainEntry ? mainEntry.order : 'null'})" title="Mark obtained"></div>
          <span style="flex:1;font-size:0.83rem;color:${dropDone ? 'var(--js-1)' : 'var(--text-light)'}${mainEntry ? ';cursor:pointer' : ''}"
            ${mainEntry ? `onclick="closeDetailBtn(); setTimeout(()=>openDetail(${mainEntry.order}),50)"` : ''}>
            ${dropName}${mainEntry ? ' <span style="color:var(--gold);font-size:0.7rem">→</span>' : ''}
          </span>
          <span style="font-size:0.73rem;color:var(--text-muted);white-space:nowrap">${dropRate}</span>
          ${priceHtml}
        </div>`;
      }).join('');
      rows.push(['Notable Drops', dropsHtml]);
    }
    rows.push(['My Notes', `<textarea id="user-note-ta" class="user-note-ta" placeholder="Add your own notes…" onblur="saveNote(${item.order}, this.value)" onclick="event.stopPropagation()">${userNotes[item.order] || ''}</textarea>`]);
    if (item.source) rows.push(['Guide', `<a href="${item.source}" target="_blank" style="color:var(--gold-light)">${item.source.replace(/https?:\/\//,'').substring(0,50)}…</a>`]);
    document.getElementById('detail-body').innerHTML = rows.map(([l,v]) =>
      `<div class="detail-row"><div class="detail-row-label">${l}</div><div class="detail-row-val">${v}</div></div>`
    ).join('');
    }
  }

  const done = completedSet.has(item.order);
  // Check if we're on the bosses standalone page (planner overlay doesn't exist here)
  var onBossesPage = !!document.getElementById('bt-grid');

  document.getElementById('detail-actions').innerHTML = `
    <div class="detail-actions-row">
      <button class="detail-action-btn detail-action-primary" onclick="toggleDone(${item.order}); closeDetailBtn()">
        ${done ? '✗ Mark Incomplete' : '✓ Mark Complete'}
      </button>
    </div>
    <div class="detail-actions-row detail-actions-secondary">
      ${planAddBtn('spine', item.order, 'detail-action-btn detail-action-ghost')}
      ${!onBossesPage ? `
        <button class="detail-action-btn detail-action-ghost" onclick="buildPathTo(${item.order})" title="Find all incomplete prerequisites and add to Custom Path">🗺 Build Path</button>
        <button class="detail-action-btn detail-action-ghost" onclick="showDownstreamTree(${item.order})" title="See what completing this unlocks">⚔ What This Unlocks</button>
      ` : ''}
      ${isBoss ? `<button class="detail-action-btn detail-action-ghost" onclick="generateBossCard(${item.order})" title="Download shareable progress image">📤 Share</button>` : ''}
      ${item.source ? `<a href="${item.source}" target="_blank" style="text-decoration:none"><button class="detail-action-btn detail-action-ghost">Guide ↗</button></a>` : ''}
      ${psQuestLinksHtml(item)}
    </div>
  `;
  document.getElementById('detail-overlay').classList.add('open');
  currentDetailOrder = order;
}

function switchDetailTab(tabId) {
  document.querySelectorAll('.detail-tab').forEach(function(btn) {
    btn.classList.toggle('active', btn.textContent.trim().startsWith(tabId === 'info' ? 'Info' : tabId === 'drops' ? 'Drops' : 'Combat'));
  });
  document.querySelectorAll('.detail-tab-panel').forEach(function(panel) {
    panel.classList.toggle('active', panel.dataset.tab === tabId);
  });
}
var _kcDebounceTimers = {};
function updateKC(order, value) {
  bossKC[order] = Math.max(0, parseInt(value) || 0);
  saveToStorage();
  // Update in-place what we can without destroying the input
  var kc = bossKC[order];
  var card = document.getElementById('bc-' + order);
  if (card) {
    var kc = bossKC[order];
    var spine = SPINE_DATA.find(function(d){ return d.order === order; });
    var rich = spine ? getBossRichData(spine) : null;
    // Milestones
    var milestonesEl = card.querySelector('.bc-milestones');
    if (milestonesEl) {
      var MILESTONES = [100, 500, 1000, 5000];
      milestonesEl.innerHTML = MILESTONES.filter(function(m){ return kc >= m; }).map(function(m){
        return '<span class="bc-milestone">' + (m >= 1000 ? (m/1000)+'K' : m) + '</span>';
      }).join('');
    }
    // Pet row
    if (rich && rich.petRate) {
      var petEl = card.querySelector('.bc-pet-row');
      var petRate = parseDropRate(rich.petRate);
      if (petEl && petRate && kc > 0) {
        var petPctEl = petEl.querySelector('.bc-pet-pct');
        if (petPctEl) petPctEl.textContent = Math.round(dropProbability(petRate, kc) * 100) + '%';
      }
    }
  }
  // Full re-render after user stops typing (for dry tracker etc)
  clearTimeout(_kcDebounceTimers[order]);
  _kcDebounceTimers[order] = setTimeout(function() {
    refreshBossCard(order);
    if (btRotationOpen) renderRotation();
  }, 1200);
}

// ============================================================
// SHAREABLE BOSS CARD
// ============================================================
function generateBossCard(order) {
  var spine = SPINE_DATA.find(function(d) { return d.order === order; });
  if (!spine) return;
  var rich = getBossRichData(spine);
  var kc = bossKC[order] || 0;
  var drops = rich.drops || [];

  var W = 520, H = 300;
  var canvas = document.createElement('canvas');
  canvas.width = W * 2; canvas.height = H * 2; // 2x for retina
  var ctx = canvas.getContext('2d');
  ctx.scale(2, 2);

  // Background
  ctx.fillStyle = '#1a1610';
  ctx.fillRect(0, 0, W, H);

  // Gold border
  ctx.strokeStyle = '#7a6030';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1, 1, W - 2, H - 2);

  // Inner accent line
  ctx.strokeStyle = 'rgba(122,96,48,0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(6, 6, W - 12, H - 12);

  // Header band
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, W, 64);

  // Boss name
  ctx.fillStyle = '#c8a84a';
  ctx.font = 'bold 20px "Georgia", serif';
  ctx.textAlign = 'left';
  ctx.fillText(spine.name, 72, 28);

  // Tier badge
  if (spine.bossTier) {
    var tierColors = { 'easy': 'var(--js-18)', 'medium': 'var(--js-19)', 'hard': 'var(--js-20)', 'elite': 'var(--js-21)', 'master': 'var(--js-22)', 'grandmaster': 'var(--js-23)' };
    var tc = (spine.bossTier || '').toLowerCase().replace(' tier','').trim();
    ctx.fillStyle = tierColors[tc] || '#888';
    ctx.font = '10px "Georgia", serif';
    ctx.fillText(spine.bossTier.toUpperCase(), 72, 46);
  }

  // Weakness & location
  ctx.fillStyle = 'rgba(200,180,120,0.6)';
  ctx.font = '10px sans-serif';
  var meta = [];
  if (rich.weakness) meta.push('⚔ ' + rich.weakness);
  if (rich.location) meta.push('📍 ' + rich.location);
  if (meta.length) ctx.fillText(meta.join('   '), 72, 58);

  // KC block
  ctx.fillStyle = '#c8a84a';
  ctx.font = 'bold 36px "Georgia", serif';
  ctx.textAlign = 'right';
  ctx.fillText(kc.toLocaleString(), W - 16, 44);
  ctx.fillStyle = 'rgba(200,168,75,0.5)';
  ctx.font = '10px sans-serif';
  ctx.fillText('KILL COUNT', W - 16, 58);

  // Milestone badges
  var MILESTONES = [100, 500, 1000, 5000];
  var achieved = MILESTONES.filter(function(m) { return kc >= m; });
  if (achieved.length) {
    ctx.textAlign = 'right';
    var badgeX = W - 16;
    achieved.slice().reverse().forEach(function(m) {
      var label = m >= 1000 ? (m/1000)+'K' : String(m);
      var bw = ctx.measureText(label).width + 10;
      ctx.fillStyle = 'rgba(122,96,48,0.4)';
      ctx.beginPath();
      ctx.roundRect(badgeX - bw, 62, bw, 14, 2);
      ctx.fill();
      ctx.fillStyle = '#c8a84a';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText(label, badgeX - 5, 73);
      badgeX -= bw + 4;
    });
  }

  // Divider
  ctx.strokeStyle = 'rgba(122,96,48,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(12, 70); ctx.lineTo(W - 12, 70); ctx.stroke();

  // Drop rows
  var doneDrops = 0, totalDrops = 0;
  var dropY = 90;
  var colW = (W - 30) / 2;

  drops.forEach(function(drop, i) {
    var rate = parseDropRate(drop.rate);
    if (!rate || rate >= 1) return;
    totalDrops++;
    var obtained = !!obtainedDrops[order + '-' + drop.name];
    if (obtained) doneDrops++;

    var col = i % 2;
    var x = 15 + col * (colW + 6);
    var y = dropY + Math.floor(i / 2) * 22;
    if (y > H - 55) return; // clip overflow

    // Row bg
    ctx.fillStyle = obtained ? 'rgba(42,80,42,0.3)' : 'rgba(0,0,0,0.2)';
    ctx.fillRect(x, y - 12, colW, 18);

    // Checkbox
    ctx.strokeStyle = obtained ? '#5aae5a' : '#666';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 3, y - 10, 12, 12);
    if (obtained) {
      ctx.fillStyle = '#5aae5a';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('✓', x + 4, y);
    }

    // Drop name
    ctx.fillStyle = obtained ? '#5aae5a' : '#c8c0a0';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'left';
    var maxW = colW - 70;
    var name = drop.name;
    while (ctx.measureText(name).width > maxW && name.length > 4) name = name.slice(0, -1);
    if (name !== drop.name) name += '…';
    ctx.fillText(name, x + 18, y);

    // Rate
    ctx.fillStyle = 'rgba(180,160,100,0.6)';
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(drop.rate.replace(/\s+.*/,''), x + colW - 2, y);

    // Dry indicator
    if (!obtained && kc > 0 && rate) {
      var prob = dropProbability(rate, kc);
      if (prob >= 0.5) {
        ctx.fillStyle = prob >= 0.75 ? '#c84040' : '#c8903a';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(Math.round(prob*100)+'%', x + colW - 32, y);
      }
    }
  });

  // Progress bar
  var barY = H - 48;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(15, barY, W - 30, 6);
  if (totalDrops > 0) {
    var pct = doneDrops / totalDrops;
    ctx.fillStyle = pct === 1 ? '#5aae5a' : '#c8a84a';
    ctx.fillRect(15, barY, Math.round((W - 30) * pct), 6);
  }
  ctx.fillStyle = 'rgba(200,168,75,0.7)';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(doneDrops + ' / ' + totalDrops + ' drops obtained', 15, barY + 18);

  // GP/hr
  var gphr = calcBossGpHr(rich);
  if (gphr) {
    ctx.fillStyle = '#c8a84a';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(fmtGpHr(gphr), W - 15, barY + 18);
  }

  // Footer
  ctx.fillStyle = 'rgba(122,96,48,0.4)';
  ctx.fillRect(0, H - 22, W, 22);
  ctx.fillStyle = 'rgba(200,168,75,0.5)';
  ctx.font = '9px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('progressscape.net', 12, H - 7);
  ctx.textAlign = 'right';
  ctx.fillText(new Date().toLocaleDateString(), W - 12, H - 7);

  // Boss image (async — draw then re-export)
  function exportCanvas() {
    var link = document.createElement('a');
    link.download = spine.name.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '_progress.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  if (rich.image) {
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function() {
      // Draw boss image top-left of header
      ctx.drawImage(img, 10, 8, 52, 52);
      exportCanvas();
    };
    img.onerror = exportCanvas;
    img.src = psBossImg(rich.image);
  } else {
    exportCanvas();
  }
}

function toggleDropDone(dropKey, sourceOrder, mainEntryOrder) {
  psTrack('tick_boss_drop', { action: obtainedDrops[dropKey] ? 'untick' : 'tick' });
  var obtained;
  if (obtainedDrops[dropKey]) {
    delete obtainedDrops[dropKey];
    obtained = false;
  } else {
    obtainedDrops[dropKey] = true;
    obtained = true;
  }

  // Extract drop name from key (format: "order-dropName")
  var dropName = dropKey.slice(dropKey.indexOf('-') + 1);

  // Sync to clog
  syncDropToClog(dropName, obtained);

  // Sync to ALL other bosses that have this same drop name
  // (e.g. Dragon pickaxe appears on KBD, Chaos Ele, Callisto etc.)
  var dropNameLower = dropName.toLowerCase();
  if (typeof BOSS_DATA !== 'undefined') {
    SPINE_DATA.forEach(function(spine) {
      if (spine.order === sourceOrder) return; // skip the source boss
      if (spine.type !== 'Boss' && spine.entryType !== 'boss') return;
      var rich = bossFor(spine);
      if (!rich || !rich.drops) return;
      var matchingDrop = rich.drops.find(function(d) {
        return d.name.toLowerCase() === dropNameLower;
      });
      if (!matchingDrop) return;
      var otherKey = spine.order + '-' + matchingDrop.name;
      if (obtained) {
        obtainedDrops[otherKey] = true;
      } else {
        delete obtainedDrops[otherKey];
      }
    });
  }

  // allDone check — use BOSS_DATA drops if available, fall back to notableDrops
  var item = SPINE_DATA.find(function(d) { return d.order === sourceOrder; });
  if (item) {
    var rich = bossFor(item);
    var drops = rich && rich.drops && rich.drops.length
      ? rich.drops
      : (item.notableDrops || []).map(function(d) { return { name: d[0] }; });
    var allDone = drops.length > 0 && drops.every(function(d) {
      return !!obtainedDrops[sourceOrder + '-' + d.name];
    });
    if (allDone) completedSet.add(sourceOrder);
    else completedSet.delete(sourceOrder);
  }

  saveToStorage();
  renderTable();
  updateProgress();
  var bossGrid = document.getElementById('bt-grid');
  if (bossGrid) {
    refreshBossCard(sourceOrder);
  } else {
    openDetail(sourceOrder);
  }
  // Refresh open modal drops tab in place
  var overlay = document.getElementById('detail-overlay');
  if (overlay && overlay.classList.contains('open') && currentDetailOrder === sourceOrder) {
    var dropsPanel = overlay.querySelector('.detail-tab-panel[data-tab="drops"]');
    if (dropsPanel) {
      var wasOnDrops = dropsPanel.classList.contains('active');
      openDetail(sourceOrder);
      if (wasOnDrops) switchDetailTab('drops');
    }
  }
}

function closeDetail(e) {
  if (e.target === document.getElementById('detail-overlay')) closeDetailBtn();
}

function closeDetailBtn() {
  document.getElementById('detail-overlay').classList.remove('open');
  currentDetailOrder = null;
}

// ============================================================
// BUILD PATH TO GOAL
// ============================================================
function buildPathTo(goalOrder) {
  const goalItem = SPINE_DATA.find(d => d.order === goalOrder);
  if (!goalItem) return;

  // ── Step 1: Recursively collect all incomplete spine items ──
  const visited = new Set();
  const needed = []; // spine orders in dependency-first order

  function collect(order) {
    if (visited.has(order)) return;
    visited.add(order);
    const item = SPINE_DATA.find(d => d.order === order);
    if (!item) return;
    // Recurse quest prereqs depth-first so deps come before the task
    if (item.questPrereqs) {
      item.questPrereqs.split(';').map(s => s.trim()).filter(Boolean).forEach(prereqName => {
        const prereqItem = SPINE_DATA.find(d => d.name.toLowerCase() === prereqName.toLowerCase());
        if (prereqItem) collect(prereqItem.order);
      });
    }
    if (!completedSet.has(order)) needed.push(order);
  }

  collect(goalOrder);
  // Stable sort by spine order (preserves dep ordering within same tier)
  needed.sort((a, b) => a - b);

  // ── Step 2: Build spine plan items ──
  const spineItems = needed.map(order => {
    const sp = SPINE_DATA.find(d => d.order === order);
    return {
      id: planUid(),
      itemType: 'existing',
      spineOrder: order,
      name: sp.name,
      type: sp.type,
      skillReqs: sp.skillReqs || '',
      location: sp.location || '',
      notes: sp.info || '',
      done: false,
      _isGoal: order === goalOrder
    };
  });

  // ── Step 3: Collect skill training tasks ──
  // For each unique skill gap across all needed items, create one training task
  // at the highest level required for that skill.
  const skillNeeds = {}; // skillLower -> { skill, level, neededFor }
  needed.forEach(order => {
    const sp = SPINE_DATA.find(d => d.order === order);
    if (!sp.skillReqs) return;
    parseSkillReqs(sp.skillReqs).forEach(req => {
      if (req.isQP) return;
      const key = req.skill.toLowerCase();
      if (['combat', 'total level'].includes(key)) return;
      const have = parseInt(playerStats[key]) || 1;
      if (have >= req.level) return; // already meets it
      if (!skillNeeds[key] || skillNeeds[key].level < req.level) {
        skillNeeds[key] = { skill: req.skill, level: req.level, neededFor: sp.name };
      }
    });
  });

  const skillItems = Object.values(skillNeeds)
    .sort((a, b) => a.skill.localeCompare(b.skill))
    .map(req => ({
      id: planUid(),
      itemType: 'custom',
      name: 'Train ' + req.skill + ' to ' + req.level,
      type: 'Activity/Goal',
      skillReqs: '',
      location: '',
      notes: 'Required for: ' + req.neededFor,
      done: false,
      _isSkillTask: true
    }));

  // Skill tasks first, then spine tasks in order
  const fullPath = skillItems.concat(spineItems);

  if (!fullPath.length) {
    alert('All prerequisites for "' + goalItem.name + '" are already complete — nothing to add!');
    return;
  }

  // ── Step 4: Show preview modal ──
  window._pendingPath = fullPath;
  showPathPreview(goalItem.name, fullPath);
}

function showPathPreview(goalName, items) {
  const overlay = document.getElementById('path-preview-overlay');
  if (!overlay) return;

  // Store goal name so tree view can use it
  window._pendingGoalName = goalName;

  document.getElementById('path-preview-title').textContent = 'Path to: ' + goalName;

  const spineCount  = items.filter(i => !i._isSkillTask).length;
  const skillCount  = items.filter(i => i._isSkillTask).length;
  const summaryEl   = document.getElementById('path-preview-summary');
  summaryEl.innerHTML =
    '<span><strong>' + items.length + '</strong> steps total</span>' +
    '<span><strong>' + spineCount + '</strong> quest/task/activity</span>' +
    (skillCount ? '<span><strong>' + skillCount + '</strong> skill training</span>' : '');

  const listEl = document.getElementById('path-preview-list');
  listEl.innerHTML = items.map((item, i) => {
    const cls = item._isSkillTask ? 'is-skill-task' : item._isGoal ? 'is-goal' : '';
    const badge = item.type
      ? '<span class="type-badge badge-' + psTypeClass(item.type) + '" style="font-size:0.7rem;padding:0.1rem 0.4rem">' + item.type + '</span>'
      : '';
    const goalTag = item._isGoal ? ' <span style="font-size:0.7rem;color:var(--gold);font-family:Cinzel,serif">&#9733; GOAL</span>' : '';
    return '<div class="path-preview-item ' + cls + '">' +
      '<span class="path-preview-num">' + (i + 1) + '</span>' +
      '<span class="path-preview-name">' + item.name + goalTag + '</span>' +
      badge +
    '</div>';
  }).join('');

  const footerEl = document.getElementById('path-preview-footer');
  if (planItems.length) {
    footerEl.innerHTML =
      '<button class="btn btn-ghost" onclick="closePathPreview()">Cancel</button>' +
      '<button class="btn btn-ghost btn-append" onclick="commitPath('+"'append'"+ ')">+ Append to Path</button>' +
      '<button class="btn btn-ghost btn-replace" onclick="commitPath('+"'replace'"+')">&#x21BA; Replace Path</button>';
  } else {
    footerEl.innerHTML =
      '<button class="btn btn-ghost" onclick="closePathPreview()">Cancel</button>' +
      '<button class="btn" onclick="commitPath('+"'replace'"+')">Add to Custom Path</button>';
  }

  overlay.classList.add('open');
}

function pathPreviewOverlayClick(e) {
  if (e.target === document.getElementById('path-preview-overlay')) closePathPreview();
}

function closePathPreview() {
  const overlay = document.getElementById('path-preview-overlay');
  if (overlay) overlay.classList.remove('open');
  window._pendingPath = null;
  window._pendingGoalName = null;
}

function commitPath(mode) {
  const newItems = window._pendingPath;
  if (!newItems) return;

  if (mode === 'replace' || !planItems.length) {
    planItems = newItems;
  } else {
    // Append — skip duplicates by spineOrder (for spine items) or name (for skill tasks)
    const existingOrders = new Set(planItems.filter(i => i.spineOrder).map(i => i.spineOrder));
    const existingNames  = new Set(planItems.map(i => i.name.toLowerCase()));
    planItems = planItems.concat(newItems.filter(i =>
      i.spineOrder ? !existingOrders.has(i.spineOrder) : !existingNames.has(i.name.toLowerCase())
    ));
  }

  savePlan();
  closePathPreview();
  closeDetailBtn();
  showPage('planner');
  renderPlanner();
  window._pendingPath = null;
}

// ─── TREE VIEW ────────────────────────────────────────────────────────────────

function openTreeViewFromPreview() {
  var goalName = window._pendingGoalName;
  if (!goalName) return;
  showTreeView(goalName);
}

function showTreeView(goalName) {
  var root = buildQuestTree(goalName, new Set());
  if (!root) return;
  document.getElementById('tree-view-title').textContent = goalName;
  document.getElementById('tree-view-subtitle').textContent = '';
  document.getElementById('tree-view-body').innerHTML = renderTreeNode(root, true, 0);
  document.getElementById('tree-view-legend').innerHTML =
    '<span><span style="color:var(--js-7)">&#x2713;</span> Completed</span>' +
    '<span><span style="color:var(--js-8)">&#x2717;</span> Incomplete</span>' +
    '<span style="opacity:0.55">Completed nodes collapsed by default &mdash; click &#x25B6; to expand</span>';
  document.getElementById('tree-view-overlay').classList.add('open');
}

// Build recursive tree. visitedPath prevents circular refs within a branch
// but allows the same quest to appear across different branches (correct).
function buildQuestTree(name, visitedPath) {
  var key = name.toLowerCase();
  if (visitedPath.has(key)) return null;
  var item = SPINE_DATA.find(function(d) { return d.name.toLowerCase() === key; });
  if (!item) return { name: name, type: null, order: -1, completed: false, children: [] };
  var completed = completedSet.has(item.order);
  var prereqNames = item.questPrereqs
    ? item.questPrereqs.split(';').map(function(s) { return s.trim(); }).filter(Boolean)
    : [];
  var newVisited = new Set(visitedPath);
  newVisited.add(key);
  var children = prereqNames
    .map(function(p) { return buildQuestTree(p, newVisited); })
    .filter(Boolean);
  // Sort: incomplete first, completed last
  children.sort(function(a, b) {
    if (a.completed === b.completed) return 0;
    return a.completed ? 1 : -1;
  });
  return { name: item.name, type: item.type, order: item.order, completed: completed, children: children };
}

function renderTreeNode(node, isRoot, depth) {
  var uid = 'tn_' + (node.order >= 0 ? node.order : 'x' + Math.floor(Math.random() * 999999));
  var hasChildren = node.children && node.children.length > 0;
  // Completed nodes with children collapse by default. Root always open.
  var startCollapsed = !isRoot && node.completed && hasChildren;

  var nodeClass = 'tree-node';
  if (isRoot) nodeClass += ' tn-root';
  nodeClass += node.completed ? ' tn-done' : ' tn-todo';

  var typeBadge = node.type
    ? '<span class="type-badge" style="font-size:0.7rem;padding:0.08rem 0.32rem;flex-shrink:0">' + node.type + '</span>'
    : '';

  var statusIcon = node.completed
    ? '<span class="tn-status tn-status-done">&#x2713;</span>'
    : '<span class="tn-status tn-status-todo">&#x2717;</span>';

  var toggleBtn = hasChildren
    ? '<button class="tn-toggle" onclick="treeToggle(\'' + uid + '\')" title="' + (startCollapsed ? 'Expand' : 'Collapse') + '">' + (startCollapsed ? '&#x25B6;' : '&#x25BC;') + '</button>'
    : '<span class="tn-toggle-spacer"></span>';

  var html = '<div class="tree-node-wrap" id="' + uid + '">';
  html += '<div class="' + nodeClass + '">';
  html += toggleBtn;
  html += statusIcon;
  html += '<span class="tn-name">' + node.name + '</span>';
  html += typeBadge;
  html += '</div>';

  if (hasChildren) {
    html += '<div class="tree-children' + (startCollapsed ? ' tree-collapsed' : '') + '" id="' + uid + '_ch">';
    for (var i = 0; i < node.children.length; i++) {
      html += renderTreeNode(node.children[i], false, depth + 1);
    }
    html += '</div>';
  }
  html += '</div>';
  return html;
}

function treeToggle(uid) {
  var ch = document.getElementById(uid + '_ch');
  var btn = document.querySelector('#' + uid + ' > .tree-node > .tn-toggle');
  if (!ch || !btn) return;
  var collapsed = ch.classList.toggle('tree-collapsed');
  btn.innerHTML = collapsed ? '&#x25B6;' : '&#x25BC;';
  btn.title = collapsed ? 'Expand' : 'Collapse';
}

function treeExpandAll() {
  document.querySelectorAll('#tree-view-body .tree-children').forEach(function(el) {
    el.classList.remove('tree-collapsed');
  });
  document.querySelectorAll('#tree-view-body .tn-toggle').forEach(function(btn) {
    btn.innerHTML = '&#x25BC;';
    btn.title = 'Collapse';
  });
}

function treeCollapseAll() {
  // Collapse everything except root's direct children (keep top level visible)
  document.querySelectorAll('#tree-view-body .tree-children .tree-children').forEach(function(el) {
    el.classList.add('tree-collapsed');
    var uid = el.id.replace('_ch', '');
    var btn = document.querySelector('#' + uid + ' > .tree-node > .tn-toggle');
    if (btn) { btn.innerHTML = '&#x25B6;'; btn.title = 'Expand'; }
  });
}

function closeTreeView() {
  var overlay = document.getElementById('tree-view-overlay');
  if (overlay) overlay.classList.remove('open');
}

function treeViewOverlayClick(e) {
  if (e.target === document.getElementById('tree-view-overlay')) closeTreeView();
}

// ============================================================
// DOWNSTREAM UNLOCKS TREE
// ============================================================

// Built lazily on first use and cached — SPINE_DATA doesn't change at runtime
var _downstreamIndex = null;

function getDownstreamIndex() {
  if (_downstreamIndex) return _downstreamIndex;
  var idx = {}; // order → [child orders that list it as a prereq]
  var nameToOrder = {};
  SPINE_DATA.forEach(function(item) {
    nameToOrder[item.name.toLowerCase().trim()] = item.order;
  });
  SPINE_DATA.forEach(function(item) {
    var prereqsRaw = (item.questPrereqs || '').trim();
    if (!prereqsRaw) return;
    prereqsRaw.split(';').forEach(function(raw) {
      raw = raw.trim();
      if (!raw) return;
      var parentOrder = nameToOrder[raw.toLowerCase()];
      if (parentOrder === undefined) return; // unresolvable freetext — skip
      if (!idx[parentOrder]) idx[parentOrder] = [];
      idx[parentOrder].push(item.order);
    });
  });
  _downstreamIndex = idx;
  return idx;
}

// Build downstream tree node.
// visitedPath: Set of orders already on THIS branch — prevents cycles.
// cameFromOrder: the parent order we arrived from, so we can exclude it from co-prereq annotation.
function buildDownstreamNode(order, cameFromOrder, visitedPath) {
  if (visitedPath.has(order)) return null; // cycle guard
  var item = SPINE_DATA.find(function(d) { return d.order === order; });
  if (!item) return null;

  var completed = completedSet.has(order);

  // Co-prereqs: other prerequisites of this node besides the one we came from
  var nameToItem = {};
  SPINE_DATA.forEach(function(d) { nameToItem[d.name.toLowerCase().trim()] = d; });

  var coPrereqs = [];
  if (item.questPrereqs) {
    item.questPrereqs.split(';').forEach(function(raw) {
      raw = raw.trim();
      if (!raw) return;
      var prereqItem = nameToItem[raw.toLowerCase()];
      var prereqOrder = prereqItem ? prereqItem.order : -1;
      if (prereqOrder === cameFromOrder) return; // this is the path we came from — exclude
      coPrereqs.push({
        name: prereqItem ? prereqItem.name : raw,
        order: prereqOrder,
        completed: prereqOrder >= 0 ? completedSet.has(prereqOrder) : false,
        resolved: prereqOrder >= 0
      });
    });
  }

  // Build children recursively
  var idx = getDownstreamIndex();
  var childOrders = idx[order] || [];
  var newVisited = new Set(visitedPath);
  newVisited.add(order);

  var children = childOrders
    .map(function(childOrder) {
      return buildDownstreamNode(childOrder, order, newVisited);
    })
    .filter(Boolean);

  // Sort: incomplete/partially-unlocked first, fully completed last
  children.sort(function(a, b) {
    if (a.completed === b.completed) return 0;
    return a.completed ? 1 : -1;
  });

  return {
    order: order,
    name: item.name,
    type: item.type,
    completed: completed,
    coPrereqs: coPrereqs,
    children: children
  };
}

function renderDownstreamNode(node, isRoot, depth) {
  var uid = 'ds_' + node.order;
  var hasChildren = node.children && node.children.length > 0;
  var startCollapsed = !isRoot && node.completed && hasChildren;

  var nodeClass = 'tree-node';
  if (isRoot) nodeClass += ' tn-root';
  nodeClass += node.completed ? ' tn-done' : ' tn-todo';

  var typeBadge = node.type
    ? '<span class="type-badge" style="font-size:0.7rem;padding:0.08rem 0.32rem;flex-shrink:0">' + node.type + '</span>'
    : '';

  var statusIcon = node.completed
    ? '<span class="tn-status tn-status-done">&#x2713;</span>'
    : '<span class="tn-status tn-status-todo">&#x2717;</span>';

  var toggleBtn = hasChildren
    ? '<button class="tn-toggle" onclick="treeToggle(\'' + uid + '\')" title="' + (startCollapsed ? 'Expand' : 'Collapse') + '">' + (startCollapsed ? '&#x25B6;' : '&#x25BC;') + '</button>'
    : '<span class="tn-toggle-spacer"></span>';

  var html = '<div class="tree-node-wrap" id="' + uid + '">';
  html += '<div class="' + nodeClass + '">';
  html += toggleBtn;
  html += statusIcon;
  html += '<span class="tn-name">' + node.name + '</span>';
  html += typeBadge;
  html += '</div>';

  // Co-prereq annotation pills (not on root, not when only 1 total prereq)
  if (!isRoot && node.coPrereqs.length > 0) {
    var MAX_PILLS = 4;
    var pills = node.coPrereqs.slice(0, MAX_PILLS).map(function(p) {
      var cls = 'tn-also-pill' + (p.completed ? ' done' : '');
      var tick = p.completed ? '✓ ' : '';
      return '<span class="' + cls + '">' + tick + p.name + '</span>';
    }).join('');
    var extra = node.coPrereqs.length - MAX_PILLS;
    if (extra > 0) {
      pills += '<span class="tn-also-pill more">+' + extra + ' more</span>';
    }
    html += '<div class="tn-also-wrap"><span class="tn-also-label">needs alongside:</span>' + pills + '</div>';
  }

  if (hasChildren) {
    html += '<div class="tree-children' + (startCollapsed ? ' tree-collapsed' : '') + '" id="' + uid + '_ch">';
    for (var i = 0; i < node.children.length; i++) {
      html += renderDownstreamNode(node.children[i], false, depth + 1);
    }
    html += '</div>';
  }

  html += '</div>';
  return html;
}

function showDownstreamTree(order) {
  var item = SPINE_DATA.find(function(d) { return d.order === order; });
  if (!item) return;

  var idx = getDownstreamIndex();
  var directCount = (idx[order] || []).length;

  if (directCount === 0) {
    // Nothing downstream — show a message in the modal rather than an empty tree
    document.getElementById('tree-view-title').textContent = item.name;
    document.getElementById('tree-view-subtitle').textContent = '';
    document.getElementById('tree-view-body').innerHTML =
      '<p style="color:var(--text-muted);font-size:0.9rem;padding:1.25rem 0;font-family:\'IM Fell English\',serif;font-style:italic;line-height:1.6">' +
      'This stands alone — nothing in the progression spine requires it as a stepping stone.' +
      '</p>';
    document.getElementById('tree-view-legend').innerHTML =
      '<span style="font-family:\'IM Fell English\',serif;font-style:italic;color:var(--text-muted)">Complete it for its own reward.</span>';
    document.getElementById('tree-view-overlay').classList.add('open');
    return;
  }

  var root = buildDownstreamNode(order, -1, new Set());
  if (!root) return;

  function countNodes(n) { return 1 + n.children.reduce(function(s, c) { return s + countNodes(c); }, 0); }
  var total = countNodes(root) - 1;

  document.getElementById('tree-view-title').textContent = item.name;
  document.getElementById('tree-view-subtitle').innerHTML =
    '<span style="font-family:\'IM Fell English\',serif;font-style:italic">Opens the path to ' + total + ' further ' + (total === 1 ? 'challenge' : 'challenges') + '</span>';
  document.getElementById('tree-view-body').innerHTML = renderDownstreamNode(root, true, 0);
  document.getElementById('tree-view-legend').innerHTML =
    '<span><span style="color:var(--js-7)">&#x2713;</span> Already conquered</span>' +
    '<span><span style="color:var(--js-8)">&#x2717;</span> Yet to be done</span>' +
    '<span style="font-family:\'IM Fell English\',serif;font-style:italic;color:var(--text-muted)">Faded names — other deeds required alongside this road</span>';
  document.getElementById('tree-view-overlay').classList.add('open');
}


function toggleRandomPanel() {
  const panel = document.getElementById('floating-rand-panel');
  const isOpening = !panel.classList.contains('open');
  closeAllOraclePanels();
  if (isOpening) {
    panel.classList.add('open');
    renderFloatingHistory();
  }
}

function closeRandomPanel() {
  document.getElementById('floating-rand-panel').classList.remove('open');
}

function getSpinPool(suggestionMode = false) {
  return SPINE_DATA.filter(item => {
    if (!psInMode(item)) return false;
    if (!randFilters.has(item.type) && !(item.type === 'Activity/Goal' && randFilters.has('Activity/Goal'))) return false;
    if (randFilters.has('incomplete') && completedSet.has(item.order)) return false;
    if (suggestionMode) {
      if (completedSet.has(item.order)) return false;
      return isAchievableNear(item);
    }
    if (randFilters.has('available')) {
      const met = meetsReqs(item);
      if (met === false) return false;
    }
    return true;
  });
}

function floatSpin(suggestionMode = false) {
  const pool = getSpinPool(suggestionMode);
  const resultEl = document.getElementById('float-spin-result');
  const idleEl = document.getElementById('float-spin-idle');

  if (!pool.length) {
    resultEl.style.display = 'none';
    idleEl.style.display = 'block';
    idleEl.textContent = suggestionMode
      ? 'No tasks found within your skill range. Add stats on My Stats page!'
      : 'No items match your filters!';
    return;
  }

  // Shuffle animation
  idleEl.style.display = 'none';
  resultEl.style.display = 'block';
  const nameEl = document.getElementById('float-spin-name');
  nameEl.classList.add('spinning');

  let ticks = 0;
  const interval = setInterval(() => {
    const rand = pool[Math.floor(Math.random() * pool.length)];
    nameEl.textContent = rand.name;
    ticks++;
    if (ticks > 15) {
      clearInterval(interval);
      nameEl.classList.remove('spinning');
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      currentSpinItem = chosen;
      showFloatResult(chosen);
      addToSpinHistory(chosen);
    }
  }, 55);
}

function showFloatResult(item) {
  document.getElementById('float-spin-name').textContent = item.name;
  document.getElementById('float-spin-order').textContent = `#${item.order}`;
  document.getElementById('float-spin-type').innerHTML =
    `<span class="type-badge badge-${psTypeClass(item.type)}">${item.type}</span>` +
    (item.bossTier ? ` <span class="boss-tier tier-${item.bossTier.toLowerCase().replace(' tier','').trim()}">${item.bossTier}</span>` : '');

  const metaEl = document.getElementById('float-spin-meta');
  const parts = [];
  if (item.location) parts.push(`📍 ${item.location}`);
  if (item.skillReqs) parts.push(`⚔ ${item.skillReqs.split(';')[0].trim()}${item.skillReqs.includes(';') ? '…' : ''}`);
  metaEl.textContent = parts.join('  ·  ');

  document.getElementById('float-spin-result').style.display = 'block';
  document.getElementById('float-spin-idle').style.display = 'none';

  // Show Build Path bar only for quest-type items (or any item with a spine order)
  const bpBar = document.getElementById('frand-buildpath-bar');
  if (bpBar) bpBar.style.display = 'block';
}

function floatBuildPath() {
  if (!currentSpinItem) return;
  closeRandomPanel();
  buildPathTo(currentSpinItem.order);
}

function floatMarkDone() {
  if (currentSpinItem) {
    completedSet.add(currentSpinItem.order);
    saveToStorage();
    updateProgress();
    renderTable();
  }
  floatSpin(false);
}

function addToSpinHistory(item) {
  spinHistory = spinHistory.filter(h => h.order !== item.order);
  spinHistory.unshift({ order: item.order, name: item.name, type: item.type });
  if (spinHistory.length > 10) spinHistory.pop();
  saveToStorage();
  renderFloatingHistory();
}

function renderFloatingHistory() {
  const list = document.getElementById('float-history-list');
  const wrap = document.getElementById('float-history-wrap');
  if (!list) return;
  if (!spinHistory.length) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';
  list.innerHTML = spinHistory.map((h, i) =>
    `<div class="float-hist-item" onclick="openDetail(${h.order}); closeRandomPanel()">
      <span class="float-hist-num">${i + 1}</span>
      <span class="float-hist-name">${h.name}</span>
      <span class="type-badge badge-${psTypeClass(h.type)}" style="font-size:0.7rem;padding:0.1rem 0.4rem">${h.type}</span>
    </div>`
  ).join('');
}

function clearSpinHistory() {
  spinHistory = [];
  currentSpinItem = null;
  saveToStorage();
  document.getElementById('float-spin-result').style.display = 'none';
  document.getElementById('float-spin-idle').style.display = 'block';
  document.getElementById('float-spin-idle').textContent = 'Press a button to receive your task…';
  const bpBar = document.getElementById('frand-buildpath-bar');
  if (bpBar) bpBar.style.display = 'none';
  renderFloatingHistory();
}

function toggleRandFilter(f) {
  if (randFilters.has(f)) {
    randFilters.delete(f);
  } else {
    randFilters.add(f);
  }
  // Update chips inside floating panel
  document.querySelectorAll(`[data-rfilter="${f}"]`).forEach(el => {
    el.classList.toggle('active', randFilters.has(f));
  });
}

// ============================================================
// CLOSE ALL ORACLES HELPER
// ============================================================
function closeAllOraclePanels() {
  document.getElementById('floating-rand-panel').classList.remove('open');
  document.getElementById('combat-oracle-panel').classList.remove('open');
  document.getElementById('clog-oracle-panel').classList.remove('open');
}

// ============================================================
// ORACLE LAUNCHER
// ============================================================
var oracleLauncherOpen = false;

function toggleOracleLauncher() {
  oracleLauncherOpen = !oracleLauncherOpen;
  var launcher = document.getElementById('oracle-launcher');
  launcher.classList.toggle('open', oracleLauncherOpen);

  if (!oracleLauncherOpen) {
    collapseOracleTriggers();
    closeAllOraclePanels();
    return;
  }

  var ids = ['trigger-task', 'trigger-combat', 'trigger-clog'];
  ids.forEach(function(id, i) {
    var el = document.getElementById(id);
    el.style.transition = 'none';
    el.classList.remove('oracle-visible');
    void el.offsetWidth;
    el.style.transition = '';
    setTimeout(function() {
      el.classList.add('oracle-visible');
    }, i * 60);
  });

  setTimeout(function() {
    document.addEventListener('click', outsideOracleLauncherHandler);
  }, 0);
}

function outsideOracleLauncherHandler(e) {
  var launcher = document.getElementById('oracle-launcher');
  var t = document.getElementById('trigger-task');
  var c = document.getElementById('trigger-combat');
  var g = document.getElementById('trigger-clog');
  var panels = [
    document.getElementById('floating-rand-panel'),
    document.getElementById('combat-oracle-panel'),
    document.getElementById('clog-oracle-panel')
  ];
  var clickedInside = [launcher, t, c, g].some(function(el) { return el && el.contains(e.target); }) ||
    panels.some(function(p) { return p && p.contains(e.target); });
  if (!clickedInside) {
    collapseOracleLauncher();
  }
}

function collapseOracleLauncher() {
  oracleLauncherOpen = false;
  document.getElementById('oracle-launcher').classList.remove('open');
  collapseOracleTriggers();
  closeAllOraclePanels();
  document.removeEventListener('click', outsideOracleLauncherHandler);
}

function collapseOracleTriggers() {
  ['trigger-task','trigger-combat','trigger-clog'].forEach(function(id) {
    document.getElementById(id).classList.remove('oracle-visible');
  });
}

// ============================================================
// COMBAT ORACLE
// ============================================================
function toggleCombatPanel() {
  var panel = document.getElementById('combat-oracle-panel');
  var isOpening = !panel.classList.contains('open');
  closeAllOraclePanels();
  if (isOpening) {
    panel.classList.add('open');
    renderCombatHistory();
  }
}

function closeCombatPanel() {
  document.getElementById('combat-oracle-panel').classList.remove('open');
}

function toggleCAFilter(f) {
  psTrack('ca_filter', { filter: String(f) });
  if (caFilters.has(f)) {
    caFilters.delete(f);
  } else {
    caFilters.add(f);
  }
  document.querySelectorAll('[data-cafilter="' + f + '"]').forEach(function(el) {
    el.classList.toggle('active', caFilters.has(f));
  });
}

function getCAPool(suggest) {
  if (typeof CA_DATA === 'undefined') return [];
  return CA_DATA.filter(function(ca) {
    if (!caFilters.has(ca.tier)) return false;
    if (caFilters.has('ca-incomplete') && caCompleted[ca.id]) return false;
    if (suggest && caCompleted[ca.id]) return false;
    return true;
  });
}

function getCAPoolSuggested() {
  if (typeof CA_DATA === 'undefined') return [];
  var tierOrder = ['Easy','Medium','Hard','Elite','Master','Grandmaster'];
  for (var i = 0; i < tierOrder.length; i++) {
    var tier = tierOrder[i];
    if (!caFilters.has(tier)) continue;
    var pool = CA_DATA.filter(function(ca) {
      return ca.tier === tier && !caCompleted[ca.id];
    });
    if (pool.length) return pool;
  }
  return getCAPool(true);
}

function combatSpin(suggest) {
  var pool = suggest ? getCAPoolSuggested() : getCAPool(false);
  var resultEl = document.getElementById('combat-spin-result');
  var idleEl   = document.getElementById('combat-spin-idle');

  if (!pool.length) {
    resultEl.style.display = 'none';
    idleEl.style.display = 'block';
    idleEl.textContent = suggest
      ? 'No incomplete tasks found. Try a higher tier!'
      : 'No tasks match your filters!';
    return;
  }

  idleEl.style.display = 'none';
  resultEl.style.display = 'block';
  var nameEl = document.getElementById('combat-spin-name');
  nameEl.classList.add('spinning');

  var ticks = 0;
  var interval = setInterval(function() {
    nameEl.textContent = pool[Math.floor(Math.random() * pool.length)].name;
    ticks++;
    if (ticks > 15) {
      clearInterval(interval);
      nameEl.classList.remove('spinning');
      var chosen = pool[Math.floor(Math.random() * pool.length)];
      currentCombatItem = chosen;
      showCombatResult(chosen);
      addToCombatHistory(chosen);
    }
  }, 55);
}

function showCombatResult(ca) {
  document.getElementById('combat-spin-name').textContent = ca.name;
  var tierKey = ca.tier.toLowerCase().replace(' ','');
  document.getElementById('combat-spin-badges').innerHTML =
    '<span class="ca-tier-badge ca-tier-' + tierKey + '">' + ca.tier + '</span>' +
    '<span class="ca-type-badge">' + ca.type + '</span>' +
    (caCompleted[ca.id] ? ' <span style="color:var(--green-light);font-size:0.7rem">✓ Done</span>' : '');
  document.getElementById('combat-spin-boss').textContent = '👹 ' + ca.boss;
  document.getElementById('combat-spin-desc').textContent = ca.description;
  document.getElementById('combat-spin-result').style.display = 'block';
  document.getElementById('combat-spin-idle').style.display = 'none';
}

function combatMarkDone() {
  if (currentCombatItem) {
    caCompleted[currentCombatItem.id] = true;
    // Same wrong-key bug as the plugin sync path — this must use the same
    // key loadCaStorage() reads ('osrs_ca_completed'), not 'ps_ca_completed'.
    if (typeof saveCaStorage === 'function') saveCaStorage();
  }
  combatSpin(false);
}

function addToCombatHistory(ca) {
  combatHistory = combatHistory.filter(function(h) { return h.id !== ca.id; });
  combatHistory.unshift({ id: ca.id, name: ca.name, tier: ca.tier });
  if (combatHistory.length > 10) combatHistory.pop();
  renderCombatHistory();
}

function renderCombatHistory() {
  var list = document.getElementById('combat-history-list');
  var wrap = document.getElementById('combat-history-wrap');
  if (!list) return;
  if (!combatHistory.length) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';
  list.innerHTML = combatHistory.map(function(h, i) {
    var tierKey = h.tier.toLowerCase().replace(' ','');
    return '<div class="float-hist-item">' +
      '<span class="float-hist-num">' + (i + 1) + '</span>' +
      '<span class="float-hist-name">' + h.name + '</span>' +
      '<span class="ca-tier-badge ca-tier-' + tierKey + '" style="font-size:0.7rem;padding:0.08rem 0.35rem">' + h.tier + '</span>' +
      '</div>';
  }).join('');
}

function clearCombatHistory() {
  combatHistory = [];
  currentCombatItem = null;
  document.getElementById('combat-spin-result').style.display = 'none';
  document.getElementById('combat-spin-idle').style.display = 'block';
  document.getElementById('combat-spin-idle').textContent = 'Press a button to receive your task…';
  renderCombatHistory();
}

// ============================================================
// COLLECTION ORACLE
// ============================================================
function toggleClogOraclePanel() {
  var panel = document.getElementById('clog-oracle-panel');
  var isOpening = !panel.classList.contains('open');
  closeAllOraclePanels();
  if (isOpening) {
    panel.classList.add('open');
    renderClogOracleHistory();
  }
}

function closeClogOraclePanel() {
  document.getElementById('clog-oracle-panel').classList.remove('open');
}

function toggleClogOracleFilter(f) {
  if (clogOracleFilters.has(f)) {
    clogOracleFilters.delete(f);
  } else {
    clogOracleFilters.add(f);
  }
  document.querySelectorAll('[data-clogfilter="' + f + '"]').forEach(function(el) {
    el.classList.toggle('active', clogOracleFilters.has(f));
  });
}

function getClogOraclePool(suggest) {
  if (!window.CLOG_DATA) return [];
  return CLOG_DATA.filter(function(item) {
    if (!clogOracleFilters.has(item.category)) return false;
    if (clogOracleFilters.has('clog-missing') && isObtained(item.name)) return false;
    if (suggest && isObtained(item.name)) return false;
    return true;
  });
}

function getClogOraclePoolSuggested() {
  if (!window.CLOG_DATA) return [];
  var sourceTotals = {};
  var sourceGot = {};
  CLOG_DATA.forEach(function(item) {
    if (!clogOracleFilters.has(item.category)) return;
    if (!sourceTotals[item.source]) { sourceTotals[item.source] = 0; sourceGot[item.source] = 0; }
    sourceTotals[item.source]++;
    if (isObtained(item.name)) sourceGot[item.source]++;
  });
  var best = null, bestPct = -1;
  Object.keys(sourceTotals).forEach(function(src) {
    var pct = sourceTotals[src] > 0 ? sourceGot[src] / sourceTotals[src] : 0;
    if (pct < 1 && pct > bestPct) { bestPct = pct; best = src; }
  });
  if (!best) return getClogOraclePool(true);
  return CLOG_DATA.filter(function(item) {
    return item.source === best && !isObtained(item.name);
  });
}

function clogOracleSpin(suggest) {
  psTrack('clog_oracle_spin', { mode: suggest ? 'suggested' : 'random' });
  var pool = suggest ? getClogOraclePoolSuggested() : getClogOraclePool(false);
  var resultEl = document.getElementById('clog-oracle-result');
  var idleEl   = document.getElementById('clog-oracle-idle');

  if (!pool.length) {
    resultEl.style.display = 'none';
    idleEl.style.display = 'block';
    idleEl.textContent = suggest
      ? 'No missing items found — you might be done!'
      : 'No items match your filters!';
    return;
  }

  idleEl.style.display = 'none';
  resultEl.style.display = 'block';
  var nameEl = document.getElementById('clog-oracle-name');
  nameEl.classList.add('spinning');

  var ticks = 0;
  var interval = setInterval(function() {
    nameEl.textContent = pool[Math.floor(Math.random() * pool.length)].name;
    ticks++;
    if (ticks > 15) {
      clearInterval(interval);
      nameEl.classList.remove('spinning');
      var chosen = pool[Math.floor(Math.random() * pool.length)];
      currentClogOracleItem = chosen;
      showClogOracleResult(chosen);
      addToClogOracleHistory(chosen);
    }
  }, 55);
}

function showClogOracleResult(item) {
  document.getElementById('clog-oracle-name').textContent = item.name;
  document.getElementById('clog-oracle-source').textContent = '📍 ' + item.source;
  var srcItems = CLOG_DATA.filter(function(i) { return i.source === item.source; });
  var got = srcItems.filter(function(i) { return isObtained(i.name); }).length;
  var total = srcItems.length;
  var pct = total > 0 ? Math.round(got / total * 100) : 0;
  document.getElementById('clog-oracle-progress').innerHTML =
    '<span>' + got + '</span>/' + total + ' obtained from this source (' + pct + '%)' +
    (isObtained(item.name) ? ' <span style="color:var(--green-light)">✓ Already obtained</span>' : '');
  document.getElementById('clog-oracle-result').style.display = 'block';
  document.getElementById('clog-oracle-idle').style.display = 'none';
}

function clogOracleMarkObtained() {
  if (currentClogOracleItem) {
    var key = currentClogOracleItem.name.toLowerCase();
    clogObtained[key] = true;
    saveClogObtained();
    // Same boss-page desync bug as the plugin sync path — without this,
    // an item marked obtained here never shows as unlocked on Bosses.
    if (typeof syncClogToBossDrops === 'function') syncClogToBossDrops(currentClogOracleItem.name, true);
    if (document.getElementById('page-clog') && document.getElementById('page-clog').classList.contains('active')) {
      renderClogMain();
      renderClogSidebar();
      updateClogSummary();
    }
  }
  clogOracleSpin(false);
}

function addToClogOracleHistory(item) {
  clogOracleHistory = clogOracleHistory.filter(function(h) { return h.name !== item.name; });
  clogOracleHistory.unshift({ name: item.name, source: item.source });
  if (clogOracleHistory.length > 10) clogOracleHistory.pop();
  renderClogOracleHistory();
}

function renderClogOracleHistory() {
  var list = document.getElementById('clog-oracle-history-list');
  var wrap = document.getElementById('clog-oracle-history-wrap');
  if (!list) return;
  if (!clogOracleHistory.length) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';
  list.innerHTML = clogOracleHistory.map(function(h, i) {
    return '<div class="float-hist-item">' +
      '<span class="float-hist-num">' + (i + 1) + '</span>' +
      '<span class="float-hist-name">' + h.name + '</span>' +
      '<span style="font-size:0.7rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:80px">' + h.source + '</span>' +
      '</div>';
  }).join('');
}

function clearClogOracleHistory() {
  clogOracleHistory = [];
  currentClogOracleItem = null;
  document.getElementById('clog-oracle-result').style.display = 'none';
  document.getElementById('clog-oracle-idle').style.display = 'block';
  document.getElementById('clog-oracle-idle').textContent = 'Press a button to receive your task…';
  renderClogOracleHistory();
}
function buildSkillsGrid() {
  const grid = document.getElementById('skills-grid');
  if (!grid) return;
  grid.innerHTML = SKILLS.map(s =>
    `<div class="skill-input-row">
      <span class="skill-name-lbl">${s.name}</span>
      <div class="skill-mob-top">
        <img class="skill-icon" src="${s.icon}" alt="${s.name}" title="${s.name}" onerror="this.style.display='none'">
        <div class="skill-level-wrap">
          <input class="skill-level-input" type="number" min="1" max="99"
            id="skill-${s.name.toLowerCase()}"
            value="${playerStats[s.name.toLowerCase()] || ''}"
            placeholder="–">
          <span class="skill-level-max">/99</span>
        </div>
      </div>
    </div>`
  ).join('');
  const qpInput = document.getElementById('qp-input');
  if (qpInput) qpInput.value = playerQP || '';
  psRenderSkillXP();
}

function syncSkillsGridFromStats() {
  SKILLS.forEach(s => {
    const el = document.getElementById(`skill-${s.name.toLowerCase()}`);
    if (el) el.value = playerStats[s.name.toLowerCase()] || '';
  });
  const qpInput = document.getElementById('qp-input');
  if (qpInput) qpInput.value = playerQP || '';
  psRenderSkillXP();
}

function saveStats() {
  SKILLS.forEach(s => {
    const el = document.getElementById(`skill-${s.name.toLowerCase()}`);
    if (el && el.value) playerStats[s.name.toLowerCase()] = Math.min(99, Math.max(1, parseInt(el.value) || 1));
  });
  const qpInput = document.getElementById('qp-input');
  if (qpInput) playerQP = parseInt(qpInput.value) || 0;
  SPINE_DATA.forEach(item => {
    if (isAutoAchievable(item) && !completedSet.has(item.order)) completedSet.add(item.order);
  });
  saveToStorage();
  renderTable();
  updateProgress();
  updateCombatDisplay();
  const msg = document.getElementById('stats-saved-msg');
  msg.style.display = 'inline';
  setTimeout(() => msg.style.display = 'none', 2000);
}

function updateCombatDisplay() {
  const combatEl = document.getElementById('combat-level-display');
  const totalEl = document.getElementById('total-level-display');
  if (combatEl) combatEl.textContent = getCombatLevel();
  if (totalEl) totalEl.textContent = getTotalLevel();
  renderDashboard();
}

// ============================================================
// XP, HISCORE RANKS & PROGRESSION HISTORY
// ============================================================
// XP and ranks come from the hiscores lookup; the plugin's exact XP (players.xp) wins when
// present, because it also covers skills too low to be ranked. Saved in 'osrs_spine_xp'.
// History lives in Supabase (filled by database triggers and the hiscores-snapshot function):
//   player_daily     one row per player per UTC day: xp, totals, quests/diaries/CAs/clog counts
//   progress_events  first time each quest / diary tier / combat task / clog item / 99 was seen
var PS_XP_TABLE = (function() {
  var t = [0], pts = 0;
  for (var l = 1; l < 99; l++) { pts += Math.floor(l + 300 * Math.pow(2, l / 7)); t.push(Math.floor(pts / 4)); }
  return t; // t[level-1] = XP needed for that level
})();
function psLevelFromXp(xp) {
  var lv = 1;
  for (var i = 1; i < PS_XP_TABLE.length; i++) { if (xp >= PS_XP_TABLE[i]) lv = i + 1; else break; }
  return lv;
}
function psFmtXp(n) {
  if (n == null || isNaN(n)) return '—';
  if (n >= 1e9) return (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B';
  if (n >= 1e7) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
  if (n >= 1e4) return Math.round(n / 1e3) + 'k';
  return Math.round(n).toLocaleString();
}
function psNameKey(n) { return String(n || '').trim().toLowerCase().replace(/[ _-]+/g, ' '); }

var playerXP = {}, playerRanks = {}, playerActivities = [], playerXPSource = '';
(function psLoadXP() {
  try {
    var o = JSON.parse(localStorage.getItem('osrs_spine_xp') || 'null');
    if (o) { playerXP = o.xp || {}; playerRanks = o.ranks || {}; playerActivities = o.activities || []; playerXPSource = o.source || ''; }
  } catch (e) {}
})();
function psSaveXP() {
  try {
    localStorage.setItem('osrs_spine_xp', JSON.stringify({ xp: playerXP, ranks: playerRanks,
      activities: playerActivities, source: playerXPSource, ts: Date.now() }));
  } catch (e) {}
}
// Hiscore activities that are not bosses (bosses already feed the KC tracker)
var PS_MISC_ACTIVITY = /clue|league|bounty|last man|lms|soul wars|rifts|colosseum|pvp|deadman|collections logged/i;
function psSetXPFromHiscores(data) {
  playerXP = {}; playerRanks = {}; playerActivities = [];
  (data.skills || []).forEach(function(s) {
    var key = String(s.name || '').toLowerCase();
    if (!key) return;
    if (typeof s.rank === 'number' && s.rank > 0) playerRanks[key] = s.rank;
    if (key === 'overall') { if (s.xp > 0) playerXP.overall = s.xp; return; }
    if (typeof s.xp === 'number' && s.xp >= 0) playerXP[key] = s.xp;
  });
  (data.activities || []).forEach(function(a) {
    if (a.score > 0 && PS_MISC_ACTIVITY.test(a.name)) playerActivities.push({ name: a.name, score: a.score, rank: a.rank });
  });
  playerXPSource = 'hiscores';
  psSaveXP();
}
// Plugin XP is exact for every skill. Levels follow it too (fills skills hiscores leave unranked).
function psSetXPFromPlugin(xp) {
  if (!xp || typeof xp !== 'object') return;
  var total = 0;
  Object.keys(xp).forEach(function(name) {
    var key = name.toLowerCase(), v = +xp[name];
    if (!(v >= 0)) return;
    v = Math.max(v, playerXP[key] || 0);   // XP never drops: whichever source is newer has more
    playerXP[key] = v; total += v;
    var lv = psLevelFromXp(v);
    if (!playerStats[key] || playerStats[key] < lv) playerStats[key] = lv;
  });
  if (total) playerXP.overall = Math.max(total, playerXP.overall || 0);
  playerXPSource = 'plugin';
  psSaveXP();
}
function psTotalXP() {
  if (playerXP.overall) return playerXP.overall;
  var t = 0; SKILLS.forEach(function(s) { t += playerXP[s.name.toLowerCase()] || 0; });
  return t || null;
}
// Fire-and-forget: asks the server to save today's hiscores snapshot for this name
// (once per name per day; a plugin snapshot for the same day takes priority).
function psSnapshotHiscores(rsn) {
  try {
    fetch(PROGRESSSCAPE_SUPABASE_URL + '/functions/v1/hiscores-snapshot?player=' + encodeURIComponent(rsn), {
      headers: { apikey: PROGRESSSCAPE_SUPABASE_KEY, Authorization: 'Bearer ' + PROGRESSSCAPE_SUPABASE_KEY }
    }).catch(function() {});
  } catch (e) {}
}

// ── My Stats: XP + rank under each skill, totals, other hiscores ─────────
function psRenderSkillXP() {
  SKILLS.forEach(function(s) {
    var key = s.name.toLowerCase();
    var input = document.getElementById('skill-' + key);
    if (!input) return;
    var row = input.closest('.skill-input-row');
    var el = row && row.querySelector('.skill-xp');
    if (row && !el) { el = document.createElement('div'); el.className = 'skill-xp'; row.appendChild(el); }
    if (!el) return;
    var xp = playerXP[key], rank = playerRanks[key];
    if (xp == null) { el.textContent = ''; el.removeAttribute('title'); return; }
    var lv = psLevelFromXp(xp);
    el.innerHTML = psFmtXp(xp) + ' xp' + (rank ? ' <span class="skill-rank">#' + rank.toLocaleString() + '</span>' : '');
    var tip = s.name + ': ' + Math.floor(xp).toLocaleString() + ' xp';
    if (lv < 99) tip += ' — ' + (PS_XP_TABLE[lv] - xp).toLocaleString() + ' xp to level ' + (lv + 1);
    else if (xp < 200000000) tip += ' — ' + (200000000 - xp).toLocaleString() + ' xp to 200M';
    tip += rank ? ' — rank ' + rank.toLocaleString() : ' — unranked';
    el.title = tip;
  });
  var tx = document.getElementById('total-xp-display');
  if (tx) { var t = psTotalXP(); tx.textContent = t ? psFmtXp(t) : '—'; tx.title = t ? Math.floor(t).toLocaleString() + ' xp' : ''; }
  var rk = document.getElementById('overall-rank-display');
  if (rk) rk.textContent = playerRanks.overall ? '#' + playerRanks.overall.toLocaleString() : '—';
  var wrap = document.getElementById('ps-hiscores-wrap');
  if (wrap) {
    if (!playerActivities.length) { wrap.style.display = 'none'; return; }
    wrap.style.display = '';
    var list = document.getElementById('ps-hiscores');
    if (list) list.innerHTML = playerActivities.map(function(a) {
      return '<div class="ps-hs-row"><span class="ps-hs-name">' + _psEsc(a.name) + '</span><span class="ps-hs-score">' +
        a.score.toLocaleString() + '</span><span class="ps-hs-rank">' + (a.rank > 0 ? '#' + a.rank.toLocaleString() : '') + '</span></div>';
    }).join('');
  }
}
function _psEsc(s) { return String(s).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

// ── History ──────────────────────────────────────────────────────────────
async function psSupabaseList(path) {
  try {
    var ctl = new AbortController(), tm = setTimeout(function() { ctl.abort(); }, PROGRESSSCAPE_TIMEOUT_MS);
    var r = await fetch(PROGRESSSCAPE_SUPABASE_URL + '/rest/v1/' + path, { signal: ctl.signal,
      headers: { apikey: PROGRESSSCAPE_SUPABASE_KEY, Authorization: 'Bearer ' + PROGRESSSCAPE_SUPABASE_KEY, Accept: 'application/json' } });
    clearTimeout(tm);
    if (!r.ok) return null;
    var rows = await r.json();
    return Array.isArray(rows) ? rows : null;
  } catch (e) { return null; }
}
async function psFetchHistory(rsn) {
  var k = encodeURIComponent(psNameKey(rsn));
  var res = await Promise.all([
    psSupabaseList('player_daily?name_key=eq.' + k + '&select=day,source,xp,total_level,total_xp,quests,diaries,cas,clog&order=day.desc&limit=1000'),
    psSupabaseList('progress_events?name_key=eq.' + k + '&select=*&order=at.desc&limit=1000')
  ]);
  return { days: res[0] ? res[0].reverse() : null, events: res[1] };
}
var PS_HIST_METRICS = [['total_xp', 'Total XP'], ['total_level', 'Total level'], ['quests', 'Quests, miniquests and RFD parts'],
  ['diaries', 'Diary tiers'], ['cas', 'Combat tasks'], ['clog', 'Collection log']];
var _psHist = {};   // per container: { data, metric, range }
function psHistValue(row, metric) {
  if (metric.indexOf('xp:') === 0) { var v = row.xp && row.xp[metric.slice(3)]; return v == null ? null : +v; }
  return row[metric] == null ? null : +row[metric];
}
function psRenderHistory(elId, rsn) {
  var el = document.getElementById(elId);
  if (!el) return;
  if (!rsn) { el.innerHTML = '<p class="ps-hist-empty">Look up your username to see your progress history.</p>'; return; }
  el.innerHTML = '<p class="ps-hist-empty">Loading history for ' + _psEsc(rsn) + '…</p>';
  psFetchHistory(rsn).then(function(h) {
    if (!h.days && !h.events) { el.innerHTML = '<p class="ps-hist-empty">Couldn\'t load history right now.</p>'; return; }
    _psHist[elId] = { rsn: rsn, days: h.days || [], events: h.events || [], metric: 'total_xp', range: 90 };
    psDrawHistory(elId);
  });
}
function psHistSet(elId, k, v) { if (_psHist[elId]) { _psHist[elId][k] = v; psDrawHistory(elId); } }
function psDrawHistory(elId) {
  var el = document.getElementById(elId), st = _psHist[elId];
  if (!el || !st) return;
  var days = st.days, events = st.events;
  var share = (location.href.replace(/[^/]*$/, '')) + 'history.html?rsn=' + encodeURIComponent(st.rsn);
  var head = '<div class="ps-hist-share"><span>Shareable page:</span> <a href="' + share + '" target="_blank" rel="noopener">' +
    _psEsc(share.replace(/^https?:\/\//, '')) + '</a> <button class="btn btn-ghost ps-hist-copy" onclick="navigator.clipboard && navigator.clipboard.writeText(\'' +
    share.replace(/'/g, "\\'") + '\');this.textContent=\'Copied\'">Copy</button></div>';
  if (!days.length && !events.length) {
    el.innerHTML = head + '<p class="ps-hist-empty">No history saved for ' + _psEsc(st.rsn) + ' yet. It starts from the first plugin sync ' +
      'or hiscores lookup after this update (one snapshot per day), so check back tomorrow.</p>';
    return;
  }
  // ── gains
  var last = days[days.length - 1];
  function back(n) {
    var cut = new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), r = null;
    days.forEach(function(d) { if (d.day <= cut) r = d; });
    return r || days[0];
  }
  function gain(a, b, f) { var x = psHistValue(a, f), y = psHistValue(b, f); return x != null && y != null ? x - y : null; }
  function gainCard(label, n) {
    var b = back(n);
    if (!last || !b || b === last) return '';
    var gx = gain(last, b, 'total_xp'), gl = gain(last, b, 'total_level'), gq = gain(last, b, 'quests');
    var bits = [];
    if (gx) bits.push('+' + psFmtXp(gx) + ' xp'); if (gl) bits.push('+' + gl + ' levels'); if (gq) bits.push('+' + gq + ' quests');
    return '<div class="ps-hist-gain"><div class="ps-hist-gain-l">' + label + '</div><div class="ps-hist-gain-v">' + (bits.join(' · ') || 'no change') + '</div></div>';
  }
  // drop a card that says the same as the shorter one (e.g. history shorter than 30 days)
  var gains = '', prevV = null;
  [['Last 7 days', 7], ['Last 30 days', 30], ['All tracked', 99999]].forEach(function(g) {
    var c = gainCard(g[0], g[1]), v = c.replace(/^.*gain-v">/, '');
    if (c && v !== prevV) gains += c;
    if (c) prevV = v;
  });
  // ── chart
  var opts = PS_HIST_METRICS.map(function(m) { return '<option value="' + m[0] + '"' + (st.metric === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') +
    '<optgroup label="Skill XP">' + SKILLS.map(function(s) {
      var v = 'xp:' + s.name; return '<option value="' + v + '"' + (st.metric === v ? ' selected' : '') + '>' + s.name + '</option>'; }).join('') + '</optgroup>';
  var ranges = [[30, '30d'], [90, '90d'], [365, '1y'], [0, 'All']].map(function(r) {
    return '<button class="chip' + (st.range === r[0] ? ' active' : '') + '" onclick="psHistSet(\'' + elId + '\',\'range\',' + r[0] + ')">' + r[1] + '</button>'; }).join('');
  var cut = st.range ? new Date(Date.now() - st.range * 864e5).toISOString().slice(0, 10) : '';
  var pts = days.filter(function(d) { return !cut || d.day >= cut; })
    .map(function(d) { return { day: d.day, v: psHistValue(d, st.metric), src: d.source }; })
    .filter(function(p) { return p.v != null; });
  var chart;
  if (pts.length < 2) {
    chart = '<p class="ps-hist-empty">' + (pts.length ? 'One snapshot so far — the graph appears after your second day.' : 'No data for this in the selected range.') + '</p>';
  } else {
    var W = 640, H = 200, L = 52, R = 10, T = 10, B = 24;
    var t0 = Date.parse(pts[0].day), t1 = Date.parse(pts[pts.length - 1].day);
    var vmin = Math.min.apply(null, pts.map(function(p) { return p.v; })), vmax = Math.max.apply(null, pts.map(function(p) { return p.v; }));
    if (vmax === vmin) { vmax += 1; vmin = Math.max(0, vmin - 1); }
    var X = function(t) { return L + (t - t0) / Math.max(1, t1 - t0) * (W - L - R); };
    var Y = function(v) { return T + (1 - (v - vmin) / (vmax - vmin)) * (H - T - B); };
    var isXp = st.metric === 'total_xp' || st.metric.indexOf('xp:') === 0;
    var fmt = function(v) { return isXp ? psFmtXp(v) : Math.round(v).toLocaleString(); };
    var line = pts.map(function(p) { return X(Date.parse(p.day)).toFixed(1) + ',' + Y(p.v).toFixed(1); }).join(' ');
    var dots = pts.map(function(p) {
      return '<circle cx="' + X(Date.parse(p.day)).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="3"><title>' + p.day + ': ' +
        (isXp ? Math.round(p.v).toLocaleString() : p.v) + (p.src === 'hiscores' ? ' (hiscores)' : '') + '</title></circle>'; }).join('');
    chart = '<svg class="ps-hist-chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Progress graph">' +
      '<line x1="' + L + '" y1="' + Y(vmax) + '" x2="' + (W - R) + '" y2="' + Y(vmax) + '" class="ps-hist-grid"/>' +
      '<line x1="' + L + '" y1="' + Y(vmin) + '" x2="' + (W - R) + '" y2="' + Y(vmin) + '" class="ps-hist-grid"/>' +
      '<text x="' + (L - 6) + '" y="' + (Y(vmax) + 4) + '" text-anchor="end">' + fmt(vmax) + '</text>' +
      '<text x="' + (L - 6) + '" y="' + (Y(vmin) + 4) + '" text-anchor="end">' + fmt(vmin) + '</text>' +
      '<text x="' + L + '" y="' + (H - 6) + '">' + pts[0].day + '</text>' +
      '<text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">' + pts[pts.length - 1].day + '</text>' +
      '<polyline points="' + line + '" class="ps-hist-line"/>' + dots + '</svg>';
  }
  // ── timeline (grouped by local date)
  var KIND = { quest: 'Quest', diary: 'Diary', ca: 'Combat task', clog: 'Collection log', level: 'Level', kc: 'Kill count' };
  var byDay = {}, order = [];
  var dFmt = function(t) { return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); };
  events.forEach(function(e) {
    // e.since = the sync before this one. When that was days earlier we only know it happened in between.
    var d = dFmt(e.at);
    if (e.since && Date.parse(e.at) - Date.parse(e.since) > 36 * 36e5) d = dFmt(e.since) + ' – ' + d;
    else if (e.baseline) d = 'By ' + d;
    if (!byDay[d]) { byDay[d] = []; order.push(d); }
    byDay[d].push(e);
  });
  var shown = st.allDays ? order : order.slice(0, 20);
  var timeline = shown.map(function(d) {
    var evs = byDay[d], clog = evs.filter(function(e) { return e.kind === 'clog'; });
    var items = evs.filter(function(e) { return e.kind !== 'clog'; }).map(function(e) {
      return '<li class="ps-ev ps-ev-' + e.kind + '"><span class="ps-ev-k">' + (KIND[e.kind] || e.kind) + '</span> ' + _psEsc(e.name) + (e.kind === 'kc' ? ' kills' : '') + '</li>'; });
    if (clog.length) items.push('<li class="ps-ev ps-ev-clog"><span class="ps-ev-k">Collection log</span> ' +
      (clog.length === 1 ? '' : clog.length + ' new: ') + clog.map(function(e) { return _psEsc(e.name); }).join(', ') + '</li>');
    return '<div class="ps-hist-day"><div class="ps-hist-date">' + d + '</div><ul>' + items.join('') + '</ul></div>';
  }).join('');
  if (!timeline) timeline = '<p class="ps-hist-empty">No completions logged yet. New quests, diaries, combat tasks, collection log items, boss kill milestones and 99s ' +
    'appear here from your second plugin sync after this update.</p>';
  else if (!st.allDays && order.length > 20) timeline += '<button class="btn btn-ghost" onclick="psHistSet(\'' + elId + '\',\'allDays\',true)">Show all ' + order.length + ' days</button>';

  el.innerHTML = head +
    (gains ? '<div class="ps-hist-gains">' + gains + '</div>' : '') +
    (typeof psRecapHtml === 'function' ? psRecapHtml(elId, st) : '') +
    '<div class="ps-hist-controls"><select onchange="psHistSet(\'' + elId + '\',\'metric\',this.value)">' + opts + '</select>' +
    '<div class="ps-hist-ranges">' + ranges + '</div></div>' + chart +
    '<div class="ps-hist-sub">Timeline</div>' + timeline +
    '<p class="ps-hist-note">One snapshot per day (UTC) from the plugin, or from the official hiscores for players without it.</p>';
}

function renderDashboardWhenReady() {
  setTimeout(function() {
    if (typeof caCompleted !== 'undefined') renderDashboard();
  }, 50);
}

function renderDashboard() {
  if (typeof caCompleted === 'undefined') return renderDashboardWhenReady();
  const dash = document.getElementById('account-dashboard');
  if (!dash || typeof SPINE_DATA === 'undefined') return;

  // ── MILESTONE BADGES ────────────────────────────────────────
  (function renderMilestones() {
    const wrap = document.getElementById('dash-milestones-wrap');
    const container = document.getElementById('dash-milestones');
    if (!wrap || !container) return;

    // Pre-compute data the badge conditions need
    const levels = SKILLS.map(s => parseInt(playerStats[s.name.toLowerCase()]) || 1);
    const ninetyNines = SKILLS.filter(s => (parseInt(playerStats[s.name.toLowerCase()]) || 1) >= 99);
    const _qc = psQuestCount(completedSet), totalQuests = _qc.total, doneQuests = _qc.done;
    const allDiaries  = SPINE_DATA.filter(i => i.type === 'Diary');
    const doneDiaryOrders = new Set(allDiaries.filter(i => completedSet.has(i.order)).map(i => i.order));
    const cb = getCombatLevel();

    const tierDone = tier => allDiaries
      .filter(i => i.name.startsWith(tier + ' '))
      .every(i => doneDiaryOrders.has(i.order));

    // CA points for badge conditions
    const _caPoints = (typeof CA_DATA !== 'undefined' && typeof caCompleted !== 'undefined')
      ? CA_DATA.reduce((s, t) => s + (caCompleted[t.id] ? t.points : 0), 0)
      : 0;

    // Static badge definitions (always shown — locked or earned)
    // Individual skill-99 badges are dynamically appended below
    const BADGE_DEFS = [
      { id: 'qp_cape',      label: 'Quest Cape',    desc: 'All ' + totalQuests + ' quests complete',    icon: 'https://oldschool.runescape.wiki/images/Quest_point_cape.png',       earned: doneQuests === totalQuests && totalQuests > 0, gold: true  },
      { id: 'diary_easy',   label: 'Easy Diaries',  desc: 'All Easy diaries complete',                  icon: 'https://oldschool.runescape.wiki/images/Achievement_Diaries.png',    earned: tierDone('Easy'),   gold: false },
      { id: 'diary_medium', label: 'Med Diaries',   desc: 'All Medium diaries complete',                icon: 'https://oldschool.runescape.wiki/images/Achievement_Diaries.png',    earned: tierDone('Medium'), gold: false },
      { id: 'diary_hard',   label: 'Hard Diaries',  desc: 'All Hard diaries complete',                  icon: 'https://oldschool.runescape.wiki/images/Achievement_Diaries.png',    earned: tierDone('Hard'),   gold: false },
      { id: 'diary_elite',  label: 'Elite Diaries', desc: 'All Elite diaries complete',                 icon: 'https://oldschool.runescape.wiki/images/Achievement_Diaries.png',    earned: tierDone('Elite'),  gold: false },
      { id: 'diary_cape',   label: 'Diary Cape',    desc: 'All ' + allDiaries.length + ' diaries complete', icon: 'https://oldschool.runescape.wiki/images/Achievement_diary_cape.png', earned: allDiaries.every(i => doneDiaryOrders.has(i.order)), gold: true },
      { id: 'first_99',     label: 'First 99',      desc: 'Reached level 99 in a skill',                icon: ninetyNines.length > 0 ? 'https://oldschool.runescape.wiki/images/' + ninetyNines[0].name + '_icon.png' : 'https://oldschool.runescape.wiki/images/Stats_icon.png', earned: ninetyNines.length > 0, gold: false },
      { id: 'max_cape',     label: 'Max Cape',      desc: 'All ' + SKILLS.length + ' skills at level 99', icon: 'https://oldschool.runescape.wiki/images/Max_cape.png',               earned: levels.every(l => l >= 99), gold: true },
      { id: 'cb_100',       label: 'CB 100',        desc: 'Combat level 100',                           icon: 'https://oldschool.runescape.wiki/images/Worn_Equipment.png',          earned: cb >= 100,  gold: false },
      { id: 'cb_110',       label: 'CB 110',        desc: 'Combat level 110',                           icon: 'https://oldschool.runescape.wiki/images/Worn_Equipment.png',          earned: cb >= 110,  gold: false },
      { id: 'cb_126',       label: 'Max Combat',    desc: 'Combat level 126',                           icon: 'https://oldschool.runescape.wiki/images/Worn_Equipment.png',          earned: cb >= 126,  gold: true  },
      { id: 'fire_cape',    label: 'Fire Cape',     desc: 'Defeated TzTok-Jad',                         icon: 'https://oldschool.runescape.wiki/images/Fire_cape.png',               earned: completedSet.has(279),  gold: false },
      { id: 'infernal_cape',label: 'Infernal Cape', desc: 'Defeated TzKal-Zuk',                         icon: 'https://oldschool.runescape.wiki/images/Infernal_cape.png',           earned: completedSet.has(466),  gold: true  },
      // ── Combat Achievements ──────────────────────────────────────────────────
      ...psCaThresholds().map(function(r, i) {
        return { id: 'ca_hilt' + (i + 1), label: r.label,
                 desc: r.pts.toLocaleString() + " CA points — Ghommal's hilt " + (i + 1) + (i === 5 ? ' + Tzkal slayer helm' : ''),
                 icon: 'https://oldschool.runescape.wiki/images/Ghommal%27s_hilt_' + (i + 1) + '.png',
                 earned: _caPoints >= r.pts, gold: i === 5 };
      }),
    ];

    // Append one badge per skill 99 beyond the first (only earned ones — these don't have a locked state)
    ninetyNines.slice(1).forEach(s => {
      BADGE_DEFS.push({
        id: '99_' + s.name.toLowerCase(),
        label: s.name + ' 99',
        desc: 'Level 99 ' + s.name,
        icon: 'https://oldschool.runescape.wiki/images/' + s.name + '_icon.png',
        earned: true,
        gold: false,
        dynamicOnly: true, // never shown locked
      });
    });

    // Sparkle detection: diff against last-seen earned set in localStorage
    const LS_KEY = 'osrs_spine_badges_seen';
    var seenRaw = '{}';
    try { seenRaw = localStorage.getItem(LS_KEY) || '{}'; } catch(e) {}
    var seen = {};
    try { seen = JSON.parse(seenRaw); } catch(e) {}

    const newlyEarned = new Set();
    BADGE_DEFS.forEach(b => {
      if (b.earned && !seen[b.id]) newlyEarned.add(b.id);
    });

    // Persist updated seen state
    if (newlyEarned.size > 0) {
      BADGE_DEFS.forEach(b => { if (b.earned) seen[b.id] = true; });
      try { localStorage.setItem(LS_KEY, JSON.stringify(seen)); } catch(e) {}
    }

    // Render — static badges always shown (locked or earned); dynamic 99s only when earned
    const toRender = BADGE_DEFS.filter(b => !b.dynamicOnly || b.earned);
    wrap.style.display = 'block';

    container.innerHTML = toRender.map(b => {
      const cls = ['ms-badge', b.earned ? 'ms-earned' : 'ms-locked', b.earned && b.gold ? 'ms-gold' : ''].filter(Boolean).join(' ');
      return `<div class="${cls}" title="${b.desc}" data-badge-id="${b.id}">` +
        `<img src="${b.icon}" alt="" onerror="this.style.display='none'">` +
        `<span>${b.label}</span>` +
        `</div>`;
    }).join('');

    // Trigger sparkle on newly-earned badges after DOM settles
    if (newlyEarned.size > 0) {
      requestAnimationFrame(function() {
        newlyEarned.forEach(function(id) {
          var el = container.querySelector('[data-badge-id="' + id + '"]');
          if (!el) return;
          el.classList.add('ms-sparkle');
          el.addEventListener('animationend', function() {
            el.classList.remove('ms-sparkle');
          }, { once: true });
        });
      });
    }
  })();
  // ── END MILESTONE BADGES ─────────────────────────────────────

  const levels = SKILLS.map(s => parseInt(playerStats[s.name.toLowerCase()]) || 1);
  const total = levels.reduce((a,b) => a+b, 0);
  const nineties = levels.filter(l => l >= 99).length;
  const eighties = levels.filter(l => l >= 80 && l < 99).length;
  const maxTotal = SKILLS.length * 99;
  const fromMax = maxTotal - total;

  const _qc = psQuestCount(completedSet), totalQuests = _qc.total, doneQuests = _qc.done;
  const totalBosses = SPINE_DATA.filter(i => i.type === 'Boss').length;
  const doneBosses = SPINE_DATA.filter(i => i.type === 'Boss' && completedSet.has(i.order)).length;
  const totalDiaries = SPINE_DATA.filter(i => i.type === 'Diary').length;
  const doneDiaries = SPINE_DATA.filter(i => i.type === 'Diary' && completedSet.has(i.order)).length;
  const _clogT = psClogTotals();
  const clogObtainedCount = _clogT.got;

  const _ca = (typeof CA_DATA !== 'undefined' && typeof caCompleted !== 'undefined');
  const caDoneCount = _ca ? CA_DATA.filter(t => caCompleted[t.id]).length : 0;
  const caTotalCount = _ca ? CA_DATA.length : 637;
  const caEarnedPts = _ca ? CA_DATA.reduce((s, t) => s + (caCompleted[t.id] ? t.points : 0), 0) : 0;

  const cards = [
    { label: 'Total Level', value: total.toLocaleString(), sub: fromMax + ' from max' },
    { label: '99s', value: nineties, sub: eighties + ' at 80+' },
    { label: 'Quests', value: doneQuests + '/' + totalQuests, sub: Math.round(doneQuests/totalQuests*100) + '%' },
    { label: 'Bosses', value: doneBosses + '/' + totalBosses, sub: Math.round(doneBosses/totalBosses*100) + '%' },
    { label: 'Diaries', value: doneDiaries + '/' + totalDiaries, sub: Math.round(doneDiaries/totalDiaries*100) + '%' },
    { label: 'Combat Tasks', value: caDoneCount + '/' + caTotalCount, sub: caEarnedPts.toLocaleString() + ' pts' },
    { label: 'Collection Log', value: clogObtainedCount + '/' + _clogT.total, sub: (_clogT.total ? Math.round(clogObtainedCount/_clogT.total*100) : 0) + '%' },
  ];

  const cardsEl = document.getElementById('dash-cards');
  if (cardsEl) cardsEl.innerHTML = cards.map(c => `
    <div style="background:var(--stone);border:1px solid var(--stone-lighter);border-radius:4px;padding:0.75rem 1rem;">
      <div style="font-family:'Cinzel',serif;font-size:0.7rem;font-weight:600;color:var(--text-muted);letter-spacing:0.08em;text-transform:uppercase;margin-bottom:0.3rem">${c.label}</div>
      <div style="font-family:'Cinzel',serif;font-size:1.15rem;font-weight:700;color:var(--gold);line-height:1">${c.value}</div>
      <div style="font-size:0.72rem;color:var(--text-muted);margin-top:0.2rem">${c.sub}</div>
    </div>`).join('');

  const skillColorFn = function(lvl) {
    if (lvl >= 99) return { bg: 'rgba(200,168,75,0.35)', border: 'var(--gold)', text: 'var(--gold)' };
    if (lvl >= 90) return { bg: 'rgba(42,107,42,0.35)', border: 'var(--js-4)', text: 'var(--js-1)' };
    if (lvl >= 70) return { bg: 'rgba(26,58,107,0.35)', border: 'var(--js-24)', text: 'var(--js-2)' };
    if (lvl >= 50) return { bg: 'rgba(120,80,200,0.2)', border: 'var(--js-25)', text: 'var(--js-9)' };
    if (lvl >= 30) return { bg: 'rgba(61,53,38,0.8)', border: 'var(--stone-lighter)', text: 'var(--text-muted)' };
    return { bg: 'rgba(42,33,24,0.6)', border: 'var(--stone-light)', text: 'var(--stone-lighter)' };
  };

  const heatmapEl = document.getElementById('dash-heatmap');
  if (heatmapEl) heatmapEl.innerHTML = SKILLS.map(s => {
    const lvl = parseInt(playerStats[s.name.toLowerCase()]) || 1;
    const c = skillColorFn(lvl);
    return `<div title="${s.name}: ${lvl}" style="background:${c.bg};border:1px solid ${c.border};border-radius:3px;padding:5px 4px;text-align:center;cursor:default;">
      <img src="${s.icon}" style="width:14px;height:14px;object-fit:contain;image-rendering:pixelated;display:block;margin:0 auto 2px">
      <div style="font-family:'Cinzel',serif;font-size:0.7rem;font-weight:700;color:${c.text};line-height:1">${lvl}</div>
    </div>`;
  }).join('');

  const progBarFn = function(label, done, tot, color) {
    const pct = tot > 0 ? Math.round(done/tot*100) : 0;
    return `<div style="background:var(--stone);border:1px solid var(--stone-lighter);border-radius:4px;padding:0.6rem 0.85rem;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:5px;">
        <span style="font-family:'Cinzel',serif;font-size:0.7rem;font-weight:600;color:var(--text-muted);letter-spacing:0.05em">${label}</span>
        <span style="font-family:'Cinzel',serif;font-size:0.75rem;color:${color}">${done} / ${tot} <span style="color:var(--text-muted);font-size:0.7rem">${pct}%</span></span>
      </div>
      <div style="height:4px;background:var(--stone-mid);border-radius:2px;overflow:hidden">
        <div style="height:100%;width:${pct}%;background:${color};border-radius:2px;transition:width 0.4s"></div>
      </div>
    </div>`;
  };

  const _tierList = getActiveData(), _tierRanges = psTierRanges(_tierList);
  const tierBars = TIERS.map(t => {
    const items = _tierList.filter(i => psInTier(i, t, _tierRanges));
    const done = items.filter(i => completedSet.has(i.order)).length;
    const colors = { early:'var(--js-1)', mid:'var(--js-2)', late:'var(--js-3)', end:'var(--gold)' };
    return progBarFn(t.label, done, items.length, colors[t.id] || 'var(--gold)');
  });

  const typeBars = [
    { label:'Quests', type:'Quest', color:'var(--js-1)' },
    { label:'Bosses', type:'Boss', color:'var(--js-3)' },
    { label:'Activities', type:'Activity/Goal', color:'var(--js-2)' },
    { label:'Diaries', type:'Diary', color:'var(--js-10)' },
    { label:'Miniquests', type:'Miniquest', color:'var(--js-5)' },
    { label:'Unlocks', type:'Unlock', color:'var(--js-11)' },
  ].map(t => {
    const items = SPINE_DATA.filter(i => i.type === t.type && psInMode(i));
    if (t.type === 'Quest') { const q = psQuestCount(completedSet); return progBarFn(t.label, q.done, q.total, t.color); }
    const done = items.filter(i => completedSet.has(i.order)).length;
    return progBarFn(t.label, done, items.length, t.color);
  });

  const progEl = document.getElementById('dash-progression');
  if (progEl) progEl.innerHTML = [...tierBars, ...typeBars].join('');

  const clogEl = document.getElementById('dash-clog');
  if (clogEl && window.CLOG_DATA && typeof clogObtained !== 'undefined') {
    const clogCats = ['Bosses','Raids','Clues','Minigames','Other'];
    const clogColors = { Bosses:'var(--js-3)', Raids:'var(--gold)', Clues:'var(--js-5)', Minigames:'var(--js-2)', Other:'var(--js-9)' };
    clogEl.innerHTML = clogCats.map(cat => {
      const items = window.CLOG_DATA.filter(i => i.category === cat);
      const uniqueNames = [...new Set(items.map(i => i.name.toLowerCase()))];
      const got = uniqueNames.filter(n => clogObtained[n]).length;
      return progBarFn(cat, got, uniqueNames.length, clogColors[cat] || 'var(--gold)');
    }).join('');
  }
}

function clearStats() {
  if (!confirm('Reset all stats?')) return;
  playerStats = Object.fromEntries(SKILLS.map(s => [s.name.toLowerCase(), 1]));
  playerQP = 0;
  playerXP = {}; playerRanks = {}; playerActivities = []; playerXPSource = '';
  try { localStorage.removeItem('osrs_spine_badges_seen'); localStorage.removeItem('osrs_spine_xp'); } catch(e) {}
  saveToStorage();
  buildSkillsGrid();
  renderTable();
}

// ============================================================
// NAV
// ============================================================
function setCaBossFilter(bossName) {
  var searchEl = document.getElementById('ca-search');
  if (searchEl) { searchEl.value = bossName; }
  // find which tier this boss has the most tasks in and switch to it
  caActiveTier = 'All';
}

function showPage(name) {
  // Multi-page split: navigate to the appropriate standalone HTML file
  if (name === 'progression') { location.href = 'progression.html'; }
  else { location.href = name + '.html'; }
}

// ============================================================
// SCROLL TO TOP
// ============================================================
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('scroll', onPageScroll);
function onPageScroll() {
  var btn = document.getElementById('back-to-top');
  if (btn) btn.classList.toggle('visible', window.scrollY > 400);
  updateTierFloat();
}

function updateTierFloat() {
  var float = document.getElementById('tier-float');
  if (!float) return;
  var page = document.getElementById('page-progression');
  if (!page || !page.classList.contains('active')) { float.style.display = 'none'; return; }

  // Pin just below the site header / table header if they are still on screen,
  // otherwise to the very top. (Measuring the table header alone failed on
  // desktop: it scrolls away, giving a negative pin and no floating header.)
  var pinTop = 0;
  var siteHdr = document.querySelector('header');
  if (siteHdr) pinTop = Math.max(pinTop, siteHdr.getBoundingClientRect().bottom);
  var thead = document.querySelector('#main-table thead');
  if (thead && getComputedStyle(thead).display !== 'none') pinTop = Math.max(pinTop, thead.getBoundingClientRect().bottom);
  pinTop = Math.round(pinTop);

  var rows = document.querySelectorAll('.tier-header-row');
  var active = null;
  rows.forEach(function(row) {
    if (row.getBoundingClientRect().top < pinTop - 1) active = row;   // -1: half-pixel rounding
  });

  if (!active) { float.style.display = 'none'; return; }

  // Hide if section is collapsed (next sibling is another tier header)
  var nextSib = active.nextElementSibling;
  if (!nextSib || nextSib.classList.contains('tier-header-row')) { float.style.display = 'none'; return; }

  // Hide if next tier header has already reached the pin (sections bumping)
  var sibling = nextSib;
  while (sibling) {
    if (sibling.classList.contains('tier-header-row')) {
      if (sibling.getBoundingClientRect().top <= pinTop + 2) { float.style.display = 'none'; return; }
      break;
    }
    sibling = sibling.nextElementSibling;
  }

  var inner = active.querySelector('.tier-header-inner');
  if (!inner) { float.style.display = 'none'; return; }

  float.innerHTML = inner.outerHTML;
  float.setAttribute('data-tier', active.getAttribute('data-tier') || '');

  var cs = getComputedStyle(active);
  var bgDark  = cs.getPropertyValue('--tier-bg-dark').trim() || 'var(--js-12)';
  var bg      = cs.getPropertyValue('--tier-bg').trim() || 'var(--js-12)';
  var color   = cs.getPropertyValue('--tier-color').trim() || 'var(--js-6)';
  float.style.cssText = 'display:block;position:fixed;left:0;right:0;z-index:18;cursor:pointer;' +
    'top:' + pinTop + 'px;' +
    'background:linear-gradient(90deg,' + bgDark + ' 0%,' + bg + ' 60%,' + bgDark + ' 100%);' +
    'border-top:2px solid ' + color + ';' +
    'border-bottom:1px solid rgba(255,255,255,0.08);' +
    'box-shadow:0 3px 12px rgba(0,0,0,0.8);';

  float.onclick = function() {
    var tierId = active.getAttribute('data-tier');
    toggleTier(tierId);
    var row = document.querySelector('.tier-header-row[data-tier="' + tierId + '"]');
    if (row) window.scrollTo(0, window.scrollY + row.getBoundingClientRect().top - pinTop);
  };
}



// ============================================================
// START
// ============================================================
function updateHeaderHeight() {
  const h = document.querySelector('header');
  if (h) document.documentElement.style.setProperty('--header-h', h.offsetHeight + 'px');
  const th = document.querySelector('#main-table thead');
  if (th) document.documentElement.style.setProperty('--thead-h', th.offsetHeight + 'px');
}
window.addEventListener('resize', updateHeaderHeight);
// Also re-measure after first render when thead is populated
window.addEventListener('load', updateHeaderHeight);
updateHeaderHeight();

// ============================================================
// CUSTOM PATH PLANNER
// ============================================================

var planItems = [];
var planDragSrc = null;
var planEditId = null;
var planLoaded = false;

// Guarded: shared.js loads on the landing page too, which has no data files.
if (typeof SPINE_DATA !== "undefined") { init(); }

function planUid() {
  return 'p' + Date.now() + Math.random().toString(36).slice(2, 6);
}

function loadPlan() {
  try {
    var raw = localStorage.getItem('osrs_custom_plan');
    planItems = raw ? JSON.parse(raw) : [];
  } catch (e) { planItems = []; }
  planLoaded = true;
}

function savePlan() {
  psTrack('plan_save');
  localStorage.setItem('osrs_custom_plan', JSON.stringify(planItems));
}

// Auto-tick: plan items that are linked to something we track get marked
// done when that thing is done, e.g. after a plugin sync:
//   - progression-list items (spineOrder)   -> completedSet
//   - Collection Log items (link.k 'clog')  -> clogObtained
//   - Combat Tasks (link.k 'ca')            -> caCompleted
// One-way: it only ever ticks, never un-ticks, so manual ticks are safe.
// Custom tasks and notes have no link, so they are left alone.
function syncPlanFromProgress() {
  try {
    var ca = localStorage.getItem('osrs_ca_completed');
    if (ca) caCompleted = JSON.parse(ca);
  } catch (e) {}
  var changed = false;
  planItems.forEach(function(i) {
    if (i.done) return;
    var hit = false;
    if (i.spineOrder) {
      hit = typeof completedSet !== 'undefined' && completedSet.has(i.spineOrder);
    } else if (i.link && i.link.k === 'clog') {
      hit = typeof clogObtained !== 'undefined' && !!clogObtained[String(i.link.r).toLowerCase()];
    } else if (i.link && i.link.k === 'ca') {
      hit = typeof caCompleted !== 'undefined' && !!caCompleted[i.link.r];
    }
    if (hit) { i.done = true; changed = true; }
  });
  if (changed) {
    try { localStorage.setItem('osrs_custom_plan', JSON.stringify(planItems)); } catch (e) {}
  }
}

// Touch-friendly alternative to drag-and-drop (HTML5 drag doesn't work on phones)
function movePlanItem(id, dir) {
  var idx = planItems.findIndex(function(i) { return i.id === id; });
  var to = idx + dir;
  if (idx === -1 || to < 0 || to >= planItems.length) return;
  var moved = planItems.splice(idx, 1)[0];
  planItems.splice(to, 0, moved);
  savePlan();
  renderPlanner();
}

function planMoveBtns(id) {
  return '<button class="planner-action-btn" onclick="movePlanItem(\'' + id + '\', -1)" title="Move up">&#9650;</button>' +
         '<button class="planner-action-btn" onclick="movePlanItem(\'' + id + '\', 1)" title="Move down">&#9660;</button>';
}

// ---- + PATH BUTTONS ----
// Small "+ Path" buttons on progression rows, boss cards, collection log
// items and combat tasks. kind is 'spine' (ref = spine order), 'clog'
// (ref = item name) or 'ca' (ref = combat task id).

function planHasItem(kind, ref) {
  if (!planLoaded) loadPlan();
  return planItems.some(function(i) {
    if (kind === 'spine') return i.spineOrder === ref;
    return !!(i.link && i.link.k === kind && i.link.r === ref);
  });
}

function planAddBtn(kind, ref, extraCls) {
  var has = planHasItem(kind, kind === 'spine' ? Number(ref) : ref);
  var safe = String(ref).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return '<button type="button" class="path-add-btn ' + (extraCls || '') + (has ? ' in-path' : '') + '"' +
    ' data-kind="' + kind + '" data-ref="' + safe + '"' +
    ' onclick="event.stopPropagation(); addToPath(this)"' +
    ' title="' + (has ? 'Already in your Custom Path' : 'Add to your Custom Path') + '">' +
    (has ? '&#10003; In Path' : '+ Path') + '</button>';
}

function planToast(msg) {
  var el = document.getElementById('ps-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ps-toast';
    el.className = 'ps-toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(planToast._t);
  planToast._t = setTimeout(function() { el.classList.remove('show'); }, 1800);
}

function markPathButtons(kind, ref) {
  document.querySelectorAll('.path-add-btn').forEach(function(b) {
    if (b.getAttribute('data-kind') === kind && b.getAttribute('data-ref') === String(ref)) {
      b.classList.add('in-path');
      b.innerHTML = '&#10003; In Path';
      b.title = 'Already in your Custom Path';
    }
  });
}

function addToPath(btn) {
  var kind = btn.getAttribute('data-kind');
  var ref = btn.getAttribute('data-ref');
  if (kind === 'spine') ref = parseInt(ref, 10);
  loadPlan(); // always start from what's saved, so we never overwrite a plan made in another tab/page
  if (planHasItem(kind, ref)) { markPathButtons(kind, ref); planToast('Already in your Custom Path'); return; }

  var item = null;
  if (kind === 'spine') {
    var sp = SPINE_DATA.filter(function(d) { return d.order === ref; })[0];
    if (sp) item = {
      id: planUid(), itemType: 'existing', spineOrder: sp.order,
      name: sp.name, type: sp.type, skillReqs: sp.skillReqs || '',
      location: sp.location || '', notes: sp.info || '',
      done: completedSet.has(sp.order)
    };
  } else if (kind === 'clog') {
    var ci = (window.CLOG_DATA || []).filter(function(i) { return i.name === ref; })[0];
    item = {
      id: planUid(), itemType: 'existing', link: { k: 'clog', r: ref },
      name: ref, type: 'Collection Log', skillReqs: '',
      location: ci ? ci.source : '', notes: (ci && ci.rate) ? 'Drop rate: ' + ci.rate : '',
      done: !!clogObtained[ref.toLowerCase()]
    };
  } else if (kind === 'ca') {
    try { var cs = localStorage.getItem('osrs_ca_completed'); if (cs) caCompleted = JSON.parse(cs); } catch (e) {}
    var t = (typeof CA_DATA !== 'undefined' ? CA_DATA : []).filter(function(x) { return x.id === ref; })[0];
    if (t) item = {
      id: planUid(), itemType: 'existing', link: { k: 'ca', r: ref },
      name: t.name, type: 'Combat Task', skillReqs: '',
      location: t.boss || '', notes: t.tier + ' \u00b7 ' + t.description,
      done: !!caCompleted[t.id]
    };
  }
  if (!item) return;
  planItems.push(item);
  savePlan();
  markPathButtons(kind, ref);
  planToast('Added to your Custom Path');
}

// ---- RENDER ----

function renderPlanner() {
  var list = document.getElementById('planner-list');
  var empty = document.getElementById('planner-empty');
  var tableWrap = document.getElementById('planner-table-wrap');
  var progWrap = document.getElementById('planner-progress-wrap');
  if (!list) return;
  syncPlanFromProgress();

  if (!planItems.length) {
    list.innerHTML = '';
    if (empty) empty.style.display = 'block';
    if (tableWrap) tableWrap.style.display = 'none';
    if (progWrap) progWrap.style.display = 'none';
    return;
  }

  if (empty) empty.style.display = 'none';
  if (tableWrap) tableWrap.style.display = 'block';
  if (progWrap) progWrap.style.display = 'flex';

  var nonNote = planItems.filter(function(i) { return i.itemType !== 'note'; });
  var doneCount = nonNote.filter(function(i) { return i.done; }).length;
  var total = nonNote.length;
  var pct = total ? Math.round(doneCount / total * 100) : 0;

  var dc = document.getElementById('planner-done-count');
  var tc = document.getElementById('planner-total-count');
  var pf = document.getElementById('planner-prog-fill');
  var pp = document.getElementById('planner-prog-pct');
  if (dc) dc.textContent = doneCount;
  if (tc) tc.textContent = total;
  if (pf) pf.style.width = pct + '%';
  if (pp) pp.textContent = pct + '%';

  list.innerHTML = planItems.map(function(item, idx) {
    return buildPlanItemHtml(item, idx);
  }).join('');

  initPlanDragDrop();
}

function buildPlanItemHtml(item, idx) {
  var doneClass = item.done ? ' done' : '';
  var checkBox = '<div class="check-box' + (item.done ? ' checked' : '') + '"></div>';

  if (item.itemType === 'note') {
    var noteText = item.text
      ? item.text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      : '<em>Empty note — click to edit</em>';
    return '<tr class="planner-item item-note' + doneClass + '" data-id="' + item.id + '" draggable="true">' +
      '<td class="pt-drag-cell">&#8942;&#8942;</td>' +
      '<td class="pt-check-cell" onclick="togglePlanDone(\'' + item.id + '\')">' + checkBox + '</td>' +
      '<td class="pt-note-cell" colspan="5" onclick="openPlannerModal(\'note\', \'' + item.id + '\')">&var(--js-26); ' + noteText + '</td>' +
      '<td class="pt-act-cell">' + planMoveBtns(item.id) +
        '<button class="planner-action-btn del" onclick="deletePlanItem(\'' + item.id + '\')" title="Delete">&#x2715;</button>' +
      '</td>' +
    '</tr>';
  }

  var typeBadge = item.type ? '<span class="type-badge badge-' + psTypeClass(item.type) + '">' + item.type + '</span>' : '—';
  var customTag = item.itemType === 'custom' ? ' <span style="font-size:0.7rem;padding:0.1rem 0.3rem;background:rgba(74,127,200,0.15);border:1px solid var(--js-27);border-radius:3px;color:var(--js-28);font-family:\'Cinzel\',serif;vertical-align:middle">Custom</span>' : '';

  var reqs = item.skillReqs || '—';
  var loc  = item.location  || '—';
  var info = item.notes     || '—';

  // Highlight unmet skill reqs
  if (item.skillReqs && Object.keys(playerStats).length) {
    var reqParts = item.skillReqs.split(';').map(function(r) {
      r = r.trim();
      var m = r.match(/^([A-Za-z]+)\s+(\d+)$/);
      if (m) {
        var sk = m[1], lvl = parseInt(m[2]);
        var have = parseInt(playerStats[sk]) || 1;
        if (have < lvl) return '<span class="req-unmet">' + r + '</span>';
      }
      return r;
    });
    reqs = reqParts.join('; ');
  }

  return '<tr class="planner-item item-' + item.itemType + doneClass + '" data-id="' + item.id + '" draggable="true">' +
    '<td class="pt-drag-cell">&#8942;&#8942;</td>' +
    '<td class="pt-check-cell" onclick="togglePlanDone(\'' + item.id + '\')">' + checkBox + '</td>' +
    '<td class="pt-name-cell"' + (item.spineOrder ? ' onclick="openDetail(' + item.spineOrder + ')" style="cursor:pointer" title="View details"' : '') + '><span class="pi-name">' + (item.name || 'Unnamed Task') + '</span>' + customTag + '</td>' +
    '<td>' + typeBadge + '</td>' +
    '<td class="pt-reqs-cell">' + reqs + '</td>' +
    '<td class="pt-loc-cell">' + loc + '</td>' +
    '<td class="pt-info-cell">' + info + '</td>' +
    '<td class="pt-act-cell">' + planMoveBtns(item.id) +
      '<button class="planner-action-btn" onclick="openPlannerModal(\'' + item.itemType + '\', \'' + item.id + '\')" title="Edit">&#9998;</button>' +
      '<button class="planner-action-btn del" onclick="deletePlanItem(\'' + item.id + '\')" title="Delete">&#x2715;</button>' +
    '</td>' +
  '</tr>';
}

function togglePlanDone(id) {
  var item = planItems.filter(function(i) { return i.id === id; })[0];
  if (item) { item.done = !item.done; savePlan(); renderPlanner(); }
}

function deletePlanItem(id) {
  planItems = planItems.filter(function(i) { return i.id !== id; });
  savePlan();
  renderPlanner();
}

function clearPlan() {
  if (!planItems.length) return;
  if (!confirm('Clear your entire custom plan? This cannot be undone.')) return;
  planItems = [];
  savePlan();
  renderPlanner();
}

// ---- DRAG AND DROP ----

function initPlanDragDrop() {
  var items = document.querySelectorAll('#planner-list tr.planner-item[draggable="true"]');
  items.forEach(function(el) {
    el.addEventListener('dragstart', function(e) {
      planDragSrc = el;
      el.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });
    el.addEventListener('dragend', function() {
      el.classList.remove('dragging');
      document.querySelectorAll('#planner-list tr.planner-item').forEach(function(i) { i.classList.remove('drag-over'); });
    });
    el.addEventListener('dragover', function(e) {
      e.preventDefault();
      if (el !== planDragSrc) {
        document.querySelectorAll('#planner-list tr.planner-item').forEach(function(i) { i.classList.remove('drag-over'); });
        el.classList.add('drag-over');
      }
    });
    el.addEventListener('drop', function(e) {
      e.preventDefault();
      if (planDragSrc && planDragSrc !== el) {
        var srcId = planDragSrc.dataset.id;
        var dstId = el.dataset.id;
        var srcIdx = planItems.findIndex(function(i) { return i.id === srcId; });
        var dstIdx = planItems.findIndex(function(i) { return i.id === dstId; });
        if (srcIdx !== -1 && dstIdx !== -1) {
          var moved = planItems.splice(srcIdx, 1)[0];
          planItems.splice(dstIdx, 0, moved);
          savePlan();
          renderPlanner();
        }
      }
    });
  });
}

// ---- MODAL ----

function openPlannerModal(mode, editId) {
  planEditId = editId || null;
  planMode = mode;

  var overlay  = document.getElementById('planner-modal-overlay');
  var titleEl  = document.getElementById('planner-modal-title');
  var body     = document.getElementById('planner-modal-body');
  var footer   = document.getElementById('planner-modal-footer');
  if (!overlay || !body) return;

  var editing = planEditId
    ? planItems.filter(function(i) { return i.id === planEditId; })[0]
    : null;

  // Footer is static — save button always calls planSave()
  if (mode === 'existing') {
    titleEl.textContent = 'Add Existing Task';
    footer.innerHTML = '<button class="btn btn-ghost" onclick="closePlannerModal()">Cancel</button>';
    body.innerHTML =
      '<div class="planner-field">' +
        '<label>Search Tasks</label>' +
        '<input type="text" id="plan-search-input" placeholder="Type task name..." autocomplete="off" oninput="planSearchResults(this.value)">' +
        '<div class="planner-search-results" id="plan-search-results">' +
          '<div style="padding:0.75rem;text-align:center;color:var(--text-muted);font-size:0.82rem;font-style:italic">Start typing to search...</div>' +
        '</div>' +
      '</div>';
    setTimeout(function() {
      var inp = document.getElementById('plan-search-input');
      if (inp) inp.focus();
    }, 50);
  }

  else if (mode === 'custom') {
    titleEl.textContent = editing ? 'Edit Custom Task' : 'Add Custom Task';
    footer.innerHTML =
      '<button class="btn btn-ghost" onclick="closePlannerModal()">Cancel</button>' +
      '<button class="btn" onclick="planSave()">Save Task</button>';
    var typeOpts = ['', 'Quest', 'Boss', 'Activity/Goal', 'Unlock', 'Miniquest', 'Diary'].map(function(t) {
      var sel = (editing && editing.type === t) ? ' selected' : '';
      return '<option value="' + t + '"' + sel + '>' + (t || '— None —') + '</option>';
    }).join('');
    body.innerHTML =
      '<div class="planner-field"><label>Task Name *</label>' +
        '<input type="text" id="pf-name" placeholder="e.g. Get 70 Attack" value="' + (editing ? esc(editing.name) : '') + '">' +
      '</div>' +
      '<div class="planner-field"><label>Type</label>' +
        '<select id="pf-type">' + typeOpts + '</select>' +
      '</div>' +
      '<div class="planner-field"><label>Skill Requirements</label>' +
        '<input type="text" id="pf-reqs" placeholder="e.g. Attack 70; Defence 60" value="' + (editing ? esc(editing.skillReqs) : '') + '">' +
      '</div>' +
      '<div class="planner-field"><label>Location</label>' +
        '<input type="text" id="pf-loc" placeholder="e.g. Lumbridge" value="' + (editing ? esc(editing.location) : '') + '">' +
      '</div>' +
      '<div class="planner-field"><label>Notes</label>' +
        '<textarea id="pf-notes" placeholder="Any notes...">' + (editing ? esc(editing.notes) : '') + '</textarea>' +
      '</div>';
    setTimeout(function() { var n = document.getElementById('pf-name'); if (n) n.focus(); }, 50);
  }

  else if (mode === 'note') {
    titleEl.textContent = editing ? 'Edit Note' : 'Add Note';
    footer.innerHTML =
      '<button class="btn btn-ghost" onclick="closePlannerModal()">Cancel</button>' +
      '<button class="btn" onclick="planSave()">Save Note</button>';
    body.innerHTML =
      '<div class="planner-field"><label>Note Text</label>' +
        '<textarea id="pf-note-text" placeholder="Write your progress note here..." style="min-height:100px">' + (editing ? esc(editing.text) : '') + '</textarea>' +
      '</div>';
    setTimeout(function() { var n = document.getElementById('pf-note-text'); if (n) n.focus(); }, 50);
  }

  overlay.classList.add('open');
}

// Safe HTML escape for values injected into attributes
function esc(v) {
  return (v || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// Single save dispatcher — called from static onclick in footer HTML
function planSave() {
  if (planMode === 'custom') savePlanCustom();
  else if (planMode === 'note') savePlanNote();
}


function plannerOverlayClick(e) {
  if (e.target === document.getElementById('planner-modal-overlay')) closePlannerModal();
}

function closePlannerModal() {
  var overlay = document.getElementById('planner-modal-overlay');
  if (overlay) overlay.classList.remove('open');
  planEditId = null;
}

function planSearchResults(query) {
  var container = document.getElementById('plan-search-results');
  if (!container) return;
  if (!query || !query.trim()) {
    container.innerHTML = '<div style="padding:0.75rem;text-align:center;color:var(--text-muted);font-size:0.82rem;font-style:italic">Start typing to search...</div>';
    return;
  }
  var q = query.toLowerCase();
  var results = SPINE_DATA.filter(function(item) {
    return item.name.toLowerCase().indexOf(q) !== -1 || item.type.toLowerCase().indexOf(q) !== -1;
  }).slice(0, 30);

  if (!results.length) {
    container.innerHTML = '<div style="padding:0.75rem;text-align:center;color:var(--text-muted);font-size:0.82rem">No matches found.</div>';
    return;
  }

  container.innerHTML = results.map(function(item) {
    return '<div class="planner-search-result" data-order="' + item.order + '">' +
      '<span class="planner-search-result-name">' + item.name + '</span>' +
      '<span class="type-badge" style="font-size:0.7rem;padding:0.1rem 0.4rem">' + item.type + '</span>' +
      '<span class="planner-search-result-order">#' + item.order + '</span>' +
    '</div>';
  }).join('');
  // Wire clicks via event delegation - no inline onclick needed
  var rows = container.querySelectorAll('.planner-search-result');
  rows.forEach(function(row) {
    row.addEventListener('click', function() {
      addExistingToPlan(parseInt(row.dataset.order, 10));
    });
  });
}

function addExistingToPlan(order) {
  var spine = SPINE_DATA.filter(function(d) { return d.order === order; })[0];
  if (!spine) return;
  planItems.push({
    id: planUid(),
    itemType: 'existing',
    spineOrder: order,
    name: spine.name,
    type: spine.type,
    skillReqs: spine.skillReqs || '',
    location: spine.location || '',
    notes: spine.info || '',
    done: false
  });
  savePlan();
  renderPlanner();
  // Keep modal open — clear search for next add
  var inp = document.getElementById('plan-search-input');
  if (inp) { inp.value = ''; planSearchResults(''); inp.focus(); }
}

function savePlanCustom() {
  var nameEl = document.getElementById('pf-name');
  if (!nameEl || !nameEl.value.trim()) { if (nameEl) nameEl.focus(); return; }
  var item = {
    id: planEditId || planUid(),
    itemType: 'custom',
    name: nameEl.value.trim(),
    type: (document.getElementById('pf-type') || {}).value || '',
    skillReqs: (document.getElementById('pf-reqs') || {}).value || '',
    location: (document.getElementById('pf-loc') || {}).value || '',
    notes: (document.getElementById('pf-notes') || {}).value || '',
    done: planEditId ? ((planItems.filter(function(i) { return i.id === planEditId; })[0] || {}).done || false) : false
  };
  if (planEditId) {
    var idx = planItems.findIndex(function(i) { return i.id === planEditId; });
    if (idx !== -1) planItems[idx] = item; else planItems.push(item);
  } else {
    planItems.push(item);
  }
  savePlan();
  renderPlanner();
  closePlannerModal();
}

function savePlanNote() {
  var textEl = document.getElementById('pf-note-text');
  var item = {
    id: planEditId || planUid(),
    itemType: 'note',
    text: textEl ? textEl.value.trim() : '',
    done: planEditId ? ((planItems.filter(function(i) { return i.id === planEditId; })[0] || {}).done || false) : false
  };
  if (planEditId) {
    var idx = planItems.findIndex(function(i) { return i.id === planEditId; });
    if (idx !== -1) planItems[idx] = item; else planItems.push(item);
  } else {
    planItems.push(item);
  }
  savePlan();
  renderPlanner();
  closePlannerModal();
}

// ---- EXPORT / IMPORT ----

// ─── Share / Import ───────────────────────────────────────────────────────────

function planToShareCode(items) {
  // Strip runtime-only fields — recipient starts with a fresh plan
  var compact = items.map(function(i) {
    var out = { t: i.itemType };
    if (i.spineOrder) out.o = i.spineOrder;
    if (i.link)       { out.lk = i.link.k; out.lr = i.link.r; }
    if (i.name)       out.n = i.name;
    if (i.type)       out.y = i.type;
    if (i.skillReqs)  out.r = i.skillReqs;
    if (i.location)   out.l = i.location;
    if (i.notes)      out.x = i.notes;
    return out;
  });
  return btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
}

function planFromShareCode(code) {
  var compact = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
  if (!Array.isArray(compact)) throw new Error('bad');
  return compact.map(function(i) {
    var item = {
      id: planUid(),
      itemType: i.t || 'custom',
      name: i.n || '',
      type: i.y || 'Activity/Goal',
      skillReqs: i.r || '',
      location: i.l || '',
      notes: i.x || '',
      done: false
    };
    if (i.lk) item.link = { k: i.lk, r: i.lr };
    if (i.o) {
      item.spineOrder = i.o;
      // Backfill name/type from SPINE_DATA if missing
      var sp = SPINE_DATA.find(function(d) { return d.order === i.o; });
      if (sp) {
        item.name     = item.name || sp.name;
        item.type     = item.type || sp.type;
        item.skillReqs = item.skillReqs || sp.skillReqs || '';
        item.location = item.location || sp.location || '';
        item.notes    = item.notes || sp.info || '';
      }
    }
    return item;
  });
}

// Share modal
function openShareModal() {
  if (!planItems.length) { alert('Your plan is empty — nothing to share.'); return; }
  document.getElementById('share-code-text').value = planToShareCode(planItems);
  document.getElementById('share-copy-btn').textContent = '📋 Copy to Clipboard';
  setShareTab('code');
  document.getElementById('share-plan-overlay').classList.add('open');
}
function closeShareModal() {
  document.getElementById('share-plan-overlay').classList.remove('open');
}
function shareOverlayClick(e) {
  if (e.target === document.getElementById('share-plan-overlay')) closeShareModal();
}
function setShareTab(tab) {
  document.getElementById('share-code-panel').style.display = tab === 'code' ? '' : 'none';
  document.getElementById('share-file-panel').style.display = tab === 'file' ? '' : 'none';
  document.getElementById('share-tab-code').className = tab === 'code' ? 'btn' : 'btn btn-ghost';
  document.getElementById('share-tab-file').className = tab === 'file' ? 'btn' : 'btn btn-ghost';
}
function copyShareCode() {
  var text = document.getElementById('share-code-text').value;
  var btn = document.getElementById('share-copy-btn');
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(function() {
      btn.textContent = '✓ Copied!';
      setTimeout(function() { btn.textContent = '📋 Copy to Clipboard'; }, 2000);
    });
  } else {
    // Fallback for older browsers
    var ta = document.getElementById('share-code-text');
    ta.select();
    document.execCommand('copy');
    btn.textContent = '✓ Copied!';
    setTimeout(function() { btn.textContent = '📋 Copy to Clipboard'; }, 2000);
  }
}
function downloadPlanFile() {
  var blob = new Blob([JSON.stringify(planItems, null, 2)], { type: 'application/json' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'progressscape-plan.json';
  a.click();
}

// Import modal
function openImportModal() {
  document.getElementById('import-code-input').value = '';
  setImportTab('code');
  document.getElementById('import-plan-overlay').classList.add('open');
}
function closeImportModal() {
  document.getElementById('import-plan-overlay').classList.remove('open');
}
function importOverlayClick(e) {
  if (e.target === document.getElementById('import-plan-overlay')) closeImportModal();
}
function setImportTab(tab) {
  document.getElementById('import-code-panel').style.display = tab === 'code' ? '' : 'none';
  document.getElementById('import-file-panel').style.display = tab === 'file' ? '' : 'none';
  document.getElementById('import-tab-code').className = tab === 'code' ? 'btn' : 'btn btn-ghost';
  document.getElementById('import-tab-file').className = tab === 'file' ? 'btn' : 'btn btn-ghost';
}
function importFromCode(mode) {
  var code = document.getElementById('import-code-input').value.trim();
  if (!code) { alert('Paste a share code first.'); return; }
  try {
    var imported = planFromShareCode(code);
    if (!imported.length) throw new Error('empty');
    if (mode === 'replace') {
      if (planItems.length && !confirm('Replace your current plan (' + planItems.length + ' items) with the imported path (' + imported.length + ' items)?')) return;
      planItems = imported;
    } else {
      planItems = planItems.concat(imported);
    }
    savePlan();
    renderPlanner();
    closeImportModal();
  } catch(err) {
    alert('Invalid share code — could not import.');
  }
}

// File import (unchanged behaviour, file input still wired here)
function importPlanClick() {
  document.getElementById('plan-import-input').click();
}
function importPlan(e) {
  var file = e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(ev) {
    try {
      var imported = JSON.parse(ev.target.result);
      if (!Array.isArray(imported)) throw new Error('bad format');
      if (planItems.length && !confirm('Replace your current plan (' + planItems.length + ' items) with imported (' + imported.length + ' items)?')) return;
      planItems = imported;
      savePlan();
      renderPlanner();
      closeImportModal();
    } catch(err) {
      alert('Could not import — invalid file.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

// Legacy export shim (keeps any old onclick="exportPlan()" references working)
function exportPlan() { psTrack('export_plan'); openShareModal(); }

// ============================================================
// URL FILTER STATE
// ============================================================
function pushFilterState() {
  try {
    var params = new URLSearchParams();
    var filters = Array.from(activeFilters).filter(function(f) { return f !== 'all'; });
    if (filters.length) params.set('filter', filters.join(','));
    var search = document.getElementById('search-input');
    if (search && search.value) params.set('q', search.value);
    var str = params.toString();
    history.replaceState(null, '', window.location.pathname + (str ? '?' + str : ''));
  } catch(e) {}
}

function loadFilterFromURL() {
  try {
    var params = new URLSearchParams(window.location.search);
    var filter = params.get('filter');
    var q = params.get('q');
    if (filter) {
      filter.split(',').forEach(function(f) {
        f = f.trim();
        if (f) setFilter(f, true);
      });
      renderTable();
    }
    if (q) {
      var s = document.getElementById('search-input');
      if (s) { s.value = q; renderTable(); }
    }
  } catch(e) {}
}

// ============================================================
// KEYBOARD SHORTCUTS
// ============================================================
document.addEventListener('keydown', function(e) {
  if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
    var page = document.getElementById('page-progression');
    if (page && page.classList.contains('active')) {
      e.preventDefault();
      var s = document.getElementById('search-input');
      if (s) { s.focus(); s.select(); }
    }
  }
  if (e.key === 'Escape') {
    var detail = document.getElementById('detail-overlay');
    if (detail && detail.classList.contains('open')) closeDetailBtn();
  }
});

// ============================================================
// COLLECTION LOG
// ============================================================

var clogState = {
  cat: 'All',
  activeSource: null,
  filterObtained: false,
  filterMissing: false
};

// User's obtained items — keyed by item name (lowercase), value true
// When Supabase plugin data arrives, populate this from the sync:
//   clogObtained['abyssal whip'] = true;
var clogObtained = JSON.parse(localStorage.getItem('ps_clog_obtained') || '{}');
// Items the game has renamed: carry ticks saved under the old name over to the new one
(function() {
  var RENAMED = { 'dragon sword': 'dragon shortsword', "xeric's talisman (inert)": "xeric's talisman" };
  var changed = false;
  Object.keys(RENAMED).forEach(function(o) {
    if (clogObtained[o]) { clogObtained[RENAMED[o]] = true; delete clogObtained[o]; changed = true; }
  });
  if (changed) { try { localStorage.setItem('ps_clog_obtained', JSON.stringify(clogObtained)); } catch (e) {} }
})();
migrateBossDropsToClog();   // boss drops → collection log
reconcileClogToBossDrops(); // collection log → boss drops (repairs old divergence)

function saveClogObtained() {
  localStorage.setItem('ps_clog_obtained', JSON.stringify(clogObtained));
}

function toggleClogItem(name) {
  var key = name.toLowerCase();
  psTrack('tick_clog_item', { action: clogObtained[key] ? 'untick' : 'tick' });
  var obtained;
  if (clogObtained[key]) {
    delete clogObtained[key];
    obtained = false;
  } else {
    clogObtained[key] = true;
    obtained = true;
  }
  saveClogObtained();

  // Sync to boss drops
  syncClogToBossDrops(name, obtained);

  renderClogMain();
  renderClogSidebar();
  updateClogSummary();
}

function initClog() {
  if (!window.CLOG_DATA) return;
  clogState.activeSource = null;
  renderClogSidebar();
  renderClogMain();
  updateClogSummary();
}

function getClogItems() {
  if (!window.CLOG_DATA) return [];
  var items = window.CLOG_DATA;
  if (clogState.cat !== 'All') {
    items = items.filter(function(i) { return i.category === clogState.cat; });
  }
  return items;
}

function getClogSources() {
  var items = getClogItems();
  var seen = {};
  var sources = [];
  items.forEach(function(i) {
    if (!seen[i.source]) { seen[i.source] = true; sources.push(i.source); }
  });
  return sources; // preserve in-game order from CLOG_DATA sort field
}

function getSourceItems(source) {
  return getClogItems().filter(function(i) { return i.source === source; });
}

function isObtained(name) {
  return !!clogObtained[name.toLowerCase()];
}

// Collection log slots, counted the way the game does: an item listed under several collections is
// one slot; items sharing a name but with separate slots (Medallion fragment x8) carry a slotNo.
function psClogTotals() {
  var seen = {}, total = 0, got = 0;
  (window.CLOG_DATA || []).forEach(function(i) {
    var k = i.name.toLowerCase() + '|' + (i.slotNo || 1);
    if (seen[k]) return;
    seen[k] = true; total++;
    if (typeof clogObtained !== 'undefined' && clogObtained[i.name.toLowerCase()]) got++;
  });
  return { got: got, total: total };
}

function updateClogSummary() {
  var t = psClogTotals();
  var el = document.getElementById('clog-summary');
  if (el) el.textContent = t.got + ' / ' + t.total + ' obtained';
}

function renderClogSidebar() {
  var sidebar = document.getElementById('clog-sidebar');
  if (!sidebar || !window.CLOG_DATA) return;
  var sources = getClogSources();
  var html = '<button class="clog-src-btn' + (clogState.activeSource === null ? ' active' : '') + '" onclick="setClogSource(null)">Overview</button>';
  sources.forEach(function(src) {
    var srcItems = getSourceItems(src);
    var total = srcItems.length;
    var got = srcItems.filter(function(i) { return isObtained(i.name); }).length;
    var isDone = total > 0 && got === total;
    var isActive = clogState.activeSource === src;
    var label = src.length > 18 ? src.substring(0, 17) + '…' : src;
    html += '<button class="clog-src-btn' + (isDone ? ' src-done' : '') + (isActive ? ' active' : '') + '"' +
      ' onclick="setClogSource(\'' + src.replace(/'/g, "\\'") + '\')" title="' + src + '">' +
      '<span>' + label + '</span>' +
      '<span class="clog-src-count">' + got + '/' + total + '</span>' +
      '</button>';
  });
  sidebar.innerHTML = html;
}

function renderClogMain() {
  var main = document.getElementById('clog-main');
  if (!main || !window.CLOG_DATA) return;

  // No source selected — show overview grid of all sources in current category
  if (!clogState.activeSource) {
    renderClogOverview(main);
    return;
  }

  var search = (document.getElementById('clog-search') || {}).value || '';
  search = search.toLowerCase().trim();

  var source = clogState.activeSource;
  var items = getSourceItems(source);

  if (search) {
    items = items.filter(function(i) { return i.name.toLowerCase().indexOf(search) !== -1; });
  }
  if (clogState.filterObtained) {
    items = items.filter(function(i) { return isObtained(i.name); });
  }
  if (clogState.filterMissing) {
    items = items.filter(function(i) { return !isObtained(i.name); });
  }

  var allItems = getSourceItems(source);
  var total = allItems.length;
  var got = allItems.filter(function(i) { return isObtained(i.name); }).length;
  var pct = total > 0 ? Math.round((got / total) * 100) : 0;
  var progColor = pct === 100 ? 'var(--js-4)' : pct >= 50 ? 'var(--js-13)' : pct >= 25 ? 'var(--js-6)' : 'var(--js-14)';

  var html = '<div style="margin-bottom:10px">' +
    '<button onclick="setClogSource(null)" style="background:none;border:none;color:var(--text-muted);font-family:\'Cinzel\',serif;font-size:0.7rem;letter-spacing:0.05em;cursor:pointer;padding:0;margin-bottom:10px;" ' +
    'onmouseover="this.style.color=\'var(--gold-light)\'" onmouseout="this.style.color=\'var(--text-muted)\'">' +
    '← Back to overview</button>' +
    '</div>' +
    '<div class="clog-src-header">' +
    '<span class="clog-src-title">' + source + '</span>' +
    '<span class="clog-src-meta">' + got + ' / ' + total + ' items</span>' +
    '</div>' +
    '<div class="clog-prog-bar"><div class="clog-prog-fill" style="width:' + pct + '%;background:' + progColor + '"></div></div>';

  if (!items.length) {
    html += '<div class="clog-empty">No items match your current filters.</div>';
  } else {
    html += '<div class="clog-item-grid">';
    items.forEach(function(item) {
      var obtained = isObtained(item.name);
      var iconUrl = psItemIcon(item.name);
      var rateHtml = '';
      if (item.rate && !obtained) {
        rateHtml = '<span class="clog-item-rate">' + item.rate + '</span>';
      }
      html += '<div class="clog-item-tile' + (obtained ? ' obtained' : '') + '" ' +
        'onclick="toggleClogItem(\'' + item.name.replace(/'/g, "\\'") + '\')" title="Click to toggle obtained">' +
        '<img class="clog-item-icon" loading="lazy" src="' + iconUrl + '" alt="" onerror="this.style.display=\'none\'">' +
        '<span class="clog-item-name">' + item.name + '</span>' +
        (obtained ? '<span class="clog-item-hint">✓ obtained</span>' : rateHtml) +
        planAddBtn('clog', item.name, 'path-add-tile') +
        '</div>';
    });
    html += '</div>';
  }

  main.innerHTML = html;
}

function renderClogOverview(main) {
  var sources = getClogSources();
  if (!sources.length) {
    main.innerHTML = '<div class="clog-empty">No sources found.</div>';
    return;
  }

  var search = (document.getElementById('clog-search') || {}).value || '';
  search = search.toLowerCase().trim();
  if (search) {
    // Match source name OR any item within the source
    sources = sources.filter(function(s) {
      if (s.toLowerCase().indexOf(search) !== -1) return true;
      return getSourceItems(s).some(function(i) {
        return i.name.toLowerCase().indexOf(search) !== -1;
      });
    });
  }

  // Split into completed vs in-progress vs not-started
  var completed = [], inProgress = [], notStarted = [];
  sources.forEach(function(src) {
    var items = getSourceItems(src);
    var total = items.length;
    var got = items.filter(function(i) { return isObtained(i.name); }).length;
    if (total === 0) return;
    if (got === total) completed.push(src);
    else if (got > 0) inProgress.push(src);
    else notStarted.push(src);
  });

  var html = '';

  function renderSection(label, list) {
    if (!list.length) return;
    html += '<div class="clog-section-divider">' + label + '</div>';
    html += '<div class="clog-overview-grid">';
    list.forEach(function(src) {
      var items = getSourceItems(src);
      var total = items.length;
      var got = items.filter(function(i) { return isObtained(i.name); }).length;
      var pct = total > 0 ? Math.round((got / total) * 100) : 0;
      var progColor = pct === 100 ? 'var(--js-4)' : pct >= 50 ? 'var(--js-13)' : pct >= 25 ? 'var(--js-6)' : 'var(--js-14)';
      var isDone = got === total && total > 0;
      // When search active, show why this source matched
      var matchBadge = '';
      if (search) {
        var sourceMatch = src.toLowerCase().indexOf(search) !== -1;
        var matchCount = items.filter(function(i) {
          return i.name.toLowerCase().indexOf(search) !== -1;
        }).length;
        if (sourceMatch && matchCount > 0) {
          matchBadge = '<div class="clog-match-badge">' + matchCount + ' item' + (matchCount !== 1 ? 's' : '') + ' match</div>';
        } else if (matchCount > 0) {
          matchBadge = '<div class="clog-match-badge">' + matchCount + ' item' + (matchCount !== 1 ? 's' : '') + ' match</div>';
        }
        // If source name matched but no items, no badge needed — the name itself is the match
      }
      html += '<div class="clog-overview-card' + (isDone ? ' ov-done' : '') + '" onclick="setClogSource(\'' + src.replace(/'/g, "\\'") + '\')">' +
        '<div class="clog-overview-name">' + src + '</div>' +
        matchBadge +
        '<div class="clog-overview-count">' + got + ' / ' + total + ' items</div>' +
        '<div class="clog-prog-bar" style="height:5px;margin-bottom:4px"><div class="clog-prog-fill" style="width:' + pct + '%;background:' + progColor + '"></div></div>' +
        '<div class="clog-overview-pct">' + pct + '%</div>' +
        '</div>';
    });
    html += '</div>';
  }

  if (inProgress.length) renderSection('In progress', inProgress);
  if (notStarted.length) renderSection('Not started', notStarted);
  if (completed.length) renderSection('Completed', completed);

  if (!html) html = '<div class="clog-empty">No sources match your search.</div>';
  main.innerHTML = html;
}

function setClogCat(cat, el) {
  clogState.cat = cat;
  clogState.activeSource = null; // always show overview on category change
  document.querySelectorAll('.clog-cat-tab').forEach(function(t) { t.classList.remove('active'); });
  if (el) el.classList.add('active');
  var hashSuffix = cat === 'All' ? '' : '/' + cat.toLowerCase();
  history.replaceState(null, '', location.pathname + '#clog' + hashSuffix);
  renderClogSidebar();
  renderClogMain();
  updateClogSummary();
}

function setClogSource(source) {
  clogState.activeSource = source;
  // When entering a source from a search, keep the search so items are pre-filtered.
  // When going back to overview (source=null), also keep search so tiles stay filtered.
  // Only clear search explicitly via the X or when user types something new.
  // Close mobile sidebar
  var sidebar = document.getElementById('clog-sidebar');
  if (sidebar) sidebar.classList.remove('mob-open');
  var toggle = document.getElementById('clog-mob-toggle');
  if (toggle) toggle.textContent = '▼ Browse sources';
  renderClogSidebar();
  renderClogMain();
  // Scroll main panel to top
  var main = document.getElementById('clog-main');
  if (main) main.scrollTop = 0;
}

function toggleClogFilter(type) {
  if (type === 'obtained') {
    clogState.filterObtained = !clogState.filterObtained;
    if (clogState.filterObtained) clogState.filterMissing = false;
    document.getElementById('clog-f-missing').classList.remove('active');
    document.getElementById('clog-f-obtained').classList.toggle('active', clogState.filterObtained);
  } else {
    clogState.filterMissing = !clogState.filterMissing;
    if (clogState.filterMissing) clogState.filterObtained = false;
    document.getElementById('clog-f-obtained').classList.remove('active');
    document.getElementById('clog-f-missing').classList.toggle('active', clogState.filterMissing);
  }
  renderClogMain();
}

function toggleClogSidebar() {
  var sidebar = document.getElementById('clog-sidebar');
  var toggle = document.getElementById('clog-mob-toggle');
  if (!sidebar) return;
  var open = sidebar.classList.toggle('mob-open');
  if (toggle) toggle.textContent = open ? '▲ Hide sources' : '▼ Browse sources';
}

// ============================================================
// FRIEND / GROUP COMPARISON
// ============================================================

// OSRS in-game skill panel order (3-col grid, row by row)
const CMP_SKILL_ORDER = [
  'Attack',      'Hitpoints',    'Mining',
  'Strength',    'Agility',      'Smithing',
  'Defence',     'Herblore',     'Fishing',
  'Ranged',      'Thieving',     'Cooking',
  'Prayer',      'Crafting',     'Firemaking',
  'Magic',       'Fletching',    'Woodcutting',
  'Runecraft',   'Slayer',       'Farming',
  'Construction','Hunter',       'Sailing',
];

// Player slot colours — cycle through for bars/highlights
const CMP_COLORS = ['var(--js-2)','var(--js-1)','var(--js-5)','var(--js-3)','var(--js-11)','var(--js-10)'];

// Isolated state — array of {id, rsn, stats, kc} | null per slot
var compareSlots = [];   // array of slot data (null = not yet loaded)
var compareSlotCount = 0; // ever-incrementing ID counter

// ── Pure helper functions (no globals read) ──────────────────

function cmpCombatLevel(s) {
  if (!s || !Object.keys(s).length) return 3;
  const def = s.defence || 1, hp = s.hitpoints || 10, pray = s.prayer || 1;
  const atk = s.attack || 1, str = s.strength || 1;
  const rng = s.ranged || 1, mag = s.magic || 1;
  return Math.floor(
    0.25 * (def + hp + Math.floor(pray / 2)) +
    Math.max(0.325 * (atk + str), 0.325 * Math.floor(rng * 1.5), 0.325 * Math.floor(mag * 1.5))
  );
}

function cmpTotalLevel(s) {
  if (!s) return 0;
  return SKILLS.reduce((sum, sk) => sum + (s[sk.name.toLowerCase()] || 1), 0);
}

// tierMin / tierMax are list POSITIONS (from psTierRanges), not IDs.
function cmpUnlockCount(stats, tierMin, tierMax) {
  if (!stats || !Object.keys(stats).length) return 0;
  const cb = cmpCombatLevel(stats);
  const tot = cmpTotalLevel(stats);
  let count = 0;
  for (const item of getActiveData()) {
    if (item._pos < tierMin || item._pos > tierMax) continue;
    const reqs = parseSkillReqs(item.skillReqs);
    if (!reqs.length) { count++; continue; }
    let ok = true;
    for (const req of reqs) {
      if (req.isQP) continue;
      const key = req.skill.toLowerCase();
      const have = key === 'combat' ? cb : (key === 'total level' || key === 'total') ? tot : (stats[key] || 1);
      if (have < req.level) { ok = false; break; }
    }
    if (ok) count++;
  }
  return count;
}

// ── Slot DOM management ───────────────────────────────────────

function renderCompareSlotInputs() {
  const container = document.getElementById('cmp-slots');
  if (!container) return;
  const addBtn = document.getElementById('cmp-add-btn');
  if (addBtn) addBtn.style.display = compareSlotCount >= 6 ? 'none' : '';

  container.innerHTML = compareSlots.map((slot, idx) => {
    const canRemove = compareSlots.length > 2;
    return `<div class="cmp-slot" id="cmp-slot-${slot.id}">
      ${canRemove ? `<button class="cmp-slot-remove" onclick="removeCompareSlot(${slot.id})" title="Remove">✕</button>` : ''}
      <label>Player ${idx + 1}</label>
      <div class="cpi-row">
        <input type="text" id="cmp-rsn-${slot.id}" placeholder="Enter RSN…"
          value="${slot.rsn || ''}"
          onkeydown="if(event.key==='Enter') loadComparePlayer(${slot.id})">
        <button class="btn" onclick="loadComparePlayer(${slot.id})">Lookup</button>
        <button class="btn btn-ghost" onclick="loadCompareFromMyStats(${slot.id})" title="Use your currently loaded stats">Use Mine</button>
      </div>
      <div id="cmp-status-${slot.id}" class="compare-status ${slot.statusCls || ''}">${slot.statusMsg || ''}</div>
    </div>`;
  }).join('');
}

function addCompareSlot() {
  if (compareSlots.length >= 6) return;
  psTrack('compare_add_slot', { slots: compareSlots.length + 1 });
  compareSlotCount++;
  compareSlots.push({ id: compareSlotCount, rsn: '', stats: null, kc: null, statusCls: '', statusMsg: '' });
  renderCompareSlotInputs();
}

function removeCompareSlot(id) {
  if (compareSlots.length <= 2) return;
  compareSlots = compareSlots.filter(s => s.id !== id);
  renderCompareSlotInputs();
  renderCompare();
}

function clearAllCompareSlots() {
  compareSlots = [];
  compareSlotCount = 0;
  // Re-initialise with two empty slots
  initCompareSlots();
  renderCompare();
}

function initCompareSlots() {
  compareSlots = [];
  compareSlotCount = 2;
  compareSlots.push({ id: 1, rsn: '', stats: null, kc: null, statusCls: '', statusMsg: '' });
  compareSlots.push({ id: 2, rsn: '', stats: null, kc: null, statusCls: '', statusMsg: '' });
  renderCompareSlotInputs();
}

// ── Hiscores fetch (unchanged, still isolated) ────────────────

async function fetchHiscoresForCompare(rsn) {
  // Fetched via our own Cloudflare Worker proxy (no third-party CORS proxies).
  const HISCORES_PROXY_URL = 'https://progressscape-hiscores-proxy.whippahh.workers.dev';
  const proxyUrl = `${HISCORES_PROXY_URL}?player=${encodeURIComponent(rsn)}`;
  const skillMap = {
    'Attack':'attack','Defence':'defence','Strength':'strength','Hitpoints':'hitpoints',
    'Ranged':'ranged','Prayer':'prayer','Magic':'magic','Cooking':'cooking',
    'Woodcutting':'woodcutting','Fletching':'fletching','Fishing':'fishing',
    'Firemaking':'firemaking','Crafting':'crafting','Smithing':'smithing',
    'Mining':'mining','Herblore':'herblore','Agility':'agility','Thieving':'thieving',
    'Slayer':'slayer','Farming':'farming','Runecraft':'runecraft','Hunter':'hunter',
    'Construction':'construction','Sailing':'sailing'
  };
  try {
    const resp = await fetch(proxyUrl);
    if (resp.ok) {
      const data = await resp.json();
      if (data && (data.skills || data.activities)) {
        const stats = {}, xp = {};
        (data.skills || []).forEach(s => {
          const key = skillMap[s.name];
          if (key && s.level > 0) stats[key] = Math.max(1, s.level);
          if (key && s.xp >= 0) xp[key] = s.xp;
          if (s.name === 'Overall' && s.xp > 0) xp.overall = s.xp;
        });
        const kc = psKcFromActivities(data.activities);
        return { stats, kc, xp };
      }
    }
  } catch { /* falls through to error below */ }
  throw new Error('Player not found or Hiscores unavailable');
}

async function loadComparePlayer(id) {
  const slot = compareSlots.find(s => s.id === id);
  if (!slot) return;
  const input = document.getElementById('cmp-rsn-' + id);
  const statusEl = document.getElementById('cmp-status-' + id);
  const rsn = input ? input.value.trim() : '';
  if (!rsn) return;
  if (!/^[A-Za-z0-9 _-]{1,12}$/.test(rsn)) {
    slot.statusCls = 'error'; slot.statusMsg = '✗ That isn\'t a valid OSRS name.';
    if (statusEl) { statusEl.className = 'compare-status error'; statusEl.textContent = slot.statusMsg; }
    return;
  }
  slot.rsn = rsn;
  slot.stats = null; slot.kc = null; slot.xp = null; slot.done = null; slot.clog = null;
  slot.statusCls = 'loading'; slot.statusMsg = '⏳ Looking up ' + rsn + '…';
  if (statusEl) { statusEl.className = 'compare-status loading'; statusEl.textContent = slot.statusMsg; }
  try {
    // hiscores plus whatever they've synced with the plugin (quests, diaries, log)
    const m = await psLoadMember(rsn);
    if (slot.rsn !== rsn) return;                // looked up someone else in this slot meanwhile
    if (m.error) throw new Error('Player not found or Hiscores unavailable');
    slot.stats = m.stats; slot.kc = m.kc; slot.xp = m.xp;
    slot.done = m.plugin ? m.done : null;        // null = not known
    slot.clog = Object.keys(m.clog).length ? m.clog : null;
    slot.statusCls = 'success'; slot.statusMsg = '✓ Loaded ' + rsn + (m.plugin ? '' : ' (hiscores only)');
    if (statusEl) { statusEl.className = 'compare-status success'; statusEl.textContent = slot.statusMsg; }
  } catch (e) {
    slot.statusCls = 'error'; slot.statusMsg = '✗ ' + e.message;
    if (statusEl) { statusEl.className = 'compare-status error'; statusEl.textContent = slot.statusMsg; }
  }
  renderCompare();
}

function loadCompareFromMyStats(id) {
  const slot = compareSlots.find(s => s.id === id);
  if (!slot) return;
  const statusEl = document.getElementById('cmp-status-' + id);
  const hasRealStats = playerStats && Object.values(playerStats).some(v => v > 1);
  if (!hasRealStats) {
    slot.statusCls = 'error'; slot.statusMsg = '✗ No stats loaded — use Lookup or enter stats manually first.';
    if (statusEl) { statusEl.className = 'compare-status error'; statusEl.textContent = slot.statusMsg; }
    return;
  }
  const rsnStatsEl = document.getElementById('rsn-input-stats');
  const rsnEl = document.getElementById('rsn-input');
  const rsn = (rsnStatsEl && rsnStatsEl.value.trim())
           || (rsnEl && rsnEl.value.trim())
           || 'You';
  slot.rsn = rsn;
  slot.stats = Object.assign({}, playerStats);
  slot.kc = Object.assign({}, bossKC);
  slot.xp = Object.assign({}, playerXP);
  slot.done = completedSet.size ? new Set(completedSet) : null;
  const myLog = Object.keys(clogObtained).filter(k => clogObtained[k]);
  slot.clog = myLog.length ? Object.fromEntries(myLog.map(k => [k, true])) : null;
  slot.statusCls = 'success'; slot.statusMsg = '✓ Using your current stats';
  const input = document.getElementById('cmp-rsn-' + id);
  if (input) input.value = rsn;
  if (statusEl) { statusEl.className = 'compare-status success'; statusEl.textContent = slot.statusMsg; }
  renderCompare();
}

// ── Render ────────────────────────────────────────────────────

function renderCompare() {
  const el = document.getElementById('compare-results');
  if (!el) return;

  const loaded = compareSlots.filter(s => s.stats !== null);

  if (loaded.length === 0) { el.innerHTML = ''; return; }
  if (loaded.length === 1) {
    el.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem;font-style:italic;padding:1rem 0">
      Loaded <strong style="color:var(--text-light)">${loaded[0].rsn}</strong>. Load at least one more player to compare.
    </p>`;
    return;
  }

  const tierColors = { early:'var(--js-1)', mid:'var(--js-2)', late:'var(--js-3)', end:'var(--gold)' };

  // ── Summary cards ─────────────────────────────────────────
  function summaryCards() {
    const maxTot = Math.max(...loaded.map(p => cmpTotalLevel(p.stats)));
    const maxCB  = Math.max(...loaded.map(p => cmpCombatLevel(p.stats)));
    const maxUnl = Math.max(...loaded.map(p => cmpUnlockCount(p.stats, 1, Infinity)));
    const txp = p => (p.xp && p.xp.overall) || null;
    const maxXp = Math.max(...loaded.map(p => txp(p) || 0));
    return loaded.map((p, i) => {
      const tot = cmpTotalLevel(p.stats);
      const xpT = txp(p);
      const cb  = cmpCombatLevel(p.stats);
      const unl = cmpUnlockCount(p.stats, 1, Infinity);
      return `<div class="cmp-summary-card">
        <div class="csn" style="border-left:3px solid ${CMP_COLORS[i % CMP_COLORS.length]};padding-left:0.5rem">${p.rsn}</div>
        <div class="cmp-stat-row"><span>Total Level</span><span class="val ${tot === maxTot ? 'win' : ''}">${tot.toLocaleString()}</span></div>
        <div class="cmp-stat-row"><span>Total XP</span><span class="val ${xpT && xpT === maxXp ? 'win' : ''}" title="${xpT ? Math.floor(xpT).toLocaleString() + ' xp' : ''}">${xpT ? psFmtXp(xpT) : '—'}</span></div>
        <div class="cmp-stat-row"><span>Combat Level</span><span class="val ${cb === maxCB ? 'win' : ''}">${cb}</span></div>
        <div class="cmp-stat-row"><span>Entries Unlockable</span><span class="val ${unl === maxUnl ? 'win' : ''}">${unl}</span></div>
      </div>`;
    }).join('');
  }

  // ── Tier unlock bars ──────────────────────────────────────
  function tierSection() {
    const _rg = psTierRanges(getActiveData());
    return TIERS.map(t => {
      const r = _rg[t.id];
      const total = Math.max(0, r[1] - r[0] + 1);
      const bars = loaded.map((p, i) => {
        const u = cmpUnlockCount(p.stats, r[0], r[1]);
        const pct = total > 0 ? Math.round(u / total * 100) : 0;
        const col = CMP_COLORS[i % CMP_COLORS.length];
        return `<div class="cmp-tier-bar-row">
          <span class="pname" title="${p.rsn}">${p.rsn}</span>
          <div class="cmp-tier-bar-track"><div class="cmp-tier-bar-fill" style="width:${pct}%;background:${col}"></div></div>
          <span class="pct">${pct}%</span>
        </div>`;
      }).join('');
      return `<div class="cmp-tier-card">
        <div class="cmp-tier-label">${t.label}</div>
        <div class="cmp-tier-bars">${bars}</div>
      </div>`;
    }).join('');
  }

  // ── Skill grid (OSRS order) ───────────────────────────────
  function skillGrid() {
    // Build icon lookup from SKILLS array
    const iconMap = {};
    SKILLS.forEach(sk => { iconMap[sk.name] = sk.icon; });

    return CMP_SKILL_ORDER.map(skillName => {
      const key = skillName.toLowerCase();
      const vals = loaded.map(p => p.stats[key] || 1);
      // XP decides the winner when every player has it (so two 99s still rank by XP)
      const xps = loaded.map(p => (p.xp && p.xp[key] != null) ? p.xp[key] : null);
      const useXp = xps.every(x => x != null);
      const score = useXp ? xps : vals;
      const maxVal = Math.max(...score);
      const minVal = Math.min(...score);
      const valSpans = vals.map((v, i) => {
        const sc = score[i];
        const cls = vals.length > 1 ? (sc === maxVal && maxVal !== minVal ? 'win' : sc === minVal && maxVal !== minVal ? 'lose' : 'tie') : 'tie';
        const x = xps[i];
        return (i > 0 ? '<span class="sdiv">·</span>' : '') +
               `<span class="sv ${cls}"${x != null ? ` title="${Math.floor(x).toLocaleString()} xp"` : ''}>${v}${x != null ? `<small class="sv-xp">${psFmtXp(x)}</small>` : ''}</span>`;
      }).join('');
      return `<div class="cmp-skill-row">
        <img src="${iconMap[skillName] || ''}" alt="">
        <span class="sname">${skillName}</span>
        <div class="cmp-skill-vals">${valSpans}</div>
      </div>`;
    }).join('');
  }

  // ── Boss KC table ─────────────────────────────────────────
  function kcTable() {
    const bosses = SPINE_DATA.filter(i => i.type === 'Boss' || i.entryType === 'boss');
    const rows = bosses.filter(i => loaded.some(p => (p.kc[i.order] || 0) > 0));
    if (!rows.length) return '<p style="color:var(--text-muted);font-size:0.88rem;font-style:italic;padding:0.5rem 0">No boss KC found for any loaded player.</p>';
    rows.sort((x, y) => {
      const sumY = loaded.reduce((s, p) => s + (p.kc[y.order] || 0), 0);
      const sumX = loaded.reduce((s, p) => s + (p.kc[x.order] || 0), 0);
      return sumY - sumX;
    });
    const header = `<tr><th>Boss</th>${loaded.map(p => `<th>${p.rsn}</th>`).join('')}</tr>`;
    const body = rows.map(i => {
      const vals = loaded.map(p => p.kc[i.order] || 0);
      const maxKC = Math.max(...vals);
      const cells = vals.map((v, idx) => {
        const cls = v === maxKC && maxKC > 0 && vals.filter(x => x === maxKC).length < vals.length ? 'win'
                  : v < maxKC && maxKC > 0 && v > 0 ? 'lose' : '';
        return `<td class="${cls}">${v > 0 ? v.toLocaleString() : '—'}</td>`;
      }).join('');
      return `<tr><td>${i.name}</td>${cells}</tr>`;
    }).join('');
    return `<div class="cmp-kc-wrap" style="overflow-x:auto"><table class="cmp-kc-table"><thead>${header}</thead><tbody>${body}</tbody></table></div>`;
  }

  // ── Quests, diaries, collection log (from the plugin, or ticked by hand for "Use Mine") ──
  // field: 'done' or 'clog'. A player without that data shows as "not synced", never as 0.
  function cmpBars(field, total, countFn) {
    const vals = loaded.map(p => p[field] ? countFn(p) : null);
    return `<div class="cmp-tier-card"><div class="cmp-tier-bars">` + loaded.map((p, i) => {
      const v = vals[i];
      return `<div class="cmp-tier-bar-row cmp-wide">
        <span class="pname" title="${p.rsn}">${p.rsn}</span>
        <div class="cmp-tier-bar-track"><div class="cmp-tier-bar-fill" style="width:${v == null ? 0 : Math.round(v / total * 100)}%;background:${CMP_COLORS[i % CMP_COLORS.length]}"></div></div>
        <span class="pct">${v == null ? 'not synced' : v.toLocaleString() + ' / ' + total.toLocaleString()}</span>
      </div>`; }).join('') + '</div></div>';
  }
  function cmpNeedPlugin(what) {
    return `<p class="cmp-none">Nobody here has synced their ${what} yet. It fills in once they use the ProgressScape RuneLite plugin.</p>`;
  }
  function cmpTick(known, has) {
    return known ? (has ? '<td class="win">✓<span class="ps-sr">done</span></td>' : '<td class="cmp-no">–<span class="ps-sr">not done</span></td>')
                 : '<td class="cmp-no">?<span class="ps-sr">not known</span></td>';
  }
  const headRow = first => `<tr><th>${first}</th>${loaded.map(p => `<th>${p.rsn}</th>`).join('')}</tr>`;
  const cmpTable = (first, body) => `<div class="cmp-kc-wrap" style="overflow-x:auto"><table class="cmp-kc-table"><thead>${headRow(first)}</thead><tbody>${body}</tbody></table></div>`;
  // rows where the players with data don't all match
  function cmpDiffs(field, items, has, label, noun) {
    const known = loaded.filter(p => p[field]);
    if (known.length < 2) return '';
    const diff = items.filter(it => { const n = known.filter(p => has(p, it)).length; return n > 0 && n < known.length; });
    if (!diff.length) return `<p class="cmp-none">No differences: you have all the same ${noun}.</p>`;
    const LIM = 150;
    return `<details class="cmp-more"><summary>Show the ${diff.length.toLocaleString()} ${noun} you differ on</summary>` +
      cmpTable(label, diff.slice(0, LIM).map(it => `<tr><td>${_psEsc(it.name)}</td>${loaded.map(p => cmpTick(!!p[field], p[field] && has(p, it))).join('')}</tr>`).join('')) +
      (diff.length > LIM ? `<p class="cmp-none">Showing the first ${LIM}.</p>` : '') + '</details>';
  }
  const uniq = (list, key) => { const seen = {}; return list.filter(x => { const k = key(x); if (seen[k]) return false; seen[k] = 1; return true; }); };
  const doneHas = (p, e) => p.done.has(e.order);

  function questSection() {
    if (!loaded.some(p => p.done)) return cmpNeedPlugin('quests');
    const qs = uniq(getActiveData().filter(e => e.type === 'Quest' || e.type === 'Miniquest'), e => e.order);
    return cmpBars('done', psQuestCount(new Set()).total, p => psQuestCount(p.done).done) + cmpDiffs('done', qs, doneHas, 'Quest', 'quests');
  }
  function diarySection() {
    if (!loaded.some(p => p.done)) return cmpNeedPlugin('diaries');
    const ds = uniq(getActiveData().filter(e => e.type === 'Diary'), e => e.order);
    const T = ['Easy', 'Medium', 'Hard', 'Elite'], reg = {};
    ds.forEach(e => { const m = /^(Easy|Medium|Hard|Elite) (.+) Diary$/.exec(e.name); if (m) (reg[m[2]] = reg[m[2]] || {})[m[1]] = e.order; });
    const body = Object.keys(reg).sort().map(k => `<tr><td>${_psEsc(k)}</td>` + loaded.map(p => p.done
      ? `<td><span class="cmp-pips">${T.map(t => { const d = p.done.has(reg[k][t]); return `<i class="${d ? 'on' : ''}" title="${t}: ${d ? 'done' : 'not done'}">${t === 'Elite' ? 'El' : t[0]}<span class="ps-sr">${t} ${d ? 'done' : 'not done'}</span></i>`; }).join('')}</span></td>`
      : '<td class="cmp-no">?<span class="ps-sr">not known</span></td>').join('') + '</tr>').join('');
    return cmpBars('done', ds.length, p => ds.filter(e => p.done.has(e.order)).length) + '<div style="height:0.6rem"></div>' + cmpTable('Diary', body);
  }
  function clogSection() {
    if (typeof CLOG_DATA === 'undefined' || !loaded.some(p => p.clog)) return cmpNeedPlugin('collection log');
    const items = uniq(CLOG_DATA, x => x.name.toLowerCase() + '|' + (x.slotNo || 1));
    const has = (p, it) => !!p.clog[it.name.toLowerCase()];
    const cats = uniq(CLOG_DATA, x => x.category).map(x => x.category);
    const body = cats.map(c => {
      const list = uniq(CLOG_DATA.filter(x => x.category === c), x => x.name.toLowerCase() + '|' + (x.slotNo || 1));
      const v = loaded.map(p => p.clog ? list.filter(it => has(p, it)).length : null), kn = v.filter(x => x != null), mx = Math.max(...kn), mn = Math.min(...kn);
      return `<tr><td>${c} <small class="cmp-of">of ${list.length.toLocaleString()}</small></td>` + v.map(x => x == null ? '<td class="cmp-no">?<span class="ps-sr">not known</span></td>'
        : `<td class="${mx !== mn && x === mx ? 'win' : ''}">${x.toLocaleString()}</td>`).join('') + '</tr>';
    }).join('');
    return cmpBars('clog', items.length, p => items.filter(it => has(p, it)).length) + '<div style="height:0.6rem"></div>' + cmpTable('Section', body) +
      cmpDiffs('clog', uniq(items, x => x.name.toLowerCase()), has, 'Item', 'log items');
  }

  // ── Legend ────────────────────────────────────────────────
  const legend = loaded.map((p, i) =>
    `<span style="display:inline-flex;align-items:center;gap:0.3rem;margin-right:0.75rem">
      <span style="width:10px;height:10px;border-radius:2px;background:${CMP_COLORS[i % CMP_COLORS.length]};display:inline-block;flex-shrink:0"></span>
      <span style="font-size:0.82rem;color:var(--text-muted)">${p.rsn}</span>
    </span>`
  ).join('');

  el.innerHTML = `
    <div style="margin-bottom:1rem">${legend}</div>

    <div class="cmp-section-title">Overview</div>
    <div class="cmp-summary">${summaryCards()}</div>

    <div class="cmp-section-title">Content Unlockable by Tier
      <span style="font-weight:400;letter-spacing:0;text-transform:none;font-family:'Source Sans 3',sans-serif;font-size:0.78rem;color:var(--text-muted);margin-left:0.5rem">(skill reqs met, excl. QP &amp; quest prereqs)</span>
    </div>
    <div class="cmp-tier-grid">${tierSection()}</div>

    <div class="cmp-section-title">Skills</div>
    <div class="cmp-skills">${skillGrid()}</div>

    <div class="cmp-section-title">Boss Kill Count</div>
    ${kcTable()}

    <div class="cmp-section-title">Quest Completions</div>
    ${questSection()}

    <div class="cmp-section-title">Achievement Diaries</div>
    ${diarySection()}

    <div class="cmp-section-title">Collection Log</div>
    ${clogSection()}
  `;
}

// Hook into showPage

// ============================================================
// BOSS TRACKER
// ============================================================

// ── Boss rich data helper ────────────────────────────────────────
// Merges SPINE_DATA stub with BOSS_DATA enrichment.
// Returns a unified boss object with normalised drops:
//   { name, rate, id, qty, gphr }
// Boss pictures live in img/bosses (small copies of the wiki's). Names listed here load from there;
// anything else falls back to the wiki. To add one: save img/bosses/<name>.webp and add <name> below.
var PS_BOSS_IMG = 'abyssal_sire amoxliatl araxxor barbarian_assault blood_moon brutus bryophyta callisto cerberus chambers_of_xeric chaos_elemental combat_achievements commander_zilyana corporeal_beast corrupted_hunllef crazy_archaeologist crystalline_hunllef dagannoth_rex demonic_brutus demonic_gorilla deranged_archaeologist doom_of_mokhaiotl duke_sucellus general_graardor giant_mole grotesque_guardians hespori k_ril_tsutsaroth kalphite_queen king_black_dragon kraken kree_arra nex obor royal_titans sarachnis scorpia scurrius shellbane_gryphon skotizo sol_heredit tempoross the_hueycoatl the_leviathan the_mimic the_nightmare the_whisperer theatre_of_blood thermonuclear_smoke_devil tombs_of_amascut tormented_demon tzkal_zuk tztok_jad vardorvis venenatis vet_ion vorkath wintertodt yama zalcano zulrah'.split(' ');
var PS_BOSS_IMG_ALIAS = { 'abyssal_sire_(phase_1)': 'abyssal_sire', 'chambers_of_xeric_logo': 'chambers_of_xeric', 'theatre_of_blood_logo': 'theatre_of_blood',
  'tormented_demon_(1)': 'tormented_demon', 'zulrah_(serpentine)': 'zulrah' };
// names the wiki doesn't have -> the file it does have
var PS_WIKI_IMG_FIX = { 'Alchemical_Hydra.png': 'Alchemical_Hydra_(serpentine).png', 'Phantom_Muspah.png': 'Phantom_Muspah_(ranged).png', 'Barrows_brothers.png': 'Barrows_minigame.png' };
function psBossImg(url) {
  if (!url) return url;
  var file = decodeURIComponent(String(url).split('/').pop());
  var k = file.replace(/\.\w+$/, '').toLowerCase().replace(/[^a-z0-9()]+/g, '_').replace(/^_+|_+$/g, '');
  k = PS_BOSS_IMG_ALIAS[k] || k;
  if (PS_BOSS_IMG.indexOf(k) >= 0) return 'img/bosses/' + k + '.webp';
  return PS_WIKI_IMG_FIX[file] ? PS_WIMG + PS_WIKI_IMG_FIX[file] : url;
}
function getBossRichData(spineItem) {
  var rich = bossFor(spineItem);
  var merged = Object.assign({}, spineItem);
  if (rich) {
    merged.image        = psBossImg(rich.image) || null;
    merged.location     = rich.location     || spineItem.location || '';
    merged.weakness     = rich.weakness     || null;
    merged.combatLevel  = rich.combatLevel  || null;
    merged.killsPerHour = rich.killsPerHour || null;
    merged.petName      = rich.petName      || null;
    merged.petRate      = rich.petRate      || null;
    merged.instanced    = rich.instanced    != null ? rich.instanced    : null;
    merged.wilderness   = rich.wilderness   != null ? rich.wilderness   : null;
    merged.multiCombat  = rich.multiCombat  != null ? rich.multiCombat  : null;
    merged.skillReqsParsed = rich.skillReqsParsed || {};
    // Normalise drops to {name, rate, id, qty, gphr}
    if (rich.drops && rich.drops.length) {
      merged.drops = rich.drops;
    } else {
      merged.drops = (spineItem.notableDrops || []).map(function(d) {
        return { name: d[0], rate: d[1], id: d[2] || null, qty: 1, gphr: true };
      });
    }
  } else {
    merged.drops = (spineItem.notableDrops || []).map(function(d) {
      return { name: d[0], rate: d[1], id: d[2] || null, qty: 1, gphr: true };
    });
  }
  return merged;
}

var btActiveFilter = 'all';
var btCanKillOnly  = false;
var btSort = 'az'; // 'az', 'za', 'difficulty-asc', 'difficulty-desc', 'kc-asc', 'kc-desc'

function setBtSort(sort) {
  btSort = sort;
  renderBossTracker();
}

// Paired bosses — show two KC inputs in one card
// key: spine name, value: {a: label, b: label}
var PAIRED_BOSSES = {
  'Venenatis and Spindel':   { a: 'Venenatis', b: 'Spindel' },
  'Callisto and Artio':      { a: 'Callisto',  b: 'Artio' },
  "Vet'ion and Calvar'ion":  { a: "Vet'ion",   b: "Calvar'ion" },
};

function getPairedKC(order) {
  return bossKC[order + '_b'] || 0;
}
function updatePairedKC(order, value) {
  bossKC[order + '_b'] = Math.max(0, parseInt(value) || 0);
  saveToStorage();
  clearTimeout(_kcDebounceTimers[order + '_b']);
  _kcDebounceTimers[order + '_b'] = setTimeout(function() {
    refreshBossCard(order);
  }, 600);
}

function setBtFilter(filter, el) {
  btActiveFilter = filter;
  document.querySelectorAll('[data-btfilter]').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.btfilter === filter);
  });
  renderBossTracker();
}

function toggleBtCanKill(el) {
  btCanKillOnly = !btCanKillOnly;
  if (el) el.classList.toggle('active', btCanKillOnly);
  renderBossTracker();
}

// Returns true if the player meets all skill + quest reqs for this boss.
// Uses skillReqsParsed from BOSS_DATA (fast path), falls back to text parsing.
// Returns null if no player stats are loaded.
function bossCanKill(spineItem) {
  var hasStats = Object.keys(playerStats).length > 0;
  if (!hasStats) return null;

  var rich = bossFor(spineItem);
  var parsed = rich && rich.skillReqsParsed && Object.keys(rich.skillReqsParsed).length
    ? rich.skillReqsParsed : null;

  if (parsed) {
    for (var skill in parsed) {
      if ((playerStats[skill.toLowerCase()] || 1) < parsed[skill]) return false;
    }
  } else if (spineItem.skillReqs) {
    var reqs = parseSkillReqs(spineItem.skillReqs);
    for (var i = 0; i < reqs.length; i++) {
      var req = reqs[i];
      if (req.isQP) continue;
      var key = req.skill.toLowerCase();
      var have = key === 'combat' ? getCombatLevel() : (playerStats[key] || 1);
      if (have < req.level) return false;
    }
  }

  // Quest prereqs
  if (spineItem.questPrereqs) {
    var prereqs = spineItem.questPrereqs.split(';').map(function(s) { return s.trim(); }).filter(Boolean);
    for (var j = 0; j < prereqs.length; j++) {
      var found = SPINE_DATA.find(function(d) { return d.name.toLowerCase() === prereqs[j].toLowerCase(); });
      if (found && !completedSet.has(found.order)) return false;
    }
  }
  return true;
}

function renderBossTracker() {
  var grid = document.getElementById('bt-grid');
  var summaryEl = document.getElementById('bt-summary');
  if (!grid) return;

  var search = (document.getElementById('bt-search') || {}).value || '';
  search = search.toLowerCase().trim();
  var hasStats = Object.keys(playerStats).length > 0;

  var bosses = SPINE_DATA.filter(function(item) {
    if (item.type !== 'Boss' && item.entryType !== 'boss') return false;
    if (btActiveFilter !== 'all') {
      var tierClass = (item.bossTier || '').toLowerCase().replace(' tier', '').trim();
      if (tierClass !== btActiveFilter) return false;
    }
    if (search && item.name.toLowerCase().indexOf(search) === -1) return false;
    if (btCanKillOnly) {
      if (!hasStats) return false;
      if (bossCanKill(item) !== true) return false;
    }
    return true;
  });

  // Sort
  var tierOrder = { 'easy': 1, 'medium': 2, 'hard': 3, 'elite': 4, 'master': 5, 'grandmaster': 6 };
  bosses = bosses.slice().sort(function(a, b) {
    if (btSort === 'az') return a.name.localeCompare(b.name);
    if (btSort === 'za') return b.name.localeCompare(a.name);
    if (btSort === 'difficulty-asc') {
      var ta = tierOrder[(a.bossTier||'').toLowerCase().replace(' tier','').trim()] || 0;
      var tb = tierOrder[(b.bossTier||'').toLowerCase().replace(' tier','').trim()] || 0;
      return ta !== tb ? ta - tb : a.name.localeCompare(b.name);
    }
    if (btSort === 'difficulty-desc') {
      var ta2 = tierOrder[(a.bossTier||'').toLowerCase().replace(' tier','').trim()] || 0;
      var tb2 = tierOrder[(b.bossTier||'').toLowerCase().replace(' tier','').trim()] || 0;
      return ta2 !== tb2 ? tb2 - ta2 : a.name.localeCompare(b.name);
    }
    if (btSort === 'kc-desc') return (bossKC[b.order]||0) - (bossKC[a.order]||0);
    if (btSort === 'kc-asc')  return (bossKC[a.order]||0) - (bossKC[b.order]||0);
    return a.order - b.order; // default: spine order
  });

  var totalKC   = bosses.reduce(function(s, b) { return s + (bossKC[b.order] || 0); }, 0);
  var doneCount = bosses.filter(function(b) { return completedSet.has(b.order); }).length;
  if (summaryEl) {
    summaryEl.textContent = bosses.length + ' bosses  ·  ' +
      doneCount + ' completed  ·  ' +
      totalKC.toLocaleString() + ' total KC';
  }

  if (!bosses.length) {
    var msg = (btCanKillOnly && !hasStats)
      ? 'Look up a username first to use the Can Kill filter.'
      : 'No bosses match your filters.';
    grid.innerHTML = '<div class="bt-empty">' + msg + '</div>';
    return;
  }

  grid.innerHTML = bosses.map(function(boss) {
    return buildBossCardHtml(boss);
  }).join('');
}

function buildBossCardHtml(boss) {
  var rich = getBossRichData(boss);
  var drops = rich.drops || [];
  var totalDrops = drops.length;
  var doneDrops = drops.filter(function(d) {
    return !!obtainedDrops[boss.order + '-' + d.name];
  }).length;
  var allDone = totalDrops > 0 && doneDrops === totalDrops;
  var kc = bossKC[boss.order] || 0;

  var tierClass = (boss.bossTier || '').toLowerCase().replace(' tier', '').trim();
  var tierHtml = boss.bossTier
    ? '<span class="boss-tier tier-' + tierClass + '" style="font-size:0.7rem">' + boss.bossTier + '</span>'
    : '';

  var imageHtml = rich.image
    ? '<img class="bc-boss-img" src="' + psBossImg(rich.image) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">'
    : '';

  var cardClass = 'boss-card' + (allDone ? ' bc-all-done' : '');

  // Kills/hr and wiki link — no GP/hr estimate (too complex per boss mechanic)
  var gphrHtml = '';
  if (rich.killsPerHour) {
    gphrHtml = '<div class="bc-gphr bc-gphr-muted">~' + rich.killsPerHour + ' kills/hr</div>';
  }

  var pct = totalDrops > 0 ? Math.round(doneDrops / totalDrops * 100) : 0;
  var progressHtml = totalDrops > 0
    ? '<div class="bc-progress-row">' +
        '<div class="bc-progress-track">' +
          '<div class="bc-progress-fill' + (allDone ? ' done' : '') +
            '" style="width:' + pct + '%"></div>' +
        '</div>' +
        '<span class="bc-progress-label">' + doneDrops + ' / ' + totalDrops + ' drops</span>' +
      '</div>'
    : '';

  var dropsHtml = drops.map(function(drop) {
    var dropName = drop.name, dropRate = drop.rate, itemId = drop.id;
    var dropKey = boss.order + '-' + dropName;
    var done = !!obtainedDrops[dropKey];
    var price = gePrice(itemId, 'short');
    var priceHtml = price ? '<span class="bc-drop-price">' + price + '</span>' : '';

    // Dry indicator inline after the rate — contextual to this drop
    var dryHtml = '';
    if (!done && kc > 0) {
      var dryInfo = getDryInfo(drop, kc);
      if (dryInfo && dryInfo.prob >= 0.25) {
        dryHtml = '<span class="bc-dry bc-dry-' + dryInfo.severity + '" title="' +
          dryInfo.pct + '% of players would have this by ' + kc + ' KC">' +
          dryInfo.pct + '%</span>';
      }
    }

    return '<div class="bc-drop-row' + (done ? ' bc-drop-done' : '') + '"' +
      ' onclick="event.stopPropagation();toggleDropDone(\'' + dropKey.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + '\', ' + boss.order + ', null)">' +
      '<div class="bc-drop-check">' + (done ? '✓' : '') + '</div>' +
      '<span class="bc-drop-name" title="' + dropName.replace(/"/g, '&quot;') + '">' + dropName + '</span>' +
      '<span class="bc-drop-rate">' + dropRate + '</span>' +
      dryHtml +
      priceHtml +
      '</div>';
  }).join('');

  // Dry summary — show driest un-obtained drop at card level
  var dryHtml = '';
  if (kc > 0) {
    var driest = getDriestDrop(drops, obtainedDrops, boss.order, kc);
    if (driest && driest.info.prob >= 0.5) {
      dryHtml = '<div class="bc-dry-summary bc-dry-' + driest.info.severity + '">' +
        '🎲 ' + driest.info.pct + '% chance of <strong>' + driest.drop.name + '</strong> by now' +
        '</div>';
    }
  }

  // KC milestones
  var MILESTONES = [100, 500, 1000, 5000];
  var milestoneHtml = '';
  if (kc > 0) {
    milestoneHtml = MILESTONES.filter(function(m) { return kc >= m; }).map(function(m) {
      return '<span class="bc-milestone" title="' + m + ' KC milestone">' + (m >= 1000 ? (m/1000)+'K' : m) + '</span>';
    }).join('');
  }

  // Pet tracker
  var petHtml = '';
  if (kc > 0 && rich.petRate) {
    var petRate = parseDropRate(rich.petRate);
    if (petRate) {
      var petProb = Math.round(dropProbability(petRate, kc) * 100);
      var petName = rich.petName || 'Pet';
      petHtml = '<div class="bc-pet-row" title="' + petName + ': ' + petProb + '% chance by ' + kc + ' KC">' +
        '<span class="bc-pet-icon">🐾</span>' +
        '<span class="bc-pet-name">' + petName + '</span>' +
        '<span class="bc-pet-pct">' + petProb + '%</span>' +
      '</div>';
    }
  }

  // CA row
  var caTasks = getCaTasksForBoss(boss);
  var caTotal = caTasks.length;
  var caDone = caTasks.filter(function(t) { return caCompleted[t.id]; }).length;
  var caAllDone = caTotal > 0 && caDone === caTotal;
  var caPct = caTotal > 0 ? Math.round(caDone / caTotal * 100) : 0;
  var caRowHtml = caTotal > 0
    ? '<div class="bc-ca-row">' +
        '<span class="bc-ca-label">COMBAT TASKS</span>' +
        '<div class="bc-ca-bar"><div class="bc-ca-fill" style="width:' + caPct + '%"></div></div>' +
        '<span class="bc-ca-count' + (caAllDone ? ' done' : '') + '">' + caDone + '/' + caTotal + '</span>' +
      '</div>'
    : '';

  // Paired boss KC
  var paired = PAIRED_BOSSES[boss.name];
  var kcWrapHtml;
  if (paired) {
    var kcB = getPairedKC(boss.order);
    kcWrapHtml = '<div class="bc-kc-wrap bc-kc-paired" onclick="event.stopPropagation()">' +
      (milestoneHtml ? '<div class="bc-milestones">' + milestoneHtml + '</div>' : '') +
      '<div class="bc-kc-pair-row">' +
        '<span class="bc-kc-pair-label">' + paired.a + '</span>' +
        '<input class="bc-kc-input" type="number" min="0" value="' + kc + '"' +
          ' onchange="updateKC(' + boss.order + ', this.value)"' +
          ' oninput="updateKC(' + boss.order + ', this.value)">' +
      '</div>' +
      '<div class="bc-kc-pair-row">' +
        '<span class="bc-kc-pair-label">' + paired.b + '</span>' +
        '<input class="bc-kc-input" type="number" min="0" value="' + kcB + '"' +
          ' onchange="updatePairedKC(' + boss.order + ', this.value)"' +
          ' oninput="updatePairedKC(' + boss.order + ', this.value)">' +
      '</div>' +
    '</div>';
  } else {
    kcWrapHtml = '<div class="bc-kc-wrap" onclick="event.stopPropagation()">' +
      (milestoneHtml ? '<div class="bc-milestones">' + milestoneHtml + '</div>' : '') +
      '<span class="bc-kc-label">KC</span>' +
      '<input class="bc-kc-input" type="number" min="0" value="' + kc + '"' +
        ' onchange="updateKC(' + boss.order + ', this.value)"' +
        ' oninput="updateKC(' + boss.order + ', this.value)">' +
    '</div>';
  }

  return '<div class="' + cardClass + '" id="bc-' + boss.order + '" onclick="openDetail(' + boss.order + ')" style="cursor:pointer">' +
    '<div class="bc-header">' +
      imageHtml +
      '<span class="bc-name" title="Open details">' +
        boss.name + (tierHtml ? '&ensp;' + tierHtml : '') +
      '</span>' +
      kcWrapHtml +
    '</div>' +
    gphrHtml +
    progressHtml +
    (dropsHtml ? '<div class="bc-drops">' + dropsHtml + '</div>' : '') +
    dryHtml +
    petHtml +
    caRowHtml +
    '<div class="bc-path-row">' + planAddBtn('spine', boss.order) + '</div>' +
    '</div>';
}

function refreshBossCard(order) {
  var el = document.getElementById('bc-' + order);
  if (!el) return;
  var boss = SPINE_DATA.find(function(d) { return d.order === order; });
  if (!boss) return;
  var tmp = document.createElement('div');
  tmp.innerHTML = buildBossCardHtml(boss);
  el.parentNode.replaceChild(tmp.firstChild, el);
  var summaryEl = document.getElementById('bt-summary');
  if (summaryEl) {
    var allBosses = SPINE_DATA.filter(function(i) { return i.type === 'Boss' || i.entryType === 'boss'; });
    var doneCount = allBosses.filter(function(b) { return completedSet.has(b.order); }).length;
    var totalKC   = allBosses.reduce(function(s, b) { return s + (bossKC[b.order] || 0); }, 0);
    summaryEl.textContent = allBosses.length + ' bosses  ·  ' +
      doneCount + ' completed  ·  ' +
      totalKC.toLocaleString() + ' total KC';
  }
}

// ============================================================
// BOSS ROTATION SUGGESTER
// ============================================================

var btRotationOpen = false;

function toggleRotationPanel(btnEl) {
  btRotationOpen = !btRotationOpen;
  var sidebar = document.getElementById('bt-rotation-sidebar');
  var btn     = btnEl || document.getElementById('bt-rotation-btn');
  if (sidebar) sidebar.style.display = btRotationOpen ? 'flex' : 'none';
  if (btn)     btn.classList.toggle('active', btRotationOpen);
  if (btRotationOpen) renderRotation();
}

function scoreRotation(spineItem, rich) {
  var drops = rich.drops || [];
  var kc = bossKC[spineItem.order] || 0;

  var missingDrops = [];
  var remainingExpected = 0;
  var totalExpected = 0;
  var totalDrops = 0;
  var doneDrops = 0;

  drops.forEach(function(drop) {
    var rate = parseDropRate(drop.rate);
    if (!rate || rate >= 1) return;
    totalDrops++;
    var expected = 1 / rate;
    totalExpected += expected;
    var obtained = !!obtainedDrops[spineItem.order + '-' + drop.name];
    if (obtained) {
      doneDrops++;
    } else {
      remainingExpected += expected;
      missingDrops.push({ name: drop.name, rate: rate, expected: expected, id: drop.id });
    }
  });

  if (totalDrops === 0) return null;

  var completionPct = totalDrops > 0 ? doneDrops / totalDrops : 0;

  // Tier weight — prefer lower tiers (more accessible) when score is otherwise equal
  var tierWeights = { 'easy': 6, 'medium': 5, 'hard': 4, 'elite': 3, 'master': 2, 'grandmaster': 1 };
  var tierKey = (spineItem.bossTier || '').toLowerCase().replace(' tier','').trim();
  var tierWeight = tierWeights[tierKey] || 3;

  // Score: completion progress is primary, tier accessibility is secondary
  // KC started bonus keeps active grinds near the top
  var completionBonus = completionPct * 5;
  var kcBonus = kc > 0 ? 1.5 : 0;
  var score = completionBonus + kcBonus + (tierWeight * 0.3);

  // Category
  var category;
  if (completionPct >= 0.5 && missingDrops.length > 0) {
    category = 'priority';
  } else if (kc > 0 && missingDrops.length > 0) {
    category = 'efficiency'; // rename effectively to "In Progress"
  } else if (kc === 0 && missingDrops.length > 0) {
    category = 'unlock';
  } else {
    category = 'other';
  }

  return {
    spine: spineItem,
    rich: rich,
    kc: kc,
    missingDrops: missingDrops,
    doneDrops: doneDrops,
    totalDrops: totalDrops,
    completionPct: completionPct,
    remainingExpected: remainingExpected,
    score: score,
    category: category
  };
}
function renderRotation() {
  var body = document.getElementById('bt-rotation-body');
  if (!body) return;

  var canKillOnly = document.getElementById('rot-cankill-only') && document.getElementById('rot-cankill-only').checked;
  var missingOnly = document.getElementById('rot-missing-only') && document.getElementById('rot-missing-only').checked;
  var startedOnly = document.getElementById('rot-started-only') && document.getElementById('rot-started-only').checked;
  var hasStats    = Object.keys(playerStats).length > 0;

  var allBosses = SPINE_DATA.filter(function(item) {
    return item.type === 'Boss' || item.entryType === 'boss';
  });

  var scored = [];
  allBosses.forEach(function(spine) {
    var rich = getBossRichData(spine);
    if (canKillOnly && hasStats && bossCanKill(spine) !== true) return;
    if (startedOnly && (bossKC[spine.order] || 0) === 0) return;
    var s = scoreRotation(spine, rich);
    if (!s) return;
    if (missingOnly && s.missingDrops.length === 0) return;
    scored.push(s);
  });

  if (!scored.length) {
    body.innerHTML = '<div class="rot-empty">' +
      (canKillOnly && !hasStats ? 'Look up a username to personalise the rotation.' : 'No bosses match your filters.') +
      '</div>';
    return;
  }

  var catOrder = { priority: 0, efficiency: 1, unlock: 2, other: 3 };
  scored.sort(function(a, b) {
    var catDiff = catOrder[a.category] - catOrder[b.category];
    if (catDiff !== 0) return catDiff;
    return b.score - a.score;
  });

  var top = scored.slice(0, 15);
  var catLabels = { priority: '🎯 Close to Completion', efficiency: '⚔ In Progress', unlock: '🔓 Not Yet Started', other: '' };
  var lastCat = null;

  var html = top.map(function(s) {
    var catHtml = '';
    if (s.category !== lastCat && catLabels[s.category]) {
      catHtml = '<div class="rot-category-header">' + catLabels[s.category] + '</div>';
      lastCat = s.category;
    }

    var pct = Math.round(s.completionPct * 100);
    var tierClass = (s.spine.bossTier || '').toLowerCase().replace(' tier','').trim();

    var topMissing = s.missingDrops.slice(0, 3).map(function(d) {
      var dryInfo = s.kc > 0 ? getDryInfo(d, s.kc) : null;
      var dryHtml = dryInfo && dryInfo.prob >= 0.5
        ? ' <span class="rot-dry rot-dry-' + dryInfo.severity + '">' + dryInfo.pct + '%</span>'
        : '';
      return '<span class="rot-drop">' + d.name + dryHtml + '</span>';
    }).join('');
    if (s.missingDrops.length > 3) topMissing += '<span class="rot-drop rot-drop-more">+' + (s.missingDrops.length - 3) + ' more</span>';

    var kcStr = s.kc > 0 ? '<span class="rot-kc">' + s.kc.toLocaleString() + ' KC</span>' : '';
    var expectedStr = s.remainingExpected > 0
      ? '<span class="rot-expected">~' + Math.round(s.remainingExpected).toLocaleString() + ' kills to complete</span>'
      : '';

    return catHtml +
      '<div class="rot-row" onclick="openDetail(' + s.spine.order + ')">' +
        (s.rich.image ? '<img class="rot-img" src="' + psBossImg(s.rich.image) + '" alt="" onerror="this.style.display=\'none\'">' : '<div class="rot-img-placeholder"></div>') +
        '<div class="rot-info">' +
          '<div class="rot-name">' +
            '<span>' + s.spine.name + '</span>' +
            '<span class="boss-tier tier-' + tierClass + '" style="font-size:0.7rem;margin-left:0.4rem">' + (s.spine.bossTier || '') + '</span>' +
          '</div>' +
          '<div class="rot-meta">' + kcStr + expectedStr + '</div>' +
          '<div class="rot-drops">' + (topMissing || '<span class="rot-drop" style="color:var(--text-muted)">All drops obtained</span>') + '</div>' +
        '</div>' +
        '<div class="rot-bar-wrap">' +
          '<div class="rot-bar"><div class="rot-bar-fill" style="width:' + pct + '%"></div></div>' +
          '<span class="rot-pct">' + pct + '%</span>' +
        '</div>' +
      '</div>';
  }).join('');

  body.innerHTML = html;
}




// ============================================================
// COMBAT ACHIEVEMENTS
// ============================================================
var caCompleted = {};
var caActiveTier = 'All';
var caHideDone = false;
var caOverviewCollapsed = false;

// Reward thresholds = total points of each tier and every tier below it (how the
// game sets them), worked out from CA_DATA so new tasks update them automatically.
var CA_REWARDS = psCaThresholds();
var CA_TIERS = ['Easy','Medium','Hard','Elite','Master','Grandmaster'];
var CA_TOTAL_PTS = CA_REWARDS[CA_REWARDS.length - 1].pts;

function loadCaStorage() {
  try {
    var s = localStorage.getItem('osrs_ca_completed');
    if (s) caCompleted = JSON.parse(s);
  } catch(e) { caCompleted = {}; }
  try {
    var c = localStorage.getItem('osrs_ca_overview_collapsed');
    if (c !== null) caOverviewCollapsed = JSON.parse(c);
  } catch(e) {}
  try {
    var hd = localStorage.getItem('osrs_ca_hide_done');
    if (hd !== null) caHideDone = JSON.parse(hd);
  } catch(e) {}
}
// Load now, on every page. It used to load only on the Combat Tasks page, so a lookup from any other
// page started from an empty list and saved over tasks ticked by hand.
loadCaStorage();

function saveCaStorage() {
  localStorage.setItem('osrs_ca_completed', JSON.stringify(caCompleted));
}

function getCaPoints() {
  if (typeof CA_DATA === 'undefined') return 0;
  return CA_DATA.reduce(function(sum, t) {
    return sum + (caCompleted[t.id] ? t.points : 0);
  }, 0);
}

function getCaTierStats() {
  var stats = {};
  CA_TIERS.forEach(function(tier) {
    stats[tier] = { total: 0, done: 0, pts: 0, donePts: 0 };
  });
  if (typeof CA_DATA === 'undefined') return stats;
  CA_DATA.forEach(function(t) {
    if (!stats[t.tier]) return;
    stats[t.tier].total++;
    stats[t.tier].pts += t.points;
    if (caCompleted[t.id]) { stats[t.tier].done++; stats[t.tier].donePts += t.points; }
  });
  return stats;
}

function toggleCaOverview() {
  caOverviewCollapsed = !caOverviewCollapsed;
  localStorage.setItem('osrs_ca_overview_collapsed', JSON.stringify(caOverviewCollapsed));
  applyCAOverviewState();
}

function applyCAOverviewState() {
  var panel = document.getElementById('ca-overview-panel');
  var chevron = document.getElementById('ca-chevron');
  if (!panel) return;
  panel.style.display = caOverviewCollapsed ? 'none' : '';
  if (chevron) chevron.classList.toggle('collapsed', caOverviewCollapsed);
}

function toggleCaHideDone() {
  caHideDone = !caHideDone;
  localStorage.setItem('osrs_ca_hide_done', JSON.stringify(caHideDone));
  var btn = document.getElementById('ca-hide-done-btn');
  if (btn) btn.classList.toggle('active', caHideDone);
  renderCaTaskList();
}

function setCaTier(tier) {
  caActiveTier = tier;
  document.querySelectorAll('.ca-tab').forEach(function(t) {
    t.classList.toggle('active', t.dataset.tier === tier);
  });
  // sync tier card active state
  document.querySelectorAll('.ca-tier-card').forEach(function(c) {
    c.classList.toggle('active', c.dataset.tier === tier);
  });
  renderCaTaskList();
  renderCaTierSummary();
}

function renderCaPage() {
  if (typeof CA_DATA === 'undefined') return;
  loadCaStorage();
  applyCAOverviewState();
  var btn = document.getElementById('ca-hide-done-btn');
  if (btn) btn.classList.toggle('active', caHideDone);
  renderCaOverview();
  renderCaTabs();
  renderCaTaskList();
  renderCaTierSummary();
}

function renderCaOverview() {
  var pts = getCaPoints();
  var tierStats = getCaTierStats();

  // Points summary in toggle header
  var nextReward = CA_REWARDS.find(function(r) { return pts < r.pts; });
  var summaryEl = document.getElementById('ca-pts-summary');
  if (summaryEl) {
    summaryEl.innerHTML = '<strong>' + pts.toLocaleString() + '</strong> / ' +
      CA_TOTAL_PTS.toLocaleString() + ' pts' +
      (nextReward ? ' &nbsp;·&nbsp; next unlock in <strong>' + (nextReward.pts - pts).toLocaleString() + ' pts</strong>' : '');
  }

  // Bar
  // Segment-based fill: bar divided into equal segments between reward thresholds
  // so dots (evenly spaced) and fill always align
  var allPts = [0].concat(CA_REWARDS.map(function(r) { return r.pts; }));
  var segCount = CA_REWARDS.length; // number of segments
  var fillPct = 0;
  for (var si = 0; si < segCount; si++) {
    var segStart = allPts[si];
    var segEnd   = allPts[si + 1];
    if (pts >= segEnd) {
      fillPct = (si + 1) / segCount * 100;
    } else if (pts >= segStart) {
      var segProgress = (pts - segStart) / (segEnd - segStart);
      fillPct = (si + segProgress) / segCount * 100;
      break;
    }
  }
  fillPct = Math.min(100, Math.round(fillPct * 10) / 10);
  var fillEl = document.getElementById('ca-reward-fill');
  if (fillEl) fillEl.style.width = fillPct + '%';
  var barLabel = document.getElementById('ca-bar-label');
  if (barLabel) barLabel.textContent = pts.toLocaleString() + ' / ' + CA_TOTAL_PTS.toLocaleString();

  // Milestones
  var msEl = document.getElementById('ca-milestones');
  if (msEl) {
    var segCount = CA_REWARDS.length;
    msEl.innerHTML = CA_REWARDS.map(function(r, idx) {
      var reached = pts >= r.pts;
      var isNext = !reached && nextReward && r.pts === nextReward.pts;
      var leftPct = Math.round((idx + 1) / segCount * 1000) / 10; // e.g. 16.7%, 33.3%...100%
      return '<div class="ca-milestone" style="left:' + leftPct + '%">' +
        '<div class="ca-m-dot' + (reached ? ' reached' : isNext ? ' next' : '') + '"></div>' +
        '<div class="ca-m-label' + (reached ? ' reached' : isNext ? ' next' : '') + '">' +
          r.label + '<br>' + r.pts.toLocaleString() +
        '</div></div>';
    }).join('');
  }

  // Tier grid
  var tierGrid = document.getElementById('ca-tier-grid');
  if (tierGrid) {
    tierGrid.innerHTML = CA_TIERS.map(function(tier) {
      var s = tierStats[tier];
      var pct = s.total > 0 ? Math.round(s.done / s.total * 100) : 0;
      var tierKey = tier === 'Grandmaster' ? 'gm' : tier.toLowerCase();
      var isActive = caActiveTier === tier;
      return '<div class="ca-tier-card' + (isActive ? ' active' : '') + '" data-tier="' + tier + '" onclick="setCaTier(\'' + tier + '\')">' +
        '<div class="ca-tier-card-header">' +
          '<span class="ca-tier-name ' + tierKey + '">' + tier + '</span>' +
          '<span class="ca-tier-pts">' + s.donePts + ' pts</span>' +
        '</div>' +
        '<div class="ca-tier-counts">' + s.done + '<span> / ' + s.total + '</span></div>' +
        '<div class="ca-tier-bar-track"><div class="ca-tier-bar-fill fill-' + tierKey + '" style="width:' + pct + '%"></div></div>' +
      '</div>';
    }).join('');
  }

  // Combat profile
  var profileEl = document.getElementById('ca-profile-card');
  if (profileEl) {
    var totalTasks = CA_DATA.length;
    var doneTasks = Object.keys(caCompleted).filter(function(k) { return caCompleted[k]; }).length;
    var profileRows = [
      ['Tasks completed', doneTasks.toLocaleString()],
      ['Total possible', totalTasks.toLocaleString()],
    ];
    // Pull from hiscores data if available
    if (typeof playerStats !== 'undefined' && Object.keys(playerStats).length > 0) {
      var topBoss = null, topKC = 0;
      SPINE_DATA.forEach(function(item) {
        if ((item.type === 'Boss' || item.entryType === 'boss') && bossKC[item.order] > topKC) {
          topKC = bossKC[item.order];
          topBoss = item.name;
        }
      });
      var totalKC = Object.values(bossKC).reduce(function(s, v) { return s + (v || 0); }, 0);
      profileRows.push(['Boss kill count', totalKC.toLocaleString()]);
      if (topBoss) profileRows.push(['Top boss', '<div class="ca-profile-val">' + topBoss + '</div><div class="ca-profile-sub">' + topKC.toLocaleString() + ' kc</div>']);
    } else {
      profileRows.push(['Boss kill count', '<span class="muted">— link RSN —</span>']);
      profileRows.push(['Top boss', '<span class="muted">— link RSN —</span>']);
    }
    profileEl.innerHTML = profileRows.map(function(r) {
      return '<div class="ca-profile-row">' +
        '<span class="ca-profile-key">' + r[0] + '</span>' +
        '<span class="ca-profile-val">' + r[1] + '</span>' +
      '</div>';
    }).join('');
  }
}

function renderCaTabs() {
  var tabBar = document.getElementById('ca-tab-bar');
  if (!tabBar || typeof CA_DATA === 'undefined') return;
  var tierStats = getCaTierStats();
  var totalDone = CA_DATA.filter(function(t) { return caCompleted[t.id]; }).length;
  var allTab = '<button class="ca-tab' + (caActiveTier === 'All' ? ' active' : '') + '" data-tier="All" onclick="setCaTier(\'All\')">' +
    'All <span class="ca-tab-n">' + totalDone + '/' + CA_DATA.length + '</span>' +
  '</button>';
  tabBar.innerHTML = allTab + CA_TIERS.map(function(tier) {
    var s = tierStats[tier];
    var isActive = caActiveTier === tier;
    return '<button class="ca-tab' + (isActive ? ' active' : '') + '" data-tier="' + tier + '" onclick="setCaTier(\'' + tier + '\')">' +
      tier + ' <span class="ca-tab-n">' + s.done + '/' + s.total + '</span>' +
    '</button>';
  }).join('');
}

function renderCaTierSummary() {
  var el = document.getElementById('ca-tier-summary');
  if (!el || typeof CA_DATA === 'undefined') return;
  var tierStats = getCaTierStats();
  var summary;
  if (caActiveTier === 'All') {
    var allDone = CA_DATA.filter(function(t) { return caCompleted[t.id]; }).length;
    var allPts = CA_DATA.reduce(function(s,t) { return s + (caCompleted[t.id] ? t.points : 0); }, 0);
    summary = { done: allDone, total: CA_DATA.length, donePts: allPts, pts: 2630 };
  } else {
    summary = tierStats[caActiveTier];
  }
  if (!summary) return;
  el.innerHTML =
    '<span><strong>' + summary.done + '/' + summary.total + '</strong> tasks done</span>' +
    '<span><strong>' + summary.donePts + '/' + summary.pts + '</strong> pts earned</span>' +
    '<span style="color:var(--gold)"><strong>' + (summary.total - summary.done) + '</strong> remaining</span>';
}

function renderCaTaskList() {
  var container = document.getElementById('ca-task-list');
  if (!container || typeof CA_DATA === 'undefined') return;

  var search = (document.getElementById('ca-search') || {}).value || '';
  search = search.toLowerCase().trim();
  var typeFilter = (document.getElementById('ca-type-filter') || {}).value || '';

  var tasks = CA_DATA.filter(function(t) {
    if (caActiveTier !== 'All' && t.tier !== caActiveTier) return false;
    if (typeFilter && t.type !== typeFilter) return false;
    if (caHideDone && caCompleted[t.id]) return false;
    if (search && t.name.toLowerCase().indexOf(search) === -1 &&
        t.boss.toLowerCase().indexOf(search) === -1 &&
        t.description.toLowerCase().indexOf(search) === -1) return false;
    return true;
  });

  if (!tasks.length) {
    container.innerHTML = '<div class="ca-empty">No tasks match your filters.</div>';
    return;
  }

  // Group by boss
  var groups = {};
  var groupOrder = [];
  tasks.forEach(function(t) {
    var key = t.boss || 'Other';
    if (!groups[key]) { groups[key] = []; groupOrder.push(key); }
    groups[key].push(t);
  });

  container.innerHTML = groupOrder.map(function(boss) {
    var bTasks = groups[boss];
    var totalForBoss = CA_DATA.filter(function(t) { return t.boss === boss && (caActiveTier === 'All' || t.tier === caActiveTier); }).length;
    var doneForBoss = CA_DATA.filter(function(t) { return t.boss === boss && (caActiveTier === 'All' || t.tier === caActiveTier) && caCompleted[t.id]; }).length;
    var bPct = totalForBoss > 0 ? Math.round(doneForBoss / totalForBoss * 100) : 0;
    var allBossDone = doneForBoss === totalForBoss && totalForBoss > 0;

    var tasksHtml = bTasks.map(function(t) {
      var done = !!caCompleted[t.id];
      var typeKey = t.type.toLowerCase().replace(' ', '-').replace(' count','').replace('kill-','kc').replace('mechanical','mech').replace('restriction','restrict').replace('perfection','perf').replace('stamina','stam').replace('speed','speed');
      // normalise type class
      var typeClassMap = {
        'Kill Count': 'kc', 'Mechanical': 'mech', 'Speed': 'speed',
        'Restriction': 'restrict', 'Perfection': 'perf', 'Stamina': 'stam'
      };
      var typeClass = 'ca-type-' + (typeClassMap[t.type] || 'kc');
      var tierKey = t.tier === 'Grandmaster' ? 'gm' : t.tier.toLowerCase();
      return '<div class="ca-task-row' + (done ? ' done' : '') + '">' +
        '<div class="ca-task-check' + (done ? ' done' : '') + '" onclick="toggleCaTask(\'' + t.id + '\')">' + (done ? '✓' : '') + '</div>' +
        '<div class="ca-task-info">' +
          '<div class="ca-task-name' + (done ? ' done' : '') + '">' + t.name + '</div>' +
          '<div class="ca-task-desc">' + t.description + '</div>' +
        '</div>' +
        '<div class="ca-task-right">' +
          '<span class="ca-type-badge ' + typeClass + '">' + t.type + '</span>' +
          '<span class="ca-task-tier-badge ' + tierKey + '">' + t.tier + '</span>' +
          planAddBtn('ca', t.id) +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="ca-boss-group">' +
      '<div class="ca-boss-hdr">' +
        '<span class="ca-boss-name">' + boss + '</span>' +
        '<div class="ca-boss-right">' +
          '<div class="ca-boss-mini-bar"><div class="ca-boss-mini-fill' + (allBossDone ? ' done' : '') + '" style="width:' + bPct + '%"></div></div>' +
          '<span class="ca-boss-count' + (allBossDone ? ' done' : '') + '">' + doneForBoss + '/' + totalForBoss + '</span>' +
        '</div>' +
      '</div>' +
      tasksHtml +
    '</div>';
  }).join('');
}

function toggleCaTask(id) {
  psTrack('tick_ca_task', { action: caCompleted[id] ? 'untick' : 'tick' });
  if (caCompleted[id]) {
    delete caCompleted[id];
  } else {
    caCompleted[id] = true;
  }
  saveCaStorage();
  renderCaPage();
}

// Helper: get CA tasks for a spine entry. Accepts an entry object (preferred —
// matches on spineId) or a bare name (legacy fallback).
function psCaThresholds() {
  var tiers = ['Easy','Medium','Hard','Elite','Master','Grandmaster'], fallback = [41, 161, 416, 1064, 1904, 2630];
  var data = (typeof CA_DATA !== 'undefined' && CA_DATA.length) ? CA_DATA : null, sum = 0;
  return tiers.map(function(t, i) {
    if (data) data.forEach(function(x) { if (x.tier === t) sum += x.points || 0; });
    return { pts: data ? sum : fallback[i], label: 'Hilt ' + (i + 1), tier: t };
  });
}

// Combat task by the game's own task id (used by the plugin and the boss cards)
function getCaByGameId(gameId) {
  if (typeof CA_DATA === 'undefined') return null;
  if (!getCaByGameId._m) { getCaByGameId._m = {}; CA_DATA.forEach(function(t) { if (t.gameId != null) getCaByGameId._m[t.gameId] = t; }); }
  return getCaByGameId._m[gameId] || null;
}

function getCaTasksForBoss(entry) {
  if (typeof CA_DATA === 'undefined') return [];
  if (entry && typeof entry === 'object' && entry.order != null) {
    var byId = CA_DATA.filter(function(t) { return t.spineId === entry.order; });
    if (byId.length) return byId;
    entry = entry.name;
  }
  return CA_DATA.filter(function(t) { return t.spineMatch === entry; });
}


// ============================================================
// THEME TOGGLE
// The initial theme is set by an inline script in each page's <head>,
// before shared.css paints. This only handles switching.
// ============================================================
function psGetTheme() {
  return document.documentElement.getAttribute('data-theme') || 'dark';
}
function psSetTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('ps_theme', t); } catch (e) {}
  var b = document.getElementById('theme-toggle-btn');
  if (b) {
    b.innerHTML = (t === 'light' ? '\u263E' : '\u2600') + ' ' + (t === 'light' ? 'Dark' : 'Light');
    b.title = 'Switch to ' + (t === 'light' ? 'dark' : 'light') + ' mode';
  }
}
function psToggleTheme() { psSetTheme(psGetTheme() === 'light' ? 'dark' : 'light'); }

// ============================================================
// CLEAR EVERYTHING
// ============================================================
// clearProgress() only ever wiped completedSet/QP/openTiers, and lived on
// the Progression page alone. Boss KC, collection log ticks, Combat
// Achievement ticks and obtained drops had no way to be cleared at all —
// so looking up someone else's RSN left their data stuck on your device,
// and a later lookup of your own name merged on top of it rather than
// replacing it. This clears the lot, and is injected on every page.
//
// Deliberately kept: ps_theme (a display preference, not data) and the
// GE price cache (public prices, no account involved).
var PS_DATA_KEYS = [
  'osrs_spine_stats', 'osrs_spine_qp', 'osrs_spine_completed',
  'osrs_spine_notes', 'osrs_spine_kc', 'osrs_spine_drops',
  'osrs_spine_spinhistory', 'osrs_spine_ironman', 'osrs_spine_opentiers',
  'osrs_spine_badges_seen', 'osrs_spine_questitems', 'osrs_spine_diarytasks', 'osrs_spine_diarytasks_plugin', 'osrs_ca_completed', 'osrs_ca_hide_done',
  'osrs_ca_overview_collapsed', 'osrs_custom_plan', 'ps_clog_obtained',
  'ps_last_rsn', 'ps_last_sync_ts', 'osrs_spine_xp', 'ps_tiers_seen',
  'ps_bank'
];

function psClearAllData() {
  if (!confirm(
    'Clear all ProgressScape data on this device?\n\n' +
    'This removes your skills, quest and diary progress, boss kill counts, ' +
    'collection log, Combat Achievements, custom plans and notes, Bank Sorter bank, and the ' +
    'remembered RSN, for every player saved here.\n\nThis cannot be undone.'
  )) return;

  PS_DATA_KEYS.forEach(function (k) {
    try { localStorage.removeItem(k); } catch (e) {}
  });
  try { psStashKeys().forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}

  // In-memory state has to be reset too, or the next save writes it all back.
  try { completedSet.clear(); } catch (e) {}
  try { openTiers.clear(); } catch (e) {}
  playerStats = {};
  playerQP = 0;
  bossKC = {};
  obtainedDrops = {};
  userNotes = {};
  spinHistory = [];
  ironmanMode = false;
  if (typeof clogObtained !== 'undefined') clogObtained = {};
  if (typeof caCompleted !== 'undefined') caCompleted = {};
  if (typeof customPlan !== 'undefined') customPlan = [];

  psTrack('clear_all_data');

  // Empty any RSN box on screen so the old name doesn't linger.
  try {
    document.querySelectorAll('input[id^="rsn-input"], input[id^="cmp-rsn"]')
      .forEach(function (el) { el.value = ''; });
  } catch (e) {}

  // Reload rather than trying to re-render every page's widgets by hand —
  // guarantees a clean slate whichever page this was pressed on.
  location.reload();
}

// Injected next to the theme toggle so every page has it, without editing
// each page's markup (same approach psInjectThemeToggle uses).
function psInjectClearBtn() {
  var host = document.querySelector('.header-right');
  if (!host || document.getElementById('ps-clear-btn')) return;
  var b = document.createElement('button');
  b.id = 'ps-clear-btn';
  b.className = 'ps-clear-btn';
  b.type = 'button';
  b.textContent = 'Clear data';
  b.title = 'Remove all ProgressScape data stored on this device';
  b.setAttribute('aria-label', 'Clear all ProgressScape data on this device');
  b.onclick = psClearAllData;
  host.appendChild(b);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', psInjectClearBtn);
} else { psInjectClearBtn(); }

// "More" menu at the end of the navigation, on every page
var PS_MORE_PAGES = [['tools.html', 'Tools'], ['group.html', 'Group'], ['welcome-back.html', 'Welcome Back']];
function psInjectMoreMenu() {
  var nav = document.querySelector('header nav');
  if (!nav || document.getElementById('ps-more')) return;
  var here = location.pathname.split('/').pop();
  if (here === 'bank.html') here = 'tools.html';   // tool pages count as Tools in the menu
  var on = PS_MORE_PAGES.some(function(p) { return p[0] === here; });
  var d = document.createElement('details');
  d.id = 'ps-more'; d.className = 'ps-more';
  d.innerHTML = '<summary class="nav-btn' + (on ? ' active' : '') + '">More ▾</summary><div class="ps-more-menu">' +
    PS_MORE_PAGES.map(function(p) { return '<a href="' + p[0] + '"' + (p[0] === here ? ' aria-current="page"' : '') + '>' + p[1] + '</a>'; }).join('') + '</div>';
  nav.appendChild(d);
  d.addEventListener('toggle', function() {      // keep the menu on screen on narrow phones
    var m = d.querySelector('.ps-more-menu'); m.style.transform = '';
    if (!d.open) return;
    var b = m.getBoundingClientRect(), W = document.documentElement.clientWidth, dx = 0;
    if (b.right > W - 8) dx = W - 8 - b.right; else if (b.left < 8) dx = 8 - b.left;
    if (dx) m.style.transform = 'translateX(' + Math.round(dx) + 'px)';
  });
  document.addEventListener('click', function(e) { if (d.open && !d.contains(e.target)) d.open = false; });
  d.addEventListener('keydown', function(e) { if (e.key === 'Escape') { d.open = false; d.querySelector('summary').focus(); } });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', psInjectMoreMenu); else psInjectMoreMenu();

function psInjectThemeToggle() {
  var host = document.querySelector('.header-right');
  if (!host || document.getElementById('theme-toggle-btn')) return;
  var b = document.createElement('button');
  b.id = 'theme-toggle-btn';
  b.className = 'theme-toggle-btn';
  b.onclick = psToggleTheme;
  host.insertBefore(b, host.firstChild);
  psSetTheme(psGetTheme());
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', psInjectThemeToggle);
} else { psInjectThemeToggle(); }
