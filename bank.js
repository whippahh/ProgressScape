// ============================================================
// bank.js — ProgressScape
// Bank Sorter (bank.html). Needs bank_data.js and shared.js.
// Uses the site's Ironman switch, skill levels and live GE price cache.
// The bank is read and kept in this browser only: nothing here sends it anywhere.
// ============================================================
(function() {
  'use strict';
  var KEY = 'ps_bank';                    // listed in PS_DATA_KEYS, so Clear data and player switching cover it
  var NATURE = 561, BUY_CAP = 5000000, MAX_TABS = 9;
  var WIKI = 'https://oldschool.runescape.wiki/';
  var $ = function(id) { return document.getElementById(id); };
  var esc = function(s) { return String(s).replace(/[&<>"']/g, function(c) { return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); };
  function gp(n) {
    var a = Math.abs(n);
    if (a >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (a >= 1e7) return Math.round(n / 1e6) + 'M';
    if (a >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (a >= 1e5) return Math.round(n / 1e3) + 'K';
    return Math.round(n).toLocaleString('en-GB');
  }
  var num = function(n) { return n.toLocaleString('en-GB'); };

  // ---------- Item table ----------
  var DB = {};
  BANK_ITEMS.forEach(function(r) {
    var sc = r[10] ? [0, 1, 2, 3, 4].map(function(k) { return r[10][k] || 0; }) : null;
    DB[r[0]] = { n: r[1], img: r[2] === '-' ? '' : (r[2] || r[1]) + '.png', ge: !!(r[3] & 1), qst: !!(r[3] & 2), fx: !!(r[3] & 4), once: !!(r[3] & 8), ha: r[4] || 0, lim: r[5] || 0,
      sec: BANK_SECTIONS[r[6] || 0], p: r[7] || 0, sl: BANK_SLOTS[r[8] || 0], cs: BANK_WEAPONS[r[9] || 0], sc: sc,
      st: r[11] ? BANK_STORES[r[11]] : '', stv: r[12] || 0, rc: r[13] ? BANK_RECLAIM[r[13]] : '', qs: r[14] ? [].concat(r[14]).map(function(x) { return BANK_QUESTS[x]; }) : null,
      ms: r[15] ? r[15].map(function(x) { return BANK_QUESTS[x]; }) : null };
  });
  var NAMES = null;
  function idByName(name) {               // several ids can share a name: prefer the normal, tradeable one
    if (!NAMES) {
      NAMES = {};
      BANK_ITEMS.forEach(function(r) {
        var k = r[1].toLowerCase(), d = DB[r[0]], score = (r[0] === 995 ? 9 : 0) + (d.ge ? 4 : 0) + (d.qst ? 0 : 2) + (/\((Last Man|2005|My Arm|.*event)/.test(d.img) ? 0 : 1);
        if (!NAMES[k] || score > NAMES[k][1]) NAMES[k] = [r[0], score];
      });
    }
    var h = NAMES[name.trim().toLowerCase()];
    return h ? h[0] : 0;
  }

  // ---------- Saved state ----------
  var DEF = { layout:'style', sort:'slot', spare:1, armour_case:false, cape_rack:false, magic_wardrobe:false, toy_box:false, fancy_dress:false,
    treasure_chest:0, bookcase:false, menagerie:false, seed_vault:false, leprechaun:true, storeUsed:false, alchBetter:true, sellMats:false, never:'',
    outArmour:true, outWeapons:false, budget:false, reviewGp:5000000, combine:true, superseded:true, quest:true, dropReclaim:true, junk:true, junkDrop:true, junkGp:1000, spares:true, spareGp:50000, repair:true, potion_storage:false };
  var S = Object.assign({}, DEF);
  var UI = { tab:'all', done:{}, hide:false, secs:true, ov:{}, bank:null, names:{}, ord:false, now:false };
  var sel = null, query = '', tick = false, past = [], note = '';
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  (function load() {
    var s = {};
    try { s = obj(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
    var a = obj(s.S), u = obj(s.UI);
    Object.keys(DEF).forEach(function(k) { if (typeof a[k] === typeof DEF[k]) S[k] = a[k]; });
    if (!{ style:1, rows:1, activity:1, minimal:1 }[S.layout]) S.layout = 'style';
    if (typeof u.tab === 'string') UI.tab = u.tab;
    UI.hide = !!u.hide; UI.ord = !!u.ord; UI.now = !!u.now; UI.secs = u.secs !== false;
    UI.done = obj(u.done); UI.ov = obj(u.ov); UI.names = obj(u.names);
    if (Array.isArray(u.bank)) {
      UI.bank = u.bank.filter(function(r) { return Array.isArray(r) && r[0] > 0 && r[1] > 0; });
      if (!UI.bank.length) UI.bank = null;
    }
  })();
  var saveFailed = false;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ S: S, UI: UI })); saveFailed = false; }
    catch (e) { saveFailed = true; }
  }
  function ironman() { return typeof ironmanMode !== 'undefined' && !!ironmanMode; }

  // ---------- Prices ----------
  function livePrices() { var g = window.GE_PRICES; return g && Object.keys(g).length ? g : null; }
  var LIVE = null;
  function unit(id) {
    if (id === 995) return 1;
    if (id === 13204) return 1000;
    var d = DB[id], g = LIVE && LIVE[id];
    if (g) { var v = [g.high, g.low].filter(Boolean); if (v.length) return Math.round(v.reduce(function(a, b) { return a + b; }) / v.length); }
    return d ? d.p : 0;
  }
  // GE tax: 2% rounded down, at most 5m an item, with a short list of exempt items
  var EXEMPT = {};
  ('Old school bond|Bronze arrow|Bronze dart|Iron arrow|Iron dart|Mind rune|Steel arrow|Steel dart|Bass|Bread|Cake|Cooked chicken|Cooked meat|Herring|Lobster|Mackerel|Meat pie|Pike|Salmon|Shrimps|Tuna|' +
   'Ardougne teleport|Camelot teleport|Civitas illa fortis teleport|Falador teleport|Games necklace(8)|Kourend castle teleport|Lumbridge teleport|Ring of dueling(8)|Teleport to house|Varrock teleport|' +
   'Chisel|Gardening trowel|Glassblowing pipe|Hammer|Needle|Pestle and mortar|Rake|Saw|Secateurs|Seed dibber|Shears|Spade|Watering can|Energy potion(1)|Energy potion(2)|Energy potion(3)|Energy potion(4)')
    .split('|').forEach(function(n) { EXEMPT[n.toLowerCase()] = 1; });
  function afterTax(p, name) { return EXEMPT[name.toLowerCase()] ? p : p - Math.min(BUY_CAP, Math.floor(p * 0.02)); }

  // ---------- Where things go ----------
  var STORE = { armour_case:'Armour case', cape_rack:'Cape rack', magic_wardrobe:'Magic wardrobe', toy_box:'Toy box', fancy_dress:'Fancy dress box',
    treasure_chest:'Treasure chest', bookcase:'Bookcase', menagerie:'Menagerie', seed_vault:'Seed vault', leprechaun:'Tool leprechaun', potion_storage:'Potion storage' };
  var isStore = function(k) { return Object.keys(STORE).some(function(x) { return STORE[x] === k; }); };
  var DEST = ['Review first', 'Combine', 'Sell on GE', 'High alch', 'Drop / destroy', 'Quest leftovers'].concat(Object.keys(STORE).map(function(k) { return STORE[k]; }));
  var SLOT_ORDER = ['head', 'cape', 'neck', 'ammo', 'weapon', '2h', 'body', 'shield', 'legs', 'hands', 'feet', 'ring'];
  var STYLE = ['melee', 'ranged', 'magic'];
  var GROUP = {};                         // section -> base tab
  [['main', ['Coins']],
   ['combat', ['Melee', 'Ranged', 'Magic', 'Slayer & shared']],
   ['ammo', ['Arrows, bolts & darts', 'Runes', 'Cannon']],
   ['tele', ['Diary & quest rewards', 'Teleports', 'Jewellery']],
   ['food', ['Combat boosts', 'Prayer & restores', 'Antifire & antivenom', 'Utility potions', 'Food', 'Wilderness (blighted)']],
   ['tools', ['Gathering', 'Fishing', 'Hunter', 'Runecraft & mining jewellery', 'Artisan tools', 'Outfits & agility']],
   ['mats', ['Logs, planks & construction', 'Ores & essence', 'Crafting', 'Herbs & secondaries', 'Fishing & bait', 'Fletching & hunter', 'Bones & prayer', 'Cooking ingredients', 'Farming', 'Sailing', 'Seeds']]
  ].forEach(function(g) { g[1].forEach(function(s) { GROUP[s] = g[0]; }); });
  function group(sec) { return GROUP[sec] || 'misc'; }
  var is = function(k) { return function(t) { return t === k; }; };
  function sevenTabs(first, short) {
    return [['combat', first, short, is('combat')], ['ammo', 'Ammo & runes', 'Ammo', is('ammo')], ['tele', 'Teleports & jewellery', 'Tele', is('tele')],
      ['food', 'Potions & food', 'Pots', is('food')], ['tools', 'Skilling tools', 'Tools', is('tools')], ['mats', 'Skilling materials', 'Mats', is('mats')], ['misc', 'Misc & currencies', 'Misc', is('misc')]];
  }
  var LAYOUTS = {
    style: sevenTabs('Combat gear', 'Combat'),
    rows: sevenTabs('Gear setups', 'Setups'),
    activity: [['pvm', 'Bossing & PvM', 'PvM', function(t, s) { return (t === 'combat' && s !== 'Slayer & shared') || t === 'ammo' || (t === 'food' && s !== 'Wilderness (blighted)'); }],
      ['slayer', 'Slayer', 'Slayer', function(t, s) { return s === 'Slayer & shared'; }], ['wildy', 'Wilderness', 'Wildy', function(t, s) { return s === 'Wilderness (blighted)'; }],
      ['tele', 'Teleports', 'Tele', is('tele')], ['skill', 'Skilling', 'Skill', function(t) { return t === 'tools' || t === 'mats'; }], ['misc', 'Misc & currencies', 'Misc', is('misc')]],
    minimal: [['gear', 'Gear & ammo', 'Gear', function(t) { return t === 'combat' || t === 'ammo'; }], ['supp', 'Supplies', 'Supps', is('food')],
      ['tele', 'Teleports', 'Tele', is('tele')], ['skill', 'Skilling', 'Skill', function(t) { return t === 'tools' || t === 'mats'; }], ['misc', 'Misc', 'Misc', is('misc')]]
  };

  // Never flagged as outclassed: special attacks, set effects, slayer, utility
  var PROTECT = new RegExp(['ring of shadows', 'xeric', 'glory', 'arclight', 'emberlight', 'scorching bow', 'burning claws', 'keris', 'dragon hunter', 'blisterwood', 'salve', 'slayer helm', 'black mask', 'warhammer', 'voidwaker', 'dragon (dagger|claws|thrownaxe|mace)',
    'granite (hammer|maul)', 'godsword', 'blowpipe', 'bulwark', 'elidinis', 'dragonfire', 'dragon defender', 'crystal (halberd|bow|helm|body|legs|shield)', 'leaf-bladed', 'insulated', 'mirror shield', 'witchwood', "ava's", 'void', 'bow of faerdhinen', 'dark bow', 'atlatl', 'noxious', 'inquisitor', 'obsidian', 'tzhaar|toktz',
    'berserker necklace', 'tome of', 'occult', 'imbued .* cape', 'fire cape', 'infernal cape', 'max cape', 'graceful', 'explorer', 'ardougne cloak', 'karamja gloves', 'falador shield', 'varrock armour', 'morytania legs', 'kandarin headgear', 'desert amulet', 'fremennik sea', 'western banner', 'wilderness sword', "rada's",
    'quest point cape', 'ring of the gods', 'lightbearer', 'ring of (wealth|dueling|suffering|recoil|endurance)', '(games|skills) necklace', 'crozier', 'holy wraps', 'devout', 'brimstone', 'toxic staff', 'trident', 'sanguinesti', 'dawnbringer', 'bracelet', 'amulet of (the damned|blood fury)', 'bloodbark', 'swampbark',
    "(ahrim|dharok|guthan|karil|torag|verac)'s", '(blood|blue|eclipse) moon', 'justiciar', 'shayzien', "zealot's", 'proselyte', 'initiate', 'defence cape', 'spirit shield', 'silverlight', 'darklight', "iban's", 'anti-dragon', 'skillcape', 'slayer\'s staff', 'staff of the dead', 'staff of light', 'staff of balance', 'webweaver|ursine|accursed|viggora|craw|thammaron', 'climbing boots', 'dramen|lunar'].join('|'), 'i');
  // Worn often enough to stay in the bank even when it could go in the house
  var WORN = /graceful|fire cape|infernal cape|imbued|ava's|void|max cape|crafting cape|construct\. cape|farming cape|quest point cape|achievement diary cape|ardougne|mythical cape|blessing$|holy wraps/i;
  // One is not enough, or they get used up, so extras are not flagged
  var USED_UP = /ring of (recoil|forging|life|pursuit|visibility)|binding necklace|dodgy necklace|phoenix necklace|bracelet of|expeditious|flamtaer|castle wars bracelet|efaritay|amulet of (chemistry|bounty|power|magic|strength|accuracy)|explosive|^rope$|lockpick|box trap|snare|pouch|^abyssal whip$|^battlestaff$|necklace of|warrior|mithril seeds| net$|lobster pot|bucket|javelin|knife\(|dart|thrownaxe|chinchompa|candle|torch|lantern|mould|bow string|thread/i;
  var DIARY = /^(ardougne cloak|desert amulet|explorer's ring|falador shield|fremennik sea boots|kandarin headgear|karamja gloves|morytania legs|rada's blessing|varrock armour|western banner|wilderness sword) ([1-4])$/i;
  var METAL = ['bronze', 'iron', 'steel', 'black', 'mithril', 'adamant', 'rune'];
  var TOOL_NEEDS = { pickaxe:['mining', 61], axe:['woodcutting', 61], harpoon:['fishing', 61] };
  var JUNK = {};
  'cabbage|broken glass|bark|basket|empty sack|leaves|damaged armour|broken armour|broken staff|broken arrow|rusty sword|old boot|buttons|bucket of water|bucket of slime|jug|jug of water|bowl|pot|vial|waterskin(0)|waterskin(1)|oily cloth|thin snail meat|fish offcuts|lantern lens|yellow feather|orange feather|split log|spiked boots|desert shirt|desert robe|desert boots|desert top|desert robes|white apron|brown apron|empty plant pot|circlet of water (uncharged)|crushed gem|ashes|burnt fish|mind helmet|shantay pass|bronze wire|iron spit|dwarven helmet|charcoal'
    .split('|').forEach(function(n) { JUNK[n] = 1; });
  var CHARGED = /^(ring of dueling|games necklace|burning amulet|necklace of passage|skills necklace|amulet of glory|combat bracelet|ring of wealth) ?\((\d)\)$/i;
  var CHARGE_CAP = { 'skills necklace':4, 'amulet of glory':4, 'combat bracelet':4 };
  var NO_DECANT = /overload|absorption|xeric|twisted potion|kodai|elder|revitalisation|prayer enhance|\bmix\b|weapon poison|castlewars|teleport|mixture|calquat|nectar|tears of|ambrosia|liquid adrenaline|silk dressing|blessed crystal scarab|smelling/i;

  // Quest items that still have a job once their quest is done
  var STILL_USED = /^(dwarven rock cake|holy wrench|silver sickle \(b\)|druid pouch|ghostspeak amulet|catspeak amulet.*|ring of charos.*|ring of visibility|seal of passage|crystal-mine key|crystal trinket|battered key|lyre|gas mask|m'speak amulet|commorb.*|ogre bellows.*|(yellow|red|orange|brown) spice \(\d\)|suqah tooth|ground tooth|dramen branch|bullroarer|snake charm|sled|clockwork suit|shadow sword|item list|kruk monkey greegree|white pearl( seed)?|ancient teleporter|pink dye|orb|stone (left|right) (arm|leg)|collection log|current duck|blackstone fragment|perfected shadow torch|revitalising idol|anima portal|enchanted symbol)$/i;
  // Things that look like clutter but have a job. The reason is shown on the item.
  var TREE = 'Part of a gardener\'s payment for watching a spirit tree.', BOAT = 'You use this to build on your boat, as often as you like.', CHEST = 'Opens a one-off reward chest. Once you\'ve opened it, you can drop this.';
  var KEEP_WHY = { 'heart of ithell': BOAT, 'captured wind mote': BOAT, 'ralph\'s fabric roll': BOAT, 'barrel stand': BOAT, 'stormy key': CHEST, 'fetid key': CHEST, 'serrated key': CHEST,
    'crystal trinket': 'You need this to get into the Temple of Light, even after Song of the Elves.', 'battered key': 'Opens the Elemental Workshop.', 'suqah tooth': TREE, 'ground tooth': TREE,
    'dramen branch': 'Makes a new dramen staff if you lose yours, without another trip to Entrana.', 'bullroarer': 'You need this for a master clue step.', 'snake charm': 'Used in Pyramid Plunder.', 'sled': 'You need this for two elite clue steps.',
    'clockwork suit': 'You need this for a master clue step.', 'shadow sword': 'Used for a clue step.',
    'abyssal whip': 'An abyssal tentacle uses up its whip, so spares are worth keeping.' };
  'yellow red orange brown'.split(' ').forEach(function(c) { for (var x = 1; x < 5; x++) KEEP_WHY[c + ' spice (' + x + ')'] = 'For spicy stews, which boost skills by a few levels.'; });
  // Cheap supplies people stockpile on purpose: only clutter in small amounts
  var SUPPLY = /^(vial|jug|bowl|basket|empty sack|empty plant pot|pot|bucket of water|jug of water)$/i;
  var NEED = null;
  function neededFor(n) {                 // unfinished quests that ask for this item
    var has = typeof completedSet !== 'undefined' ? completedSet : new Set();
    if (!NEED) { NEED = {}; BANK_NEEDS.forEach(function(q) { q[2].split('|').forEach(function(x) { (NEED[x] = NEED[x] || []).push(q); }); }); }
    var l = n.toLowerCase(), hit = NEED[l] || NEED[l.replace(/ ?\(\d\)$/, '')] || [];
    return hit.filter(function(q) { return !has.has(q[0]); }).map(function(q) { return q[1]; });
  }
  function listOf(a, max) { return a.length > max ? a.slice(0, max).join(', ') + ' and ' + (a.length - max) + ' more' : a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]; }
  // Which of an item's quests the player hasn't ticked off. Uses the site's own progress list.
  function questState(d) {
    if (!d.qs) return null;
    var has = typeof completedSet !== 'undefined' ? completedSet : new Set(), st = { open: [], unknown: [], done: [], event: false };
    d.qs.forEach(function(q) {
      if (q[1] === -1) st.event = true;
      else if (!q[1]) st.unknown.push(q[0]);
      else st[q[1].every(function(o) { return has.has(o); }) ? 'done' : 'open'].push(q[0]);
    });
    st.linked = (d.ms || []).filter(function(q) { return q[1] && q[1] !== -1 && !q[1].every(function(o) { return has.has(o); }); }).map(function(q) { return q[0]; });
    return st;
  }

  // ---------- The bank ----------
  var ALL = [], BANK = [], ROW = {};       // ALL: one row per item. BANK: the same, plus a row for spare copies
  function loadBank() {
    ALL = (UI.bank || []).map(function(r) {
      var id = r[0], known = !!DB[id];
      var i = { id: id, key: String(id), q: r[1], full: r[1], known: known, d: DB[id] || { n: UI.names[id] || 'Item ' + id, img:'', ge:false, qst:false, ha:0, lim:0, sec:'Other', p:0, sl:'', cs:'', sc:null, st:'', stv:0, rc:'', qs:null, ms:null } };
      return i;
    });
    BANK = ALL.slice();
  }
  function dose(n) { var m = /^(.+?) ?\(([1-4])\)$/.exec(n); return m ? [m[1].toLowerCase(), +m[2]] : null; }
  function bare(n) { return n.replace(/ ?\([^)]*\)/g, '').replace(/ \d+$/, '').toLowerCase(); }
  function gearSec(i) { return i.d.sec === 'Melee' || i.d.sec === 'Ranged' || i.d.sec === 'Magic'; }
  function isGear(i) { return i.d.sl && i.d.sl !== 'ammo' && i.d.sc && gearSec(i); }
  function isWep(d) { return d.sl === 'weapon' || d.sl === '2h'; }
  function top(d) { return Math.max(d.sc[0], d.sc[1], d.sc[2]); }

  var WORN_OUT = /^(ahrim|dharok|guthan|karil|torag|verac)'s .* (75|50|25|0)$/i;
  // Something you own in the same slot that is clearly better. Returns a sentence, or ''.
  function outclassed(i, pool) {
    var d = i.d, wep = isWep(d), mx = top(d), need = S.budget ? 2 : 1;
    if (d.fx || PROTECT.test(d.n) || /\((or|i|g|t|e|l)\)|ornament/i.test(d.n)) return '';
    var rivals = pool.filter(function(x) { return x !== i && x.d.sl === d.sl && (!wep || x.d.cs === d.cs) && bare(x.d.n) !== bare(d.n) && (S.repair || !WORN_OUT.test(x.d.n)); });
    if (mx <= 0) {                        // plain armour: beaten only by something at least as good at everything
      if (wep) return '';
      var full = rivals.filter(function(x) {
        return x.d.sc[3] >= d.sc[3] && [0, 1, 2, 4].every(function(k) { return x.d.sc[k] >= d.sc[k]; }) && (x.d.sc[3] > d.sc[3] || top(x.d) > mx);
      }).sort(function(a, b) { return b.d.sc[3] - a.d.sc[3]; });
      return full.length >= need ? full[0].d.n + ' is better in every way' : '';
    }
    var won = [];
    for (var s = 0; s < 3; s++) {
      if (d.sc[s] < mx * 0.35 || d.sc[s] <= 0) continue;
      var c = rivals.filter(function(x) { return x.d.sc[s] > d.sc[s] + 0.5 && x.d.sc[4] >= d.sc[4] - 1 && (d.sl !== 'shield' || x.d.sc[3] >= d.sc[3] * 0.6); }).sort(function(a, b) { return b.d.sc[s] - a.d.sc[s]; });
      if (c.length < need) return '';
      won.push(c[0].d.n + ' for ' + STYLE[s]);
    }
    return won.length ? 'you have ' + won.join(' and ') : '';
  }

  var potential = {};
  function decide() {
    LIVE = livePrices();
    var iron = ironman(), nat = unit(NATURE) || 100, never = {}, own = {}, potions = {}, jewels = {}, diary = {}, hilt = 0, tools = {}, defender = false;
    S.never.split('\n').forEach(function(x) { x = x.trim().toLowerCase(); if (x) never[x] = 1; });
    var stats = typeof playerStats === 'object' && playerStats ? playerStats : {};
    potential = {}; ROW = {};
    ALL.forEach(function(i) { i.q = i.full; ROW[i.key] = i; });
    ALL.forEach(function(i) {
      var n = i.d.n, l = n.toLowerCase(), m;
      own[l] = 1;
      var ds = dose(n);
      if (ds && GROUP[i.d.sec] === 'food' && !NO_DECANT.test(n)) { (potions[ds[0]] = potions[ds[0]] || []).push([ds[1], i]); own['p:' + ds[0]] = (own['p:' + ds[0]] || 0) + ds[1] * i.q; }
      if ((m = CHARGED.exec(n)) && +m[2] <= (CHARGE_CAP[m[1].toLowerCase()] || 8)) (jewels[m[1].toLowerCase()] = jewels[m[1].toLowerCase()] || []).push([+m[2], i]);
      if ((m = DIARY.exec(n))) diary[m[1].toLowerCase()] = Math.max(diary[m[1].toLowerCase()] || 0, +m[2]);
      if ((m = /^ghommal's hilt (\d)$/i.exec(n))) hilt = Math.max(hilt, +m[1]);
      if ((m = /^(dragon|infernal|crystal|3rd age) (pickaxe|axe|harpoon)$/i.exec(n))) tools[m[2].toLowerCase()] = n;
      if (/^(dragon|avernic) defender/i.test(n)) defender = n;
    });
    var pool = ALL.filter(isGear), splits = [];
    // Best piece for each slot and style: that is the gear you wear
    var best = {}, rank = {};
    pool.forEach(function(i) {
      var s = top(i.d) > 0 ? [i.d.sc[0], i.d.sc[1], i.d.sc[2]].indexOf(top(i.d)) : 3;
      var k = i.d.sec + '|' + (i.d.sl === '2h' ? 'weapon' : i.d.sl); (rank[k] = rank[k] || []).push(i);
      i.score = s === 3 ? i.d.sc[3] / 1000 : i.d.sc[s];
    });
    Object.keys(rank).forEach(function(k) { rank[k].sort(function(a, b) { return b.score - a.score || b.d.sc[3] - a.d.sc[3]; }).forEach(function(i, x) { i.rank = x; if (!x) best[i.id] = 1; }); });

    ALL.forEach(function(i) {
      var d = i.d, n = d.n, l = n.toLowerCase(), r = null, why, m, qs = questState(d), needs = neededFor(n);
      i.needs = needs;
      i.alt = ''; i.spare = 0; i.mtab = null; i.msec = null; i.manual = false;
      var p = unit(i.id), count = i.q;
      // An item leaving the bank: sell, alch or drop. Spare copies are checked for value one at a time.
      function leave(reason, each) {
        var alchEach = d.ha - nat, alch = alchEach * count, ge = afterTax(p, n) * count, check = each ? Math.max(afterTax(p, n), alchEach) : Math.max(ge, alch);
        if (iron || !d.ge) {
          if (d.ge && alchEach > 0) return { dest:'High alch', why: reason + ' Alchs for ' + gp(d.ha * count) + ' gp.' };
          return { dest:'Drop / destroy', why: reason + (d.ge ? ' Not worth a nature rune to alch.' : '') };
        }
        if (!p) return { dest:'Review first', why: reason + ' There\'s no GE price for it, so check its value before you sell or drop it.' };
        if (check >= S.reviewGp) return { dest:'Review first', why: reason + ' Worth about ' + gp(check) + ' gp' + (each ? ' each' : '') + ', so make sure you don\'t need it.' };
        if (S.junkDrop && Math.max(ge, alch) < S.junkGp) return { dest:'Drop / destroy', why: reason + ' Together they\'re worth about ' + gp(ge) + ' gp.' };
        if (S.alchBetter && alch > ge) return { dest:'High alch', why: reason + ' Alching makes ' + gp(alch) + ' gp after runes, the GE ' + gp(ge) + ' gp.' };
        return { dest:'Sell on GE', why: reason + ' About ' + gp(ge) + ' gp after tax.' };
      }
      // Your own calls come first
      if (d.sec === 'Coins') r = { dest:'keep', why:'Coins stay in the main tab.' };
      else if (never[l]) r = { dest:'keep', why:'On your never sell or drop list.', lock: true };
      if (!r && UI.ov[i.key]) {
        var o = UI.ov[i.key];
        if (o.indexOf('sec:') === 0 && BANK_SECTIONS.indexOf(o.slice(4)) > 0) { i.msec = o.slice(4); r = { dest:'keep', why:'You moved this here.' }; }
        else if (o.indexOf('tab:') === 0) { i.mtab = o.slice(4); r = { dest:'keep', why:'You moved this here.' }; }
        else r = { dest: o, why: o === 'keep' ? 'You chose to keep this.' : 'You chose this.' };
        i.manual = true;
      }
      // Beaten by something else you own
      if (!r && S.superseded) {
        if ((m = DIARY.exec(n)) && +m[2] < diary[m[1].toLowerCase()]) r = { dest:'Drop / destroy', why:'You have the tier ' + diary[m[1].toLowerCase()] + ' version. The diary\'s taskmaster gives lost rewards back.' };
        else if ((m = /^ghommal's hilt (\d)$/i.exec(n)) && +m[1] < hilt) r = { dest:'Drop / destroy', why:'You have Ghommal\'s hilt ' + hilt + '.' };
        else if (defender && (m = /^(\w+) defender$/i.exec(n)) && METAL.indexOf(m[1].toLowerCase()) >= 0) r = { dest:'Drop / destroy', why:'You have the ' + defender + '. The cyclopes in the Warriors\' Guild drop these again if you ever want one.' };
        else if ((m = /^(\w+) (pickaxe|axe|harpoon)$/i.exec(n)) && METAL.indexOf(m[1].toLowerCase()) >= 0 && tools[m[2].toLowerCase()]) {
          var req = TOOL_NEEDS[m[2].toLowerCase()], lvl = +stats[req[0]] || 0;
          if (!lvl || lvl >= req[1]) r = leave('You have the ' + tools[m[2].toLowerCase()] + '.');
        } else if ((m = /^(\w+) talisman$/i.exec(n)) && own[m[1].toLowerCase() + ' tiara']) r = leave('Your ' + m[1].toLowerCase() + ' tiara does the same job without using a slot in your inventory.');
      }
      // Storage outside the bank
      if (!r && d.st) {
        var k = d.st, built = k === 'treasure_chest' ? S.treasure_chest >= d.stv : S[k], always = k === 'leprechaun' || k === 'seed_vault' || k === 'bookcase' || k === 'menagerie' || k === 'potion_storage';
        var used = !always && !S.storeUsed && !/^shayzien/i.test(n) && (WORN.test(n) || /^(Gathering|Fishing|Hunter|Artisan tools|Runecraft & mining jewellery)$/.test(d.sec) || best[i.id] || (isGear(i) && !outclassed(i, pool)));
        if (used) i.alt = built ? STORE[k] : '';
        else if (!built) { potential[k] = (potential[k] || 0) + 1; i.alt = '!' + STORE[k]; }
        else if (k === 'leprechaun') r = { dest: STORE[k], why: i.q > d.stv ? 'The leprechaun holds ' + num(d.stv) + ' of these, so ' + num(i.q - d.stv) + ' would be left over.' : 'The leprechaun holds up to ' + num(d.stv) + ' and gives them back at any farming patch.' };
        else if (k === 'bookcase') r = { dest: STORE[k], why:'Your bookcase can hold a copy, so you can take it out and read it any time.' };
        else if (k === 'potion_storage') r = { dest: STORE[k], why: l === 'vial' ? 'Potion storage keeps your empty vials too.' : 'Goes in your potion storage, which holds every dose together and hands back whatever size you ask for.' };
        else if (k === 'seed_vault') r = { dest: STORE[k], why:'The Farming Guild seed vault holds this.' };
        else r = { dest: STORE[k], why:'It fits in your ' + STORE[k].toLowerCase() + '.' };
      }
      // Potions and jewellery that can be combined
      if (!r && S.combine) {
        var ds = dose(n), set = ds && potions[ds[0]], what = 'dose', cap = 4, who = 'Bob Barter at the GE does it for free on a members world';
        if ((m = CHARGED.exec(n)) && (set = jewels[m[1].toLowerCase()])) { ds = [m[1].toLowerCase(), +m[2]]; what = 'charge'; who = 'Murky Matt at the GE does it'; if (ds[1] > (CHARGE_CAP[ds[0]] || 8)) set = null; }
        if (set && set.length > 1) {
          var hi = Math.max.apply(null, set.map(function(x) { return x[0]; }));
          if (ds[1] < hi) {
            var doses = set.reduce(function(a, x) { return a + x[0] * x[1].q; }, 0);
            r = { dest:'Combine', why: 'You have ' + set.length + ' part-used stacks of this, ' + num(doses) + ' ' + what + 's in all. Combine them into one stack: ' + who + '.' };
          }
        }
      }
      // Gear you've outgrown
      if (!r && isGear(i) && (isWep(d) ? S.outWeapons : S.outArmour) && (why = outclassed(i, pool))) {
        why = 'Outclassed: ' + why + '.';
        if (d.ge) r = leave(why);
        else if (d.rc) r = { dest:'Drop / destroy', why: why + ' You can get it back: ' + d.rc };
        else i.note = why + ' It isn\'t tradeable and there\'s no note on getting it back, so dropping it is your call.';
      }
      // Quest and misc items
      if (!r && S.dropReclaim && d.rc && !STILL_USED.test(n) && group(d.sec) === 'misc' && (qs ? qs.done.length && !qs.unknown.length : /diango/i.test(d.rc))) r = { dest:'Drop / destroy', why:'You can get this back if you need it. ' + d.rc };
      if (!r && S.quest && d.sec === 'Quest items' && qs && !STILL_USED.test(n)) {
        if (qs.done.length) r = { dest:'Quest leftovers', why:'You\'ve finished ' + qs.done.join(' and ') + ', so you can usually get rid of this. ' + (d.once ? 'You can\'t get another one, though, so check its wiki page first.' : 'Check its wiki page if you\'re not sure.') };
        else if (qs.event) r = { dest:'Quest leftovers', why:'From an old holiday event.' };
      }
      if (!r && S.sellMats && group(d.sec) === 'mats' && d.ge && !iron) r = leave('Skilling material you chose to sell.');
      if (!r && S.junk && d.ge && (JUNK[l] || (/^burnt /.test(l) && l !== 'burnt page')) && !(SUPPLY.test(n) && i.q >= 50)) r = leave('Cheap to buy or pick up again.');

      // Nothing for an unfinished quest leaves the bank, whatever rule flagged it
      if (qs && !i.manual && (r ? !r.lock && r.dest !== STORE.leprechaun && r.dest !== 'Combine' : d.sec === 'Quest items')) {
        if (qs.open.length) r = { dest:'keep', why:'For ' + qs.open.join(' and ') + ', which ' + (qs.open.length > 1 ? 'aren\'t' : 'isn\'t') + ' ticked off in your progress yet.', quest: true };
        else if (qs.linked.length) r = { dest:'keep', why:'Its wiki page also mentions ' + listOf(qs.linked, 2) + ', which you haven\'t finished, so it\'s staying for now.', quest: true };
        else if (qs.unknown.length && !qs.done.length) r = { dest:'keep', why:'For ' + qs.unknown.join(' and ') + ', which this site doesn\'t track, so it\'s staying put.' };
      }
      // Something another quest will ask for: clutter, leftovers and replaced gear all stay
      if (needs.length && r && !r.lock && !i.manual && /^(Drop|Sell|High|Quest|Review)/.test(r.dest) && !/ (pickaxe|axe|harpoon)$/i.test(n)) r = { dest:'keep', why:'You\'ll need this for ' + listOf(needs, 2) + '.', quest: true, need: true };
      r = r || { dest:'keep', why: KEEP_WHY[l] || '' };
      i.quest = !!r.quest;
      i.dest = r.dest; i.why = r.why;
      if (i.dest === 'keep') {
        // More copies than you need
        if (S.spares && d.ge && !i.manual && !r.lock && !r.quest && i.q > 1 && !USED_UP.test(n) && ((isGear(i) && d.cs !== 'thrown' && d.cs !== 'chinchompas') || /^(Gathering|Fishing|Artisan tools|Outfits & agility|Diary & quest rewards|Slayer & shared)$/.test(d.sec)) && !/spray|cooler|bag of salt|lit bug/i.test(n)) i.spare = i.q - 1;
        if (!i.why) i.why = i.note || (d.fx ? 'It has a special effect that its stats don\'t show.' : i.known ? (best[i.id] ? 'The best ' + d.sec.toLowerCase() + ' ' + ({ '2h':'weapon', weapon:'weapon', head:'helmet', neck:'amulet', hands:'gloves', feet:'boots' }[d.sl] || d.sl) + ' in your bank, by stats.' : 'Nothing to change.' + (d.sec === 'Other' ? '' : ' It goes with ' + d.sec.toLowerCase() + '.')) : 'This item is newer than the item list here, so it stays in your bank.');
        // Spares share the slot of the one you keep, so clearing them only makes sense for the gp
        if (i.spare && !UI.ov[i.key + 's'] && p && Math.max(iron ? 0 : afterTax(p, n), d.ha - nat) * i.spare < S.spareGp) i.spare = 0;
        if (i.spare) {                    // keep one here, and give the rest their own row and their own answer
          count = i.spare;
          var sk = i.key + 's', so = UI.ov[sk], reason = 'You have ' + num(i.full) + ' and only need one.';
          var v = so ? { dest: so, why: reason + ' You chose this for the spares.' } : leave(reason, true);
          var row = { id: i.id, key: sk, q: i.spare, full: i.spare, known: true, d: d, dest: v.dest, why: v.why + (!d.ge && !so ? ' These can\'t be sold.' : ''), alt:'', spare: 0, split: true, manual: !!so, mtab: null, rank: i.rank };
          splits.push(row); ROW[sk] = row; i.q = 1;
          i.why += ' The other ' + (i.spare > 1 ? num(i.spare) + ' are' : 'one is') + ' in Clear out.';
        }
        if (needs.length && !r.need) i.why += ' Also used in ' + listOf(needs, 2) + '.';
        if (i.alt.charAt(0) === '!') i.why += ' It could go in a ' + i.alt.slice(1).toLowerCase() + ' if you had one.';
        else if (i.alt) i.why += ' It could also go in your ' + i.alt.toLowerCase() + '.';
      }
      i.note = '';
    });
    BANK = ALL.concat(splits);
  }

  // ---------- Tabs ----------
  function spareTabs() { return Math.max(0, Math.min(S.spare, MAX_TABS - LAYOUTS[S.layout].length)); }
  function tabsFor() {
    var sp = [];
    for (var k = 1; k <= spareTabs(); k++) sp.push(['spare' + k, 'Spare tab ' + k, '+']);
    return [['all', 'View all', 'All']].concat(LAYOUTS[S.layout].map(function(x) { return [x[0], x[1], x[2]]; }), sp, [['out', 'Clear out', 'Clear<br>out']]);
  }
  function tabNames() { var T = { main:'Main tab' }; tabsFor().forEach(function(t) { T[t[0]] = t[1]; }); return T; }
  function realTab(k) { return tabsFor().some(function(t) { return t[0] === k && k !== 'all' && k !== 'out'; }); }
  function natural(sec) {
    var t = group(sec), L = LAYOUTS[S.layout];
    if (t === 'main') return 'main';
    for (var x = 0; x < L.length; x++) if (L[x][3](t, sec)) return L[x][0];
    return L[L.length - 1][0];
  }
  function place() {
    BANK.forEach(function(i) {
      if (i.dest !== 'keep') { i.vt = 'out'; i.vs = i.dest; return; }
      if (i.msec) { i.vt = natural(i.msec); i.vs = i.msec; return; }
      var home = natural(i.d.sec), moved = i.mtab && realTab(i.mtab) && i.mtab !== home;
      i.vt = moved ? i.mtab : home;
      i.vs = moved ? 'Moved here' : i.d.sec;
    });
  }
  // Which set a piece belongs to: "Lumberjack boots" -> lumberjack. '' for anything that isn't a set piece.
  var PIECE = / (full helm|med helm|sq shield|robe tops?|robe bottoms?|robe legs|robe skirt|hat|hood|helm|helmet|mask|coif|headband|sallet|hauberk|cuisse|top|body|platebody|chainbody|leathertop|robetop|robes?|shirt|jacket|garb|chestplate|brassard|platelegs|plateskirt|legs|leggings|trousers|bottoms?|chaps|leatherskirt|robeskirt|skirt|tassets|boots|shoes|slippers|greaves|gloves|gauntlets|bracers|vambraces|cape|cloak|waders|tights|monocle|armour|kiteshield|shield|gown|apron|costume|d'hide|dragonhide|hide)$/;
  var SAME_SET = { 'warm gloves':'pyromancer', 'gas mask':'mourner', 'fishbowl helmet':'diving', 'diving apparatus':'diving', 'flippers':'diving' };
  function setKey(d) {
    if (!d.sl || d.sl === 'ammo' || d.sl === 'neck' || d.sl === 'ring') return '';
    var l = d.n.toLowerCase().replace(/ ?\([^)]*\)/g, '').replace(/ \d+$/, ''), m;
    if (SAME_SET[l]) return SAME_SET[l];
    if ((m = /^(ahrim|dharok|guthan|karil|torag|verac)'s /.exec(l)) || (m = /^(blood|blue|eclipse) moon /.exec(l))) return m[1];
    if (/ of the eye$/.test(l)) return 'eye';
    if (isWep(d)) return '';
    var k = l;
    while (PIECE.test(k)) k = k.replace(PIECE, '');
    return k !== l ? k : '';
  }
  // Order for everything that isn't worn: like with like (all the logs, then all the planks), lowest tier first
  var TIER = 'bronze|copper|tin|iron|lead|steel|silver|black|coal|white|gold|mithril|adamant|adamantite|rune|runite|nickel|cupronickel|dragon|achey tree|oak|willow|teak|jatoba|juniper|arctic pine|maple|mahogany|camphor|yew|ironwood|magic|redwood|rosewood|opal|jade|red topaz|topaz|sapphire|emerald|ruby|diamond|dragonstone|onyx|zenyte|air|water|earth|fire|mind|body|cosmic|chaos|nature|law|death|astral|blood|soul|wrath'.split('|');
  function family(n) {
    var l = n.toLowerCase().replace(/ ?\([^)]*\)/g, '').replace(/^(uncut|grimy|raw|burnt|clean) .*$/, '$1'), w = l.split(' ').pop().replace(/s$/, '');
    return w === 'necklace' || w === 'bracelet' || w === 'ring' || w === 'amulet' ? 'jewellery ' + w : w;
  }
  function tier(n) {
    var l = n.toLowerCase().replace(/^uncut /, ''), t = -1;
    TIER.forEach(function(x, k) { if (l === x || l.indexOf(x + ' ') === 0) t = k; });
    return t;
  }
  function sorted(list) {
    var ti = { main:-1 }; tabsFor().forEach(function(t, k) { ti[t[0]] = k; });
    var so = function(s) { var k = BANK_SECTIONS.indexOf(s); return k >= 0 ? k : s === 'Moved here' ? 900 : 500 + DEST.indexOf(s); };
    var slot = function(i) { var k = SLOT_ORDER.indexOf(i.d.sl); return k < 0 ? 99 : k; };
    var bySlot = S.sort === 'slot', best = S.layout === 'rows', sets = {}, fams = {};
    list.forEach(function(i) {
      i.set = ''; i.fam = '';
      var here = i.vt + '|' + i.vs + '|';
      if (!(bySlot || (best && isGear(i))) || (i.vt === 'out' && !isStore(i.dest))) return;
      var k = setKey(i.d);
      if (k) { i.setk = here + k; var g = sets[i.setk] = sets[i.setk] || { slots: {}, n: 0, score: 0 }; g.slots[i.d.sl] = 1; g.n++; g.score = Math.max(g.score, isGear(i) ? top(i.d) + i.d.sc[3] / 50 : 0); }
      else i.setk = '';
      if (bySlot && !i.d.sl && GROUP[i.d.sec] !== 'food') { i.fam = here + family(i.d.n); fams[i.fam] = (fams[i.fam] || 0) + 1; }
    });
    list.forEach(function(i) { if (i.setk && sets[i.setk] && Object.keys(sets[i.setk].slots).length > 1) i.set = i.setk; });
    return list.slice().sort(function(a, b) {
      var c = ti[a.vt] - ti[b.vt] || so(a.vs) - so(b.vs);
      if (c) return c;
      if (a.set || b.set) {           // whole sets first, strongest at the top, then the odd pieces
        if (!a.set !== !b.set) return a.set ? -1 : 1;
        if (a.set !== b.set) return sets[b.set].score - sets[a.set].score || a.set.localeCompare(b.set);
        c = slot(a) - slot(b);
      }
      else if (best && isGear(a) && isGear(b) && a.vt !== 'out') c = (a.rank || 0) - (b.rank || 0) || slot(a) - slot(b);
      else if (S.sort === 'value' || (a.vt === 'out' && !isStore(a.dest))) c = unit(b.id) * b.q - unit(a.id) * a.q;
      else if (S.sort === 'qty') c = b.q - a.q;
      else if (S.sort === 'slot') {
        c = slot(a) - slot(b);
        if (!c && a.fam && b.fam) {
          var fa = fams[a.fam] > 1, fb = fams[b.fam] > 1;
          if (fa !== fb) return fa ? -1 : 1;
          c = a.fam.localeCompare(b.fam) || tier(a.d.n) - tier(b.d.n);
        }
      }
      return c || a.d.n.localeCompare(b.d.n, 'en', { numeric: true });
    });
  }
  // Lays a sorted list out in rows of 8. Sets never split across rows and have a gap between them.
  // Returns [{ pos, i, first, last }] plus where the next row starts.
  function arrange(list, start) {
    var out = [], pos = start || 0, k = 0, anySet = false;
    while (k < list.length) {
      var i = list[k], n = 1;
      if (i.set) {
        while (k + n < list.length && list[k + n].set === i.set) n++;
        var col = pos % 8;
        if (anySet && col) { pos++; col = pos % 8; }
        if (col && col + n > 8) pos = Math.ceil(pos / 8) * 8;
        anySet = true;
        for (var x = 0; x < n; x++) out.push({ pos: pos++, i: list[k + x], first: !x, last: x === n - 1 });
      } else {
        if (anySet) { pos = Math.ceil(pos / 8) * 8; anySet = false; }
        out.push({ pos: pos++, i: i });
      }
      k += n;
    }
    return { cells: out, next: pos };
  }

  // ---------- Drawing ----------
  function tile(i) { var n = i.d.n.replace(/^Grimy /, 'Gr. '); return '<span class="bk-tx">' + esc(n.length > 22 ? n.slice(0, 21) + '…' : n) + '</span>'; }
  function icon(i) {
    var f = i.id === 995 ? 'Coins 10000.png' : i.d.img;
    if (!f) return tile(i);
    return '<img class="bk-im" draggable="false" loading="lazy" alt="" src="' + WIKI + 'images/' + esc(encodeURIComponent(f.replace(/ /g, '_'))) + '" data-id="' + i.key + '">';
  }
  function qty(q) {
    if (q <= 1) return '';
    if (q < 1e5) return '<span class="bk-q">' + q + '</span>';
    if (q < 1e7) return '<span class="bk-q k">' + Math.floor(q / 1e3) + 'K</span>';
    return '<span class="bk-q m">' + Math.floor(q / 1e6) + 'M</span>';
  }
  function leaving(i) { return i.dest !== 'keep' || i.spare > 0; }
  function cell(i, at) {
    var q = UI.now ? i.full : i.q;
    var c = 'bk-it' + (at && i.set ? ' set' + (at.first ? ' sf' : '') + (at.last ? ' sl' : '') : '') + (UI.done[i.key] ? ' done' : '') + (sel === i.key ? ' sel' : '') + (UI.now ? (leaving(i) ? ' go' : '') : i.manual ? ' ov' : '');
    return '<button type="button" class="' + c + '" data-vs="' + esc(i.vs) + '" data-id="' + i.key + '" aria-label="' + esc(i.d.n + (q > 1 ? ', ' + num(q) : '') + (UI.now && leaving(i) ? ', in Clear out' : '') + (UI.done[i.key] ? ', done' : '')) + '">' + icon(i) + qty(q) + '</button>';
  }
  function shown() {
    var q = query.trim().toLowerCase(), list;
    if (q) list = BANK.filter(function(i) { return i.d.n.toLowerCase().indexOf(q) >= 0; });
    else if (UI.tab === 'all') list = BANK.filter(function(i) { return i.vt !== 'out'; });
    else list = BANK.filter(function(i) { return i.vt === UI.tab; });
    return sorted(UI.hide ? list.filter(function(i) { return !UI.done[i.key]; }) : list);
  }
  function render() {
    document.body.classList.toggle('bk-empty', !BANK.length);
    // one import form: on the page until there's a bank, then behind the Import button
    var seat = $(BANK.length ? 'bk-dlg-import-body' : 'bk-start');
    if ($('bk-import').parentNode !== seat) seat.appendChild($('bk-import'));
    if (!BANK.length) { sel = null; info(); return; }
    place();
    if (UI.tab !== 'all' && UI.tab !== 'out' && !realTab(UI.tab)) UI.tab = 'all';
    var focus = document.activeElement && document.activeElement.closest && document.activeElement.closest('.bk-it');
    var focusId = focus && focus.dataset.id, q = query.trim(), T = tabNames(), list = shown(), count = {}, h = '', lt = null, ls = null, byTab = q || UI.tab === 'all';
    list.forEach(function(i) { var k = i.vt + '|' + i.vs; count[k] = (count[k] || 0) + 1; });
    if (UI.now) {                         // the bank as it was exported
      list = ALL.filter(function(i) { return (!q || i.d.n.toLowerCase().indexOf(q.toLowerCase()) >= 0) && !(UI.hide && UI.done[i.key]); });
      h = !UI.ord ? '<div class="bk-nownote">Import your bank again to see it in its real order. The first version of this page didn\'t keep it.</div>' :
        list.length ? '<div class="bk-nownote">Your bank in the order it was exported. A red corner means some or all of it is in Clear out. The export doesn\'t say where your tabs start, so it\'s one long list.</div>' + list.map(function(i) { return cell(i); }).join('') : '';
    } else for (var k = 0, at = 0; k < list.length;) {      // one section at a time
      var i0 = list[k], run = [];
      while (k < list.length && list[k].vt === i0.vt && list[k].vs === i0.vs) run.push(list[k++]);
      if (byTab && i0.vt !== lt) { h += '<div class="bk-hd big">' + esc(T[i0.vt]) + '</div>'; lt = i0.vt; at = 0; }
      if (UI.secs) { h += '<div class="bk-hd" data-vs="' + esc(i0.vs) + '">' + esc(i0.vs) + ' <i>' + count[i0.vt + '|' + i0.vs] + '</i></div>'; at = 0; }
      var a = arrange(run, at);
      a.cells.forEach(function(c) { while (at < c.pos) { h += '<span class="bk-gap"></span>'; at++; } h += cell(c.i, c); at++; });
    }
    $('bk-grid').innerHTML = h || '<div class="bk-none">' + (q ? 'No items match.' : UI.hide ? 'All done here.' : UI.tab.indexOf('spare') === 0 ? 'Empty. Move items here for whatever you\'re working on right now.' : UI.tab === 'out' ? 'Nothing to clear out.' : 'Nothing here.') + '</div>';
    if (focusId) { var f = $('bk-grid').querySelector('[data-id="' + focusId + '"]'); if (f) f.focus({ preventScroll: true }); }
    var kept = ALL.filter(function(i) { return i.dest === 'keep'; }).length;
    $('bk-cnt').innerHTML = kept + '<b>' + ALL.length + '</b>';
    $('bk-cnt').title = kept + ' of ' + ALL.length + ' items stay in the bank';
    $('bk-ttl').textContent = q ? 'Search: ' + q : UI.now ? 'Your bank now' : UI.tab === 'all' ? 'Your bank, sorted' : T[UI.tab] || '';
    $('bk-tabs').innerHTML = tabsFor().map(function(t) {
      var k = t[0], first = k !== 'all' && k !== 'out' && sorted(BANK.filter(function(i) { return i.vt === k; }))[0], on = UI.tab === k && !q && !UI.now;
      return '<button type="button" class="bk-tab' + (k === 'out' ? ' out' : '') + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-t="' + k + '" title="' + esc(t[1]) + '" aria-label="' + esc(t[1]) + '">' + (first ? icon(first) : '<span>' + t[2] + '</span>') + '</button>';
    }).join('');
    ['now', 'new'].forEach(function(v) { $('bk-v-' + v).setAttribute('aria-pressed', (v === 'now') === UI.now); });
    progress(); info(); exportList(); save();
    $('bk-saveerr').hidden = !saveFailed;
    if ($('bk-dlg-set').open) tiles();
  }
  function worth(i) {
    if (i.dest === 'High alch') return Math.max(0, i.d.ha - (unit(NATURE) || 100)) * i.q;
    return i.dest === 'Sell on GE' ? afterTax(unit(i.id), i.d.n) * i.q : 0;
  }
  // The to-do list: one row per kind of job, with house storage rolled into one
  var JOBS = [
    ['Review first', 'Look at these yourself', 'Worth a lot, or no price to go on.'],
    ['Combine', 'Combine part-used stacks', 'Potions go to Bob Barter and jewellery to Murky Matt, both at the Grand Exchange.'],
    ['High alch', 'High alch', 'Pays more than the GE, even after nature runes.'],
    ['Sell on GE', 'Sell on the GE', 'Totals are after tax.'],
    ['store', 'Put into storage', 'All of these can come back out whenever you want.'],
    ['Quest leftovers', 'Clear quest leftovers', 'From quests you\'ve finished. Check the wiki if you\'re not sure.'],
    ['Drop / destroy', 'Drop', 'Worth next to nothing, or you can get it back.']
  ];
  var job = null;
  function jobItems(k) { return BANK.filter(function(i) { return k === 'store' ? isStore(i.dest) : i.dest === k; }); }
  function progress() {
    var todo = BANK.filter(function(i) { return i.dest !== 'keep'; }), done = todo.filter(function(i) { return UI.done[i.key]; }).length;
    var slots = ALL.filter(function(i) { return i.dest !== 'keep'; }).length;
    var sum = function(list) { return list.reduce(function(a, i) { return a + worth(i); }, 0); };
    var value = BANK.reduce(function(a, i) { return a + unit(i.id) * i.q; }, 0);
    $('bk-stats').innerHTML = [[gp(value), 'bank value'], [slots, 'slots you can free'], [gp(sum(todo)), 'gp from clearing out']]
      .map(function(x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('');
    $('bk-pbar').style.width = (todo.length ? done / todo.length * 100 : 100) + '%';
    $('bk-done').textContent = todo.length ? done + ' of ' + todo.length + ' done' : 'Nothing to clear out';
    $('bk-jobs').innerHTML = JOBS.map(function(j) {
      var list = jobItems(j[0]); if (!list.length) return '';
      var d = list.filter(function(i) { return UI.done[i.key]; }).length, g = sum(list), on = job === j[0], first = sorted(list)[0];
      var parts = '';
      if (on && j[0] === 'store') {
        var by = {}; list.forEach(function(i) { by[i.dest] = (by[i.dest] || 0) + 1; });
        parts = '<div class="bk-parts">' + DEST.filter(function(k) { return by[k]; }).map(function(k) { return '<button type="button" data-go="' + esc(k) + '">' + esc(k) + ' <i>' + by[k] + '</i></button>'; }).join('') + '</div>';
      }
      return '<li class="bk-job' + (on ? ' on' : '') + (d === list.length ? ' fin' : '') + '"><button type="button" class="bk-jobtop" data-job="' + esc(j[0]) + '" aria-expanded="' + on + '"><span class="bk-ji">' + icon(first) + '</span><span class="bk-jt"><b>' + (ironman() && j[0] === 'High alch' ? 'High alch for coins' : j[1]) + '</b><small>' + list.length + (list.length > 1 ? ' items' : ' item') + (g ? ' · ' + gp(g) + ' gp' : '') + '</small></span><span class="bk-jn">' + (d === list.length ? 'Done' : d ? d + ' / ' + list.length : '') + '</span></button>' +
        (on ? '<div class="bk-jobmore"><p>' + (ironman() && j[0] === 'High alch' ? 'Outclassed or spare, and worth more than the nature rune.' : j[2]) + '</p>' + parts + '<button type="button" class="btn btn-ghost" data-all="' + esc(j[0]) + '">' + (d === list.length ? 'Untick all' : 'Mark all done') + '</button></div>' : '') + '</li>';
    }).join('');
    var pot = Object.keys(potential).reduce(function(a, k) { return a + potential[k]; }, 0);
    $('bk-house').hidden = !pot; $('bk-housen').textContent = pot;
    var qk = ALL.filter(function(i) { return i.quest; }).length, any = typeof completedSet !== 'undefined' && completedSet.size;
    $('bk-quest').innerHTML = !qk ? '' : any ? qk + (qk > 1 ? ' items are' : ' item is') + ' staying for quests you haven\'t finished. Done one? Tick it on <a href="progression.html">Progression</a>.' :
      'The site doesn\'t know which quests you\'ve done, so ' + qk + ' quest items are staying put. <a href="stats.html">Look up your name</a> or tick quests on <a href="progression.html">Progression</a>.';
    $('bk-price').textContent = (LIVE ? 'Live GE prices, updated every hour.' : 'GE prices from December 2026, because live prices aren\'t loading.') + (ironman() ? ' Ironman mode is on, so nothing is marked to sell.' : '');
    $('bk-sparenote').textContent = spareTabs() < S.spare ? 'Only ' + spareTabs() + ' fit with this layout, as a bank has 9 tabs.' : 'Empty tabs for whatever you\'re doing now.';
  }
  function choices(i) {
    var c = [['auto', 'Automatic'], ['keep', i.split ? 'Keep them all' : 'Keep in bank']];
    if (!i.split) tabsFor().forEach(function(t) { if (t[0] !== 'all' && t[0] !== 'out') c.push(['tab:' + t[0], 'Move to ' + t[1]]); });
    if (!i.split && !UI.now) BANK_SECTIONS.forEach(function(s) { if (s !== 'Coins' && natural(s) === (i.vt === 'out' ? natural(i.d.sec) : i.vt) && s !== i.d.sec) c.push(['sec:' + s, 'Put under ' + s]); });
    if (i.d.ge) c.push(['Sell on GE', 'Sell on GE']);
    if (i.d.ha) c.push(['High alch', 'High alch']);
    c.push(['Drop / destroy', 'Drop / destroy']);
    if (i.d.st && !i.split) c.push([STORE[i.d.st], 'Store: ' + STORE[i.d.st]]);
    return c;
  }
  function info() {
    var i = sel != null && ROW[sel], box = $('bk-info');
    box.classList.toggle('on', !!i);
    $('bk-lastm').textContent = note; $('bk-lastm').hidden = !note;
    $('bk-undo2').disabled = !past.length; $('bk-undo2').title = past.length ? 'Undo: ' + past[past.length - 1].what : 'Nothing to undo';
    if (!i) { box.innerHTML = '<p class="bk-hint">' + (tick ? 'Tap items to tick them off.' : 'Pick an item to see why it goes where it does, or drag it to another tab or section.') + '</p>' + (note ? '<p class="bk-last" role="status">' + esc(note) + '</p>' : ''); return; }
    var d = i.d, p = unit(i.id), T = tabNames(), cur = UI.ov[i.key] || 'auto';
    var worthTxt = d.sec === 'Coins' ? '' : (d.ge ? (p ? gp(p * i.q) + ' gp' + (i.q > 1 ? ' (' + gp(p) + ' each)' : '') : 'No GE price') : 'Can\'t be sold') + (d.ha ? ' · alch ' + gp(d.ha) : '') + (d.ge && d.lim ? ' · buy limit ' + num(d.lim) : '');
    box.innerHTML = '<button type="button" class="bk-x" id="bk-close" aria-label="Close">✕</button><div class="bk-nm">' + esc(d.n) + (i.q > 1 ? ' <i>× ' + num(i.q) + '</i>' : '') + (i.split ? ' <i>spare</i>' : '') + '</div>' +
      '<div class="bk-dest' + (i.dest === 'keep' ? '' : ' go') + '">' + esc(i.dest === 'keep' ? 'Keep in ' + T[i.vt] : i.dest) + '</div><p>' + esc(i.why) + '</p>' + (worthTxt ? '<div class="bk-val">' + esc(worthTxt) + '</div>' : '') +
      '<div class="bk-acts"><select id="bk-ov" aria-label="Change what happens to this item">' +
      choices(i).concat(cur.indexOf('sec:') === 0 && !choices(i).some(function(c) { return c[0] === cur; }) ? [[cur, 'Put under ' + cur.slice(4)]] : []).map(function(c) { return '<option value="' + esc(c[0]) + '"' + (c[0] === cur ? ' selected' : '') + '>' + esc(c[1]) + '</option>'; }).join('') + '</select><button type="button" id="bk-tick1">' + (UI.done[i.key] ? 'Untick' : 'Tick off') + '</button>' +
      '<a href="' + WIKI + 'w/Special:Lookup?type=item&amp;id=' + i.id + '" target="_blank" rel="noopener">Wiki</a></div>';
  }
  // ---------- Undo ----------
  // Call before a change. Keeps the last 100, until the page is closed.
  function mark(what) {
    past.push({ what: what, S: Object.assign({}, S), done: Object.assign({}, UI.done), ov: Object.assign({}, UI.ov), secs: UI.secs, hide: UI.hide, bank: UI.bank, names: UI.names, ord: UI.ord });
    if (past.length > 100) past.shift();
    note = 'Last change: ' + what + '.';
    $('bk-undo').hidden = true;
  }
  function undo() {
    var u = past.pop(); if (!u) return;
    var other = u.bank !== UI.bank;
    S = u.S; UI.done = u.done; UI.ov = u.ov; UI.secs = u.secs; UI.hide = u.hide; UI.bank = u.bank; UI.names = u.names; UI.ord = u.ord;
    sel = null; note = 'Undone: ' + u.what + '.'; $('bk-undo').hidden = true;
    if (other) { loadBank(); say('Back to your previous bank.'); }
    paint(); decide(); render();
  }
  function nameOf(key) { return ROW[key] ? ROW[key].d.n : 'item'; }
  function setOv(key, v) {
    if ((UI.ov[key] || 'auto') === v) return;
    var n = nameOf(key);
    mark(v === 'auto' ? 'put ' + n + ' back on automatic' : v === 'keep' ? 'set ' + n + ' to keep' : 'moved ' + n + ' to ' + (v.indexOf('tab:') === 0 ? tabNames()[v.slice(4)] : v.replace(/^sec:/, '')));
    if (v === 'keep' && /s$/.test(key)) { delete UI.ov[key]; key = sel = key.slice(0, -1); }   // keeping the spares keeps the whole stack
    if (v === 'auto') delete UI.ov[key]; else UI.ov[key] = v;
    decide(); render();
  }
  function toggle(id) { mark((UI.done[id] ? 'unticked ' : 'ticked off ') + nameOf(id)); if (UI.done[id]) delete UI.done[id]; else UI.done[id] = 1; render(); }

  // ---------- Import ----------
  function amount(s) {
    var m = /^([\d,.]+)\s*([kmb]?)$/i.exec(String(s).trim());
    if (!m) return NaN;
    return Math.floor(parseFloat(m[1].replace(/,/g, '')) * ({ k:1e3, m:1e6, b:1e9 }[m[2].toLowerCase()] || 1));
  }
  // Reads a Bank Memory copy (tabs), a CSV, or a plain typed list such as "Shark x 200"
  function parse(text) {
    var out = {}, order = [], names = {}, bad = [], skipped = 0;
    var lines = text.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/).filter(function(l) { return l.trim(); });
    if (!lines.length) return null;
    var head = lines[0].toLowerCase(), sep = head.indexOf('\t') >= 0 ? '\t' : ',', cols = null;
    if (/item id/.test(head)) {
      var h = head.split(sep).map(function(x) { return x.replace(/"/g, '').trim(); });
      cols = [h.indexOf('item id'), h.indexOf('item name'), h.findIndex(function(x) { return /quantity|qty/.test(x); })];
      lines.shift();
    }
    lines.forEach(function(l) {
      var id = 0, q = 1, nm = '', c;
      if (cols) {
        c = sep === '\t' ? l.split('\t') : (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map(function(x) { return x.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'); });
        id = parseInt(c[cols[0]], 10); nm = cols[1] >= 0 ? (c[cols[1]] || '').trim() : ''; q = cols[2] >= 0 ? amount(c[cols[2]] || '') : 1;
      } else if ((c = /^(\d+)\t([^\t]*)\t([\d,]+)$/.exec(l.trim()))) { id = +c[1]; nm = c[2]; q = amount(c[3]); }
      else if ((c = /^(\d+)\s*[,;:\t ]\s*(\d+)$/.exec(l.trim())) && DB[+c[1]]) { id = +c[1]; q = +c[2]; }
      else {
        var t = l.trim(); nm = t; id = idByName(t);
        if (!id && (c = /^(.+?)\s*(?:[\t,:;]|\bx\b|\s)\s*x?\s*([\d.,]+[kmb]?)$/i.exec(t)) && (id = idByName(c[1]))) q = amount(c[2]);
        if (!id && (c = /^([\d.,]+[kmb]?)\s*x?\s+(.+)$/i.exec(t)) && (id = idByName(c[2]))) q = amount(c[1]);
      }
      if (!(id > 0)) { bad.push(l.trim().slice(0, 40)); return; }
      if (q === 0) { skipped++; return; }        // bank placeholder
      if (!(q > 0)) { bad.push(l.trim().slice(0, 40)); return; }
      if (!out[id]) order.push(id);        // keep the bank's own order
      out[id] = (out[id] || 0) + q;
      if (!DB[id] && nm) names[id] = nm.slice(0, 60);
    });
    return { bank: order.map(function(id) { return [id, out[id]]; }), names: names, bad: bad, skipped: skipped };
  }
  function say(t) { $('bk-msg').textContent = t; }
  function startWith(bank, names) {
    var had = !!UI.bank; if (had) mark('imported a bank');
    UI.bank = bank; UI.names = names; UI.done = {}; UI.tab = 'all'; UI.ord = true; UI.now = false; sel = null; query = ''; $('bk-q').value = '';
    loadBank(); decide(); render();
    $('bk-undo').hidden = !had;
    $('bk-paste').value = ''; shut('bk-dlg-import');
  }
  function doImport(text) {
    var r = parse(text || '');
    if (!r) { say('There\'s nothing to read yet. Paste your bank first.'); return; }
    if (!r.bank.length) { say('No items found in that. Use "Copy item data to clipboard" in the Bank Memory plugin, or type one item per line.'); return; }
    startWith(r.bank, r.names);
    say(r.bank.length + ' items sorted.' + (r.skipped ? ' ' + r.skipped + ' empty placeholders skipped.' : '') + (r.bad.length ? ' ' + r.bad.length + ' lines not recognised: ' + r.bad.slice(0, 3).join('; ') + (r.bad.length > 3 ? '…' : '') : ''));
    if (typeof psTrack === 'function') psTrack('bank_import');
    window.scrollTo(0, 0);
  }
  // Made-up mid-level account, so people can try the page without a bank
  var SAMPLE = 'Coins:4200000|Rune platebody:1|Rune platelegs:1|Rune full helm:1|Rune scimitar:3|Dragon scimitar:1|Abyssal whip:1|Dragon defender:1|Rune defender:1|Adamant defender:1|Bandos chestplate:1|Fighter torso:1|Helm of neitiznot:1|Berserker helm:1|Amulet of glory(4):3|Amulet of glory(2):1|Amulet of fury:1|Dragon boots:1|Rune boots:1|Barrows gloves:1|Fire cape:1|Obsidian cape:1|Berserker ring:1|Warrior ring:1|' +
    'Black d\'hide body:1|Black d\'hide chaps:1|Red d\'hide body:1|Green d\'hide body:1|Ava\'s accumulator:1|Rune crossbow:2|Magic shortbow (i):1|Toxic blowpipe:1|Mystic robe top:1|Mystic robe bottom:1|Ahrim\'s robetop:1|Trident of the seas:1|Iban\'s staff:1|Staff of fire:2|Slayer helmet:1|Rune arrow:1450|Ruby bolts (e):320|Adamant bolts:85|Mithril dart:600|Fire rune:12000|Water rune:8000|Law rune:640|Nature rune:900|Death rune:3100|Chaos rune:4500|' +
    'Prayer potion(4):42|Prayer potion(3):11|Prayer potion(2):7|Prayer potion(1):4|Super combat potion(4):9|Super combat potion(2):3|Super strength(3):6|Strength potion(3):12|Antipoison(4):5|Antidote++(4):8|Restore potion(4):6|Super restore(4):15|Stamina potion(4):10|Stamina potion(1):6|Energy potion(3):14|Shark:240|Lobster:86|Monkfish:310|' +
    'Ring of dueling(8):6|Ring of dueling(3):1|Games necklace(8):4|Games necklace(1):1|Varrock teleport:90|Teleport to house:130|Ectophial:1|Ardougne cloak 2:1|Ardougne cloak 1:1|Dramen staff:2|Dragon pickaxe:1|Rune pickaxe:1|Rune axe:1|Dragon axe:1|Hammer:5|Chisel:2|Knife:3|Tinderbox:2|Spade:2|Rake:3|Seed dibber:2|Watering can(8):1|Supercompost:84|Graceful hood:1|Graceful top:1|Graceful legs:1|Graceful boots:1|Graceful gloves:1|Graceful cape:1|' +
    'Angler hat:1|Angler top:1|Prospector helmet:1|Prospector jacket:1|Yew logs:1200|Oak plank:310|Coal:2100|Iron ore:780|Uncut sapphire:36|Grimy ranarr weed:44|Snape grass:210|Ranarr seed:12|Snapdragon seed:4|Potato seed:300|Yew seed:3|Big bones:180|Dragon bones:95|Mark of grace:28|Tokkul:14200|Clue scroll (medium):1|Coal bag:1|Rune pouch:1|Cabbage:3|Bucket:14|Ghostspeak amulet:1|Skavid map:1|Attack cape:1|Attack hood:1|Rune platebody (t):1|Mithril platebody:1|Blood\'n\'tar snelm:1|Pet rock:1';
  function sample() {
    startWith(SAMPLE.split('|').map(function(x) { var k = x.lastIndexOf(':'); return [idByName(x.slice(0, k)), +x.slice(k + 1)]; }).filter(function(r) { return r[0]; }), {});
    say('This is a made-up bank to try things on. Import yours whenever you like.');
    if (typeof psTrack === 'function') psTrack('bank_sample');
  }

  // ---------- RuneLite bank tags ----------
  // Format from RuneLite's own TabInterface: banktags,1,<name>,<icon id>,layout,<slot>,<item id>,...
  function tagString(tab) {
    var list = sorted(BANK.filter(function(i) { return i.vt === tab; })), pos = 0, data = [];
    if (!list.length) return '';
    for (var k = 0; k < list.length;) {
      var vs = list[k].vs, run = [];
      while (k < list.length && list[k].vs === vs) run.push(list[k++]);
      if (UI.secs) pos = Math.ceil(pos / 8) * 8;   // each section starts a new row
      var a = arrange(run, pos);
      a.cells.forEach(function(c) { data.push(c.pos, c.i.id); });
      pos = a.next;
    }
    return ['banktags', 1, tabNames()[tab].replace(/[<>:\/,]/g, ''), list[0].id, 'layout'].concat(data).join(',');
  }
  function exportList() {
    var T = tabNames();
    $('bk-export').innerHTML = tabsFor().filter(function(t) { return t[0] !== 'all' && BANK.some(function(i) { return i.vt === t[0]; }); }).map(function(t) {
      return '<button type="button" class="btn btn-ghost" data-x="' + t[0] + '">Copy ' + esc(T[t[0]]) + '</button>';
    }).join('');
  }
  function copy(text, done) {
    function old() {
      var a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); done(ok);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function() { done(true); }, old); else old();
  }

  // ---------- Settings ----------
  function shut(id) { var d = $(id); if (d.open) d.close(); }
  function show(id, tab) { $(id).showModal(); if (id === 'bk-dlg-set') { pane(tab || 'house'); paint(); tiles(); } }
  function pane(k) {
    document.querySelectorAll('[data-pane]').forEach(function(b) { b.setAttribute('aria-pressed', b.dataset.pane === k); });
    document.querySelectorAll('.bk-pane').forEach(function(p) { p.hidden = p.id !== 'bk-pane-' + k; });
  }
  function paint() {
    Object.keys(DEF).forEach(function(k) { var e = $('bk-s-' + k); if (!e) return; if (e.type === 'checkbox') e.checked = S[k]; else e.value = String(S[k]); });
    document.querySelectorAll('[name=bk-layout]').forEach(function(e) { e.checked = e.value === S.layout; });
    $('bk-hide').setAttribute('aria-pressed', UI.hide); $('bk-tick').setAttribute('aria-pressed', tick);
    $('bk-s-secs').checked = UI.secs;
  }
  function tiles() {                      // how many of your items each storage would take
    Object.keys(STORE).forEach(function(k) {
      var e = $('bk-n-' + k); if (!e) return;
      var n = potential[k] || ALL.filter(function(i) { return i.dest === STORE[k]; }).length;
      e.textContent = n ? n + (n > 1 ? ' items' : ' item') : 'Nothing of yours';
    });
  }
  $('bk-dlg-set').addEventListener('change', function(e) {
    if (e.target.name === 'bk-layout' || /^bk-s-/.test(e.target.id)) {
      var lb = e.target.closest('label'), t = lb && (lb.querySelector('b') || lb.querySelector('span') || lb);
      t = t ? (t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.textContent : t.textContent).trim() : '';
      mark('changed a setting' + (t ? ' (' + t + ')' : ''));
    }
    if (e.target.name === 'bk-layout') S.layout = e.target.value;
    else if (e.target.id === 'bk-s-secs') UI.secs = e.target.checked;
    else {
      var k = (e.target.id || '').replace('bk-s-', '');
      if (!(k in DEF)) return;
      if (e.target.type === 'checkbox') S[k] = e.target.checked;
      else if (typeof DEF[k] === 'number') S[k] = Math.max(0, Math.round(+e.target.value || 0));
      else S[k] = e.target.value;
      if (k === 'spare') S.spare = Math.min(4, S.spare);
    }
    paint(); decide(); render();
  });
  $('bk-allpoh').onclick = function() {
    mark('ticked all house storage');
    ['armour_case', 'cape_rack', 'magic_wardrobe', 'toy_box', 'fancy_dress', 'bookcase', 'menagerie'].forEach(function(k) { S[k] = true; }); S.treasure_chest = 3; paint(); decide(); render();
  };
  $('bk-reset').onclick = function() { mark('reset settings'); S = Object.assign({}, DEF); UI.secs = true; paint(); decide(); render(); };
  document.addEventListener('click', function(e) {
    var o = e.target.closest('[data-open]'), c = e.target.closest('[data-shut]'), p = e.target.closest('[data-pane]');
    if (o) show(o.dataset.open, o.dataset.at); else if (c) shut(c.dataset.shut); else if (p) pane(p.dataset.pane);
    else if (e.target.tagName === 'DIALOG' && e.target.classList.contains('bk-dlg')) e.target.close();   // tap outside to close
  });

  // ---------- Events ----------
  function go(t, section) {
    UI.tab = t; UI.now = false; query = ''; $('bk-q').value = ''; render(); $('bk-well').scrollTop = 0;
    if (section) Array.prototype.some.call($('bk-grid').querySelectorAll('.bk-hd'), function(h) {
      if (h.firstChild.textContent.trim() !== section) return false;
      $('bk-well').scrollTop = h.offsetTop - $('bk-well').offsetTop; return true;
    });
  }
  $('bk-tabs').onclick = function(e) { var b = e.target.closest('.bk-tab'); if (b) go(b.dataset.t); };
  $('bk-jobs').onclick = function(e) {
    var t = e.target.closest('[data-job]'), a = e.target.closest('[data-all]'), g = e.target.closest('[data-go]');
    if (a) {
      var list = jobItems(a.dataset.all), all = list.every(function(i) { return UI.done[i.key]; });
      if (list.length) mark((all ? 'unticked ' : 'ticked off ') + list.length + (list.length > 1 ? ' items' : ' item'));
      list.forEach(function(i) { if (all) delete UI.done[i.key]; else UI.done[i.key] = 1; }); render(); return;
    }
    if (g) { go('out', g.dataset.go); return; }
    if (!t) return;
    job = job === t.dataset.job ? null : t.dataset.job;
    if (!job) { render(); return; }
    var first = jobItems(job)[0];
    go('out', job === 'store' ? DEST.filter(function(k) { return isStore(k) && jobItems(k).length; })[0] : first.dest);
    if (innerWidth <= 900) $('bk-main').scrollIntoView({ block: 'start' });
  };
  $('bk-apply').onclick = function() { doImport($('bk-paste').value); };
  $('bk-file').onchange = function(e) { var f = e.target.files[0]; e.target.value = ''; if (f) f.text().then(doImport, function() { say('That file couldn\'t be read.'); }); };
  $('bk-sample').onclick = sample;
  $('bk-undo').onclick = $('bk-undo2').onclick = undo;
  document.addEventListener('keydown', function(e) {
    if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'z') return;
    if (/^(TEXTAREA|SELECT)$/.test(e.target.tagName) || (e.target.tagName === 'INPUT' && !/^(checkbox|radio)$/.test(e.target.type))) return;   // leave typing alone
    if (past.length) { e.preventDefault(); undo(); }
  });
  $('bk-info').addEventListener('click', function(e) { if (e.target.id === 'bk-close') { sel = null; render(); } else if (e.target.id === 'bk-tick1') toggle(sel); });
  $('bk-info').addEventListener('change', function(e) { if (e.target.id === 'bk-ov') setOv(sel, e.target.value); });
  $('bk-export').onclick = function(e) {
    var b = e.target.closest('[data-x]'); if (!b) return;
    copy(tagString(b.dataset.x), function(ok) { $('bk-xmsg').textContent = ok ? tabNames()[b.dataset.x] + ' copied. Now import it in RuneLite.' : 'Your browser blocked the copy. Try again.'; });
    if (typeof psTrack === 'function') psTrack('bank_export_tag');
  };
  $('bk-v-now').onclick = $('bk-v-new').onclick = function() { UI.now = this.id === 'bk-v-now'; sel = null; render(); $('bk-well').scrollTop = 0; };
  $('bk-q').oninput = function(e) { query = e.target.value; render(); };
  $('bk-hide').onclick = function() { mark(UI.hide ? 'showed ticked items' : 'hid ticked items'); UI.hide = !UI.hide; paint(); render(); };
  $('bk-tick').onclick = function() { tick = !tick; sel = null; paint(); render(); };
  var armed = 0;
  $('bk-untick').onclick = function() {
    var b = this;
    if (!armed) { b.textContent = 'Tap again to clear'; armed = setTimeout(function() { armed = 0; b.textContent = 'Clear ticks'; }, 3000); return; }
    clearTimeout(armed); armed = 0; b.textContent = 'Clear ticks'; mark('cleared all ticks'); UI.done = {}; render();
  };
  $('bk-grid').addEventListener('click', function(e) {
    var it = e.target.closest('.bk-it'); if (!it || dragged) return;
    var id = it.dataset.id;
    if (tick) { toggle(id); return; }
    sel = sel === id ? null : id; render();
  });
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && sel != null && !document.querySelector('dialog[open]')) { sel = null; render(); } });

  // Drag onto a tab: mouse straight away, touch after a short hold so scrolling still works
  var drag = null, dragged = false;
  function target(x, y) {
    var el = document.elementFromPoint(x, y), t = el && el.closest('.bk-tab');
    if (t) return t.dataset.t === 'all' ? null : { el: t, v: t.dataset.t === 'out' ? 'auto' : 'tab:' + t.dataset.t, name: t.title };
    var s = !UI.now && el && el.closest('#bk-grid [data-vs]'), vs = s && s.dataset.vs, me = ROW[drag.id];
    if (!vs || vs === me.vs) return null;
    var head = Array.prototype.filter.call($('bk-grid').querySelectorAll('.bk-hd[data-vs]'), function(h) { return h.dataset.vs === vs; })[0] || s;
    if (BANK_SECTIONS.indexOf(vs) > 0) return { el: head, v: 'sec:' + vs, name: vs };
    if (choices(me).some(function(c) { return c[0] === vs; })) return { el: head, v: vs, name: vs };
    return null;
  }
  function edge() {                       // scroll the bank when an item is held near its top or bottom
    if (!drag || !drag.on) return;
    var w = $('bk-well').getBoundingClientRect();
    if (drag.cx > w.left && drag.cx < w.right) {
      if (drag.cy > w.top && drag.cy < w.top + 44) $('bk-well').scrollTop -= 9;
      else if (drag.cy < w.bottom && drag.cy > w.bottom - 44) $('bk-well').scrollTop += 9;
    }
    requestAnimationFrame(edge);
  }
  function begin(x, y) {
    drag.on = true; tip.style.display = 'none';
    drag.g = document.createElement('div'); drag.g.className = 'bk-ghost'; drag.g.innerHTML = icon(ROW[drag.id]) + '<span class="bk-to"></span>'; document.body.appendChild(drag.g);
    move(x, y); edge();
  }
  function move(x, y) {
    drag.cx = x; drag.cy = y;
    drag.g.style.left = x + 'px'; drag.g.style.top = y + 'px';
    document.querySelectorAll('.bk-bank .drop').forEach(function(e) { e.classList.remove('drop'); });
    drag.t = target(x, y); if (drag.t) drag.t.el.classList.add('drop');
    drag.g.lastChild.textContent = drag.t ? drag.t.name : '';
  }
  function end(cancel) {
    if (!drag) return;
    clearTimeout(drag.timer);
    var d = drag; drag = null;
    if (!d.on) return;
    d.g.remove(); dragged = true; setTimeout(function() { dragged = false; }, 50);
    document.querySelectorAll('.bk-bank .drop').forEach(function(e) { e.classList.remove('drop'); });
    if (!cancel && d.t) setOv(d.id, d.t.v);
  }
  $('bk-grid').addEventListener('pointerdown', function(e) {
    var it = e.target.closest('.bk-it'); if (!it || e.button > 0 || tick) return;
    if (/s$/.test(it.dataset.id)) return;  // spares only live in Clear out
    drag = { id: it.dataset.id, x: e.clientX, y: e.clientY, on: false, touch: e.pointerType !== 'mouse' };
    if (drag.touch) drag.timer = setTimeout(function() { if (drag && !drag.on) begin(drag.x, drag.y); }, 380);
  });
  addEventListener('pointermove', function(e) {
    if (!drag) return;
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) <= 8) return;
      if (drag.touch) { clearTimeout(drag.timer); drag = null; return; }
      begin(e.clientX, e.clientY);
    }
    move(e.clientX, e.clientY);
  });
  addEventListener('pointerup', function() { end(false); });
  addEventListener('pointercancel', function() { end(true); });
  document.addEventListener('touchmove', function(e) { if (drag && drag.on) e.preventDefault(); }, { passive: false });
  $('bk-grid').addEventListener('contextmenu', function(e) { if (drag) e.preventDefault(); });

  var tip = $('bk-tip');
  $('bk-grid').addEventListener('pointermove', function(e) {
    var it = e.pointerType === 'mouse' && !drag && e.target.closest('.bk-it'), i = it && ROW[it.dataset.id];
    if (!i) { tip.style.display = 'none'; return; }
    tip.innerHTML = '<b>' + esc(i.d.n + (i.split ? ' · spares' : '')) + '</b><i>' + esc(i.dest === 'keep' ? 'Keep · ' + i.vs : i.dest) + '</i>' + esc(i.why);
    tip.style.display = 'block';
    tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 6) + 'px'; tip.style.top = Math.min(e.clientY + 16, innerHeight - tip.offsetHeight - 6) + 'px';
  });
  $('bk-grid').addEventListener('pointerleave', function() { tip.style.display = 'none'; });
  $('bk-well').addEventListener('scroll', function() { tip.style.display = 'none'; });
  document.addEventListener('error', function(e) {
    var im = e.target; if (!im || im.tagName !== 'IMG' || !im.classList.contains('bk-im')) return;
    var i = ROW[im.dataset.id]; im.outerHTML = i ? tile(i) : '';
  }, true);

  // Re-sort when the site's Ironman switch or its GE prices change
  var imb = $('ironman-toggle-btn');
  if (imb) imb.addEventListener('click', function() { setTimeout(function() { decide(); render(); }, 0); });
  if (typeof window.refreshGEPriceSurfaces === 'function') {
    var before = window.refreshGEPriceSurfaces;
    window.refreshGEPriceSurfaces = function() { before.apply(this, arguments); decide(); render(); };
  }

  function boot() { loadBank(); paint(); decide(); render(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__bank = { parse: parse, tagString: tagString, afterTax: afterTax, idByName: idByName, sample: sample, import: doImport, state: function() { return { S: S, UI: UI, BANK: BANK, ALL: ALL, potential: potential }; }, redo: function() { decide(); render(); }, SAMPLE: SAMPLE };
})();
