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
    DB[r[0]] = { n: r[1], img: r[2] === '-' ? '' : (r[2] || r[1]) + '.png', ge: !!(r[3] & 1), qst: !!(r[3] & 2), ha: r[4] || 0, lim: r[5] || 0,
      sec: BANK_SECTIONS[r[6] || 0], p: r[7] || 0, sl: BANK_SLOTS[r[8] || 0], cs: BANK_WEAPONS[r[9] || 0], sc: sc,
      st: r[11] ? BANK_STORES[r[11]] : '', stv: r[12] || 0, rc: r[13] ? BANK_RECLAIM[r[13]] : '' };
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
    outArmour:true, outWeapons:false, budget:false, reviewGp:5000000, combine:true, superseded:true, quest:true, dropReclaim:true, junk:true, junkDrop:true, junkGp:1000 };
  var S = Object.assign({}, DEF);
  var UI = { tab:'out', done:{}, hide:false, secs:true, ov:{}, bank:null, names:{} };
  var sel = null, query = '', tick = false, undoState = null;
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  (function load() {
    var s = {};
    try { s = obj(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
    var a = obj(s.S), u = obj(s.UI);
    Object.keys(DEF).forEach(function(k) { if (typeof a[k] === typeof DEF[k]) S[k] = a[k]; });
    if (!{ style:1, rows:1, activity:1, minimal:1 }[S.layout]) S.layout = 'style';
    if (typeof u.tab === 'string') UI.tab = u.tab;
    UI.hide = !!u.hide; UI.secs = u.secs !== false;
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
    treasure_chest:'Treasure chest', bookcase:'Bookcase', menagerie:'Menagerie', seed_vault:'Seed vault', leprechaun:'Tool leprechaun' };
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
  var USED_UP = /ring of (recoil|forging|life|pursuit|visibility)|binding necklace|dodgy necklace|phoenix necklace|bracelet of|expeditious|flamtaer|castle wars bracelet|efaritay|amulet of (chemistry|bounty|power|magic|strength|accuracy)|explosive|^rope$|lockpick|box trap|snare|pouch|battlestaff|necklace of|warrior|mithril seeds| net$|lobster pot|bucket|javelin|knife\(|dart|thrownaxe|chinchompa|candle|torch|lantern|mould|bow string|thread/i;
  var BETTER = {};                        // weaker potion -> what replaces it
  [['Attack potion', 'Super attack|Super combat potion|Divine super combat potion|Divine super attack potion'], ['Strength potion', 'Super strength|Super combat potion|Divine super combat potion|Divine super strength potion'],
   ['Defence potion', 'Super defence|Super combat potion|Divine super combat potion|Divine super defence potion'], ['Combat potion', 'Super combat potion|Divine super combat potion'], ['Restore potion', 'Super restore'],
   ['Antipoison', 'Superantipoison|Antidote+|Antidote++|Anti-venom|Anti-venom+|Extended anti-venom+'], ['Superantipoison', 'Antidote+|Antidote++|Anti-venom|Anti-venom+|Extended anti-venom+'], ['Antidote+', 'Antidote++|Anti-venom|Anti-venom+|Extended anti-venom+'],
   ['Antifire potion', 'Extended antifire|Super antifire potion|Extended super antifire'], ['Energy potion', 'Super energy|Stamina potion|Extended stamina potion']
  ].forEach(function(x) { BETTER[x[0].toLowerCase()] = x[1].toLowerCase().split('|'); });
  var DIARY = /^(ardougne cloak|desert amulet|explorer's ring|falador shield|fremennik sea boots|kandarin headgear|karamja gloves|morytania legs|rada's blessing|varrock armour|western banner|wilderness sword) ([1-4])$/i;
  var METAL = ['bronze', 'iron', 'steel', 'black', 'mithril', 'adamant', 'rune'];
  var TOOL_NEEDS = { pickaxe:['mining', 61], axe:['woodcutting', 61], harpoon:['fishing', 61] };
  var JUNK = {};
  'cabbage|broken glass|bark|basket|empty sack|leaves|damaged armour|broken armour|broken staff|broken arrow|rusty sword|old boot|buttons|bucket of water|bucket of slime|jug|jug of water|bowl|pot|vial|waterskin(0)|waterskin(1)|oily cloth|thin snail meat|fish offcuts|unlit torch|lantern lens|yellow feather|orange feather|split log|spiked boots|desert shirt|desert robe|desert boots|desert top|desert robes|white apron|brown apron|empty plant pot|circlet of water (uncharged)|crushed gem|ashes|burnt fish|mind helmet|shantay pass|bronze wire|iron spit|dwarven helmet|charcoal'
    .split('|').forEach(function(n) { JUNK[n] = 1; });
  var CHARGED = /^(ring of dueling|games necklace|burning amulet|necklace of passage|skills necklace|amulet of glory|combat bracelet|ring of wealth) ?\((\d)\)$/i;
  var CHARGE_CAP = { 'skills necklace':4, 'amulet of glory':4, 'combat bracelet':4 };
  var NO_DECANT = /overload|absorption|xeric|twisted potion|kodai|elder|revitalisation|prayer enhance|\bmix\b|weapon poison|castlewars|teleport|mixture|calquat|nectar|tears of|ambrosia|liquid adrenaline|silk dressing|blessed crystal scarab|smelling/i;

  // ---------- The bank ----------
  var BANK = [], ROW = {};
  function loadBank() {
    ROW = {};
    BANK = (UI.bank || []).map(function(r) {
      var id = r[0], known = !!DB[id];
      var i = { id: id, q: r[1], known: known, d: DB[id] || { n: UI.names[id] || 'Item ' + id, img:'', ge:false, qst:false, ha:0, lim:0, sec:'Other', p:0, sl:'', cs:'', sc:null, st:'', stv:0, rc:'' } };
      ROW[id] = i; return i;
    });
  }
  function dose(n) { var m = /^(.+?) ?\(([1-4])\)$/.exec(n); return m ? [m[1].toLowerCase(), +m[2]] : null; }
  function bare(n) { return n.replace(/ ?\([^)]*\)/g, '').replace(/ \d+$/, '').toLowerCase(); }
  function gearSec(i) { return i.d.sec === 'Melee' || i.d.sec === 'Ranged' || i.d.sec === 'Magic'; }
  function isGear(i) { return i.d.sl && i.d.sl !== 'ammo' && i.d.sc && gearSec(i); }
  function isWep(d) { return d.sl === 'weapon' || d.sl === '2h'; }
  function top(d) { return Math.max(d.sc[0], d.sc[1], d.sc[2]); }

  // Something you own in the same slot that is clearly better. Returns a sentence, or ''.
  function outclassed(i, pool) {
    var d = i.d, wep = isWep(d), mx = top(d), need = S.budget ? 2 : 1;
    if (PROTECT.test(d.n) || /\((or|i|g|t|e|l)\)|ornament/i.test(d.n)) return '';
    var rivals = pool.filter(function(x) { return x !== i && x.d.sl === d.sl && (!wep || x.d.cs === d.cs) && bare(x.d.n) !== bare(d.n); });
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
      var c = rivals.filter(function(x) { return x.d.sc[s] > d.sc[s] + 0.5 && x.d.sc[4] >= d.sc[4] - 1; }).sort(function(a, b) { return b.d.sc[s] - a.d.sc[s]; });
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
    potential = {};
    BANK.forEach(function(i) {
      var n = i.d.n, l = n.toLowerCase(), m;
      own[l] = 1;
      var ds = dose(n);
      if (ds && GROUP[i.d.sec] === 'food' && !NO_DECANT.test(n)) { (potions[ds[0]] = potions[ds[0]] || []).push([ds[1], i]); own['p:' + ds[0]] = 1; }
      if ((m = CHARGED.exec(n)) && +m[2] <= (CHARGE_CAP[m[1].toLowerCase()] || 8)) (jewels[m[1].toLowerCase()] = jewels[m[1].toLowerCase()] || []).push([+m[2], i]);
      if ((m = DIARY.exec(n))) diary[m[1].toLowerCase()] = Math.max(diary[m[1].toLowerCase()] || 0, +m[2]);
      if ((m = /^ghommal's hilt (\d)$/i.exec(n))) hilt = Math.max(hilt, +m[1]);
      if ((m = /^(dragon|infernal|crystal|3rd age) (pickaxe|axe|harpoon)$/i.exec(n))) tools[m[2].toLowerCase()] = n;
      if (/^(dragon|avernic) defender/i.test(n)) defender = n;
    });
    var pool = BANK.filter(isGear);
    // Best piece for each slot and style: that is the gear you wear
    var best = {}, rank = {};
    pool.forEach(function(i) {
      var s = top(i.d) > 0 ? [i.d.sc[0], i.d.sc[1], i.d.sc[2]].indexOf(top(i.d)) : 3;
      var k = i.d.sec + '|' + (i.d.sl === '2h' ? 'weapon' : i.d.sl); (rank[k] = rank[k] || []).push(i);
      i.score = s === 3 ? i.d.sc[3] / 1000 : i.d.sc[s];
    });
    Object.keys(rank).forEach(function(k) { rank[k].sort(function(a, b) { return b.score - a.score || b.d.sc[3] - a.d.sc[3]; }).forEach(function(i, x) { i.rank = x; if (!x) best[i.id] = 1; }); });

    BANK.forEach(function(i) {
      var d = i.d, n = d.n, l = n.toLowerCase(), r = null, why, m;
      i.alt = ''; i.spare = 0; i.mtab = null; i.manual = false;
      var p = unit(i.id), total = p * i.q;
      function leave(reason) {            // tradeable item leaving the bank: sell, alch or drop
        var alchEach = d.ha - nat, alch = alchEach * i.q, ge = afterTax(p, n) * i.q;
        if (iron || !d.ge) {
          if (d.ge && alchEach > 0) return { dest:'High alch', why: reason + ' Alchs for ' + gp(d.ha * i.q) + ' gp.' };
          return { dest:'Drop / destroy', why: reason + (d.ge ? ' Not worth a nature rune to alch.' : '') };
        }
        if (!p) return { dest:'Review first', why: reason + ' There\'s no GE price for it, so check its value before you sell or drop it.' };
        if (Math.max(ge, alch) >= S.reviewGp) return { dest:'Review first', why: reason + ' Worth about ' + gp(Math.max(ge, alch)) + ' gp, so make sure you don\'t need it.' };
        if (S.junkDrop && Math.max(ge, alch) < S.junkGp) return { dest:'Drop / destroy', why: reason + ' The whole stack is worth about ' + gp(ge) + ' gp.' };
        if (S.alchBetter && alch > ge) return { dest:'High alch', why: reason + ' Alching makes ' + gp(alch) + ' gp after runes, the GE ' + gp(ge) + ' gp.' };
        return { dest:'Sell on GE', why: reason + ' About ' + gp(ge) + ' gp after tax.' };
      }
      // Your own calls come first
      if (d.sec === 'Coins') r = { dest:'keep', why:'Coins stay in the main tab.' };
      else if (never[l]) r = { dest:'keep', why:'On your never sell or drop list.' };
      if (!r && UI.ov[i.id]) {
        var o = UI.ov[i.id];
        if (o.indexOf('tab:') === 0) { i.mtab = o.slice(4); r = { dest:'keep', why:'You moved this here.' }; }
        else r = { dest: o, why: o === 'keep' ? 'You chose to keep this.' : 'You chose this.' };
        i.manual = true;
      }
      // Beaten by something else you own
      if (!r && S.superseded) {
        var b = dose(n), up = b && BETTER[b[0]] && BETTER[b[0]].filter(function(x) { return own['p:' + x]; })[0];
        if (up) r = leave('You have ' + up.charAt(0).toUpperCase() + up.slice(1) + ', which does the same job better.');
        else if ((m = DIARY.exec(n)) && +m[2] < diary[m[1].toLowerCase()]) r = { dest:'Drop / destroy', why:'You have the tier ' + diary[m[1].toLowerCase()] + ' version. The diary\'s taskmaster gives lost rewards back.' };
        else if ((m = /^ghommal's hilt (\d)$/i.exec(n)) && +m[1] < hilt) r = { dest:'Drop / destroy', why:'You have Ghommal\'s hilt ' + hilt + '.' };
        else if (defender && (m = /^(\w+) defender$/i.exec(n)) && METAL.indexOf(m[1].toLowerCase()) >= 0) r = { dest:'Drop / destroy', why:'You have the ' + defender + '. The cyclopes in the Warriors\' Guild drop these again if you ever want one.' };
        else if ((m = /^(\w+) (pickaxe|axe|harpoon)$/i.exec(n)) && METAL.indexOf(m[1].toLowerCase()) >= 0 && tools[m[2].toLowerCase()]) {
          var needs = TOOL_NEEDS[m[2].toLowerCase()], lvl = +stats[needs[0]] || 0;
          if (!lvl || lvl >= needs[1]) r = leave('You have the ' + tools[m[2].toLowerCase()] + '.');
        } else if ((m = /^(\w+) talisman$/i.exec(n)) && own[m[1].toLowerCase() + ' tiara']) r = leave('Your ' + m[1].toLowerCase() + ' tiara does the same job without using a slot in your inventory.');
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
      // Storage outside the bank
      if (!r && d.st) {
        var k = d.st, built = k === 'treasure_chest' ? S.treasure_chest >= d.stv : S[k], always = k === 'leprechaun' || k === 'seed_vault' || k === 'bookcase' || k === 'menagerie';
        var used = !always && !S.storeUsed && (WORN.test(n) || /^(Gathering|Fishing|Hunter|Artisan tools|Runecraft & mining jewellery)$/.test(d.sec) || best[i.id] || (isGear(i) && !outclassed(i, pool)));
        if (used) i.alt = built ? STORE[k] : '';
        else if (!built) { potential[k] = (potential[k] || 0) + 1; i.alt = '!' + STORE[k]; }
        else if (k === 'leprechaun') r = { dest: STORE[k], why: i.q > d.stv ? 'The leprechaun holds ' + num(d.stv) + ' of these, so ' + num(i.q - d.stv) + ' would be left over.' : 'The leprechaun holds up to ' + num(d.stv) + ' and gives them back at any farming patch.' };
        else if (k === 'bookcase') r = { dest: STORE[k], why:'Your bookcase can hold a copy, so you can take it out and read it any time.' };
        else if (k === 'seed_vault') r = { dest: STORE[k], why:'The Farming Guild seed vault holds this.' };
        else r = { dest: STORE[k], why:'It fits in your ' + STORE[k].toLowerCase() + '.' + (i.q > 1 ? ' That holds one, so the other ' + num(i.q - 1) + ' would be left over.' : '') };
      }
      // Gear you've outgrown
      if (!r && isGear(i) && (isWep(d) ? S.outWeapons : S.outArmour) && (why = outclassed(i, pool))) {
        why = 'Outclassed: ' + why + '.';
        if (d.ge) r = leave(why);
        else if (d.rc) r = { dest:'Drop / destroy', why: why + ' You can get it back: ' + d.rc };
        else i.note = why + ' It isn\'t tradeable and there\'s no note on getting it back, so dropping it is your call.';
      }
      // Quest and misc items
      if (!r && S.dropReclaim && d.rc && group(d.sec) === 'misc' && l !== 'collection log' && l !== 'current duck') r = { dest:'Drop / destroy', why:'Fine to drop unless you\'re mid-quest with it. ' + d.rc };
      if (!r && S.quest && d.sec === 'Quest items') r = { dest:'Quest leftovers', why:'Quest item. Once you\'ve finished its quest you can usually get rid of it, but check its wiki page first.' };
      if (!r && S.sellMats && group(d.sec) === 'mats' && d.ge && !iron) r = leave('Skilling material you chose to sell.');
      if (!r && S.junk && d.ge && (JUNK[l] || (/^burnt /.test(l) && l !== 'burnt page'))) r = leave('Cheap to buy or pick up again.');

      r = r || { dest:'keep', why:'' };
      i.dest = r.dest; i.why = r.why;
      if (i.dest === 'keep') {
        // More copies than you need
        if (!i.manual && i.q > 1 && !USED_UP.test(n) && ((isGear(i) && d.cs !== 'thrown' && d.cs !== 'chinchompas') || /^(Gathering|Fishing|Artisan tools|Outfits & agility|Diary & quest rewards|Slayer & shared)$/.test(d.sec)) && !/spray|cooler|bag of salt|lit bug/i.test(n)) i.spare = i.q - 1;
        if (!i.why) i.why = i.note || (i.known ? (best[i.id] ? 'The best ' + d.sec.toLowerCase() + ' ' + ({ '2h':'weapon', weapon:'weapon', head:'helmet', neck:'amulet', hands:'gloves', feet:'boots' }[d.sl] || d.sl) + ' in your bank, by stats.' : 'Nothing to change. It goes with ' + d.sec.toLowerCase() + '.') : 'This item is newer than the item list here, so it stays in your bank.');
        if (i.spare) i.why += ' You have ' + num(i.q) + ' and only need one, so the other ' + num(i.spare) + ' could go.';
        if (i.alt.charAt(0) === '!') i.why += ' It could go in a ' + i.alt.slice(1).toLowerCase() + ' if you had one.';
        else if (i.alt) i.why += ' It could also go in your ' + i.alt.toLowerCase() + '.';
      }
      i.note = '';
    });
  }

  // ---------- Tabs ----------
  function spareTabs() { return Math.max(0, Math.min(S.spare, MAX_TABS - LAYOUTS[S.layout].length)); }
  function tabsFor() {
    var sp = [];
    for (var k = 1; k <= spareTabs(); k++) sp.push(['spare' + k, 'Spare tab ' + k, '+']);
    return [['all', 'View all', 'All']].concat(LAYOUTS[S.layout].map(function(x) { return [x[0], x[1], x[2]]; }), sp, [['out', 'Clear out', 'Clear<br>out']]);
  }
  function tabNames() { var T = { main:'Main tab', spares:'More than you need' }; tabsFor().forEach(function(t) { T[t[0]] = t[1]; }); return T; }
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
      var home = natural(i.d.sec), moved = i.mtab && realTab(i.mtab) && i.mtab !== home;
      i.vt = moved ? i.mtab : home;
      i.vs = moved ? 'Moved here' : i.d.sec;
    });
  }
  function sorted(list) {
    var ti = { main:-1 }; tabsFor().forEach(function(t, k) { ti[t[0]] = k; });
    var so = function(s) { var k = BANK_SECTIONS.indexOf(s); return k >= 0 ? k : s === 'Moved here' ? 900 : 500 + DEST.indexOf(s); };
    var slot = function(i) { var k = SLOT_ORDER.indexOf(i.d.sl); return k < 0 ? 99 : k; };
    return list.slice().sort(function(a, b) {
      var c = ti[a.vt] - ti[b.vt] || so(a.vs) - so(b.vs);
      if (c) return c;
      if (S.layout === 'rows' && isGear(a) && isGear(b) && a.vt !== 'out') c = (a.rank || 0) - (b.rank || 0) || slot(a) - slot(b);
      else if (S.sort === 'value' || a.vt === 'out') c = unit(b.id) * b.q - unit(a.id) * a.q;
      else if (S.sort === 'qty') c = b.q - a.q;
      else if (S.sort === 'slot') c = slot(a) - slot(b);
      return c || a.d.n.localeCompare(b.d.n, 'en', { numeric: true });
    });
  }

  // ---------- Drawing ----------
  function tile(i) { var n = i.d.n.replace(/^Grimy /, 'Gr. '); return '<span class="bk-tx">' + esc(n.length > 22 ? n.slice(0, 21) + '…' : n) + '</span>'; }
  function icon(i) {
    var f = i.id === 995 ? 'Coins 10000.png' : i.d.img;
    if (!f) return tile(i);
    return '<img class="bk-im" draggable="false" loading="lazy" alt="" src="' + WIKI + 'images/' + esc(encodeURIComponent(f.replace(/ /g, '_'))) + '" data-id="' + i.id + '">';
  }
  function qty(q) {
    if (q <= 1) return '';
    if (q < 1e5) return '<span class="bk-q">' + q + '</span>';
    if (q < 1e7) return '<span class="bk-q k">' + Math.floor(q / 1e3) + 'K</span>';
    return '<span class="bk-q m">' + Math.floor(q / 1e6) + 'M</span>';
  }
  function cell(i) {
    var c = 'bk-it' + (UI.done[i.id] ? ' done' : '') + (sel === i.id ? ' sel' : '') + (i.manual ? ' ov' : '');
    return '<button type="button" class="' + c + '" data-id="' + i.id + '" aria-label="' + esc(i.d.n + (i.q > 1 ? ', ' + num(i.q) : '') + (UI.done[i.id] ? ', done' : '')) + '">' + icon(i) + qty(i.q) + '</button>';
  }
  function shown() {
    var q = query.trim().toLowerCase(), list;
    if (q) list = BANK.filter(function(i) { return i.d.n.toLowerCase().indexOf(q) >= 0; });
    else if (UI.tab === 'all') list = BANK.filter(function(i) { return i.vt !== 'out'; });
    else if (UI.tab === 'spares') list = BANK.filter(function(i) { return i.spare; });
    else list = BANK.filter(function(i) { return i.vt === UI.tab; });
    return sorted(UI.hide ? list.filter(function(i) { return !UI.done[i.id]; }) : list);
  }
  function render() {
    document.body.classList.toggle('bk-empty', !BANK.length);
    if (!BANK.length) { sel = null; info(); return; }
    place();
    if (UI.tab !== 'all' && UI.tab !== 'out' && UI.tab !== 'spares' && !realTab(UI.tab)) UI.tab = 'all';
    var focus = document.activeElement && document.activeElement.closest && document.activeElement.closest('.bk-it');
    var focusId = focus && focus.dataset.id, q = query.trim(), T = tabNames(), list = shown(), count = {}, h = '', lt = null, ls = null, byTab = q || UI.tab === 'all' || UI.tab === 'spares';
    list.forEach(function(i) { var k = i.vt + '|' + i.vs; count[k] = (count[k] || 0) + 1; });
    list.forEach(function(i) {
      if (byTab && i.vt !== lt) { h += '<div class="bk-hd big">' + esc(T[i.vt]) + '</div>'; lt = i.vt; ls = null; }
      if (UI.secs && i.vs !== ls) { h += '<div class="bk-hd">' + esc(i.vs) + ' <i>' + count[i.vt + '|' + i.vs] + '</i></div>'; ls = i.vs; }
      h += cell(i);
    });
    $('bk-grid').innerHTML = h || '<div class="bk-none">' + (q ? 'No items match.' : UI.hide ? 'All done here.' : UI.tab.indexOf('spare') === 0 && UI.tab !== 'spares' ? 'Empty. Move items here for whatever you\'re working on right now.' : UI.tab === 'out' ? 'Nothing to clear out.' : 'Nothing here.') + '</div>';
    if (focusId) { var f = $('bk-grid').querySelector('[data-id="' + focusId + '"]'); if (f) f.focus({ preventScroll: true }); }
    var kept = BANK.filter(function(i) { return i.dest === 'keep'; }).length;
    $('bk-cnt').innerHTML = kept + '<b>' + BANK.length + '</b>';
    $('bk-cnt').title = kept + ' of ' + BANK.length + ' items stay in the bank';
    $('bk-ttl').textContent = q ? 'Search: ' + q : UI.tab === 'all' ? 'Your bank, sorted' : T[UI.tab] || '';
    $('bk-tabs').innerHTML = tabsFor().map(function(t) {
      var k = t[0], first = k !== 'all' && k !== 'out' && sorted(BANK.filter(function(i) { return i.vt === k; }))[0], on = UI.tab === k && !q;
      return '<button type="button" class="bk-tab' + (k === 'out' ? ' out' : '') + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-t="' + k + '" title="' + esc(t[1]) + '" aria-label="' + esc(t[1]) + '">' + (first ? icon(first) : '<span>' + t[2] + '</span>') + '</button>';
    }).join('');
    progress(); info(); exportList(); save();
    $('bk-saveerr').hidden = !saveFailed;
  }
  function worth(i) {
    if (i.dest === 'High alch') return Math.max(0, i.d.ha - (unit(NATURE) || 100)) * i.q;
    return i.dest === 'Sell on GE' ? afterTax(unit(i.id), i.d.n) * i.q : 0;
  }
  function progress() {
    var out = BANK.filter(function(i) { return i.dest !== 'keep'; }), done = BANK.filter(function(i) { return UI.done[i.id]; }).length, T = tabNames();
    var sum = function(k) { return BANK.reduce(function(a, i) { return a + (i.dest === k ? worth(i) : 0); }, 0); };
    var value = BANK.reduce(function(a, i) { return a + unit(i.id) * i.q; }, 0);
    $('bk-pbar').style.width = done / BANK.length * 100 + '%';
    $('bk-stats').innerHTML = [[out.length, 'slots to clear'], [gp(value), 'bank value'], [gp(sum('Sell on GE')), 'from selling'], [gp(sum('High alch')), 'from alching']]
      .map(function(x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('');
    var rows = {};
    BANK.forEach(function(i) { var k = i.dest === 'keep' ? 't:' + i.vt : i.dest, r = rows[k] = rows[k] || [0, 0, i.vt]; r[0]++; if (UI.done[i.id]) r[1]++; });
    var order = function(k) { var x = DEST.indexOf(k); return x >= 0 ? x : 100 + tabsFor().map(function(t) { return 't:' + t[0]; }).indexOf(k); };
    var h = Object.keys(rows).sort(function(a, b) { return order(a) - order(b); }).map(function(k) {
      return '<button type="button" class="bk-row" data-t="' + rows[k][2] + '" data-s="' + (k.indexOf('t:') === 0 ? '' : esc(k)) + '"><b>' + esc(k.indexOf('t:') === 0 ? T[rows[k][2]] : k) + '</b><span>' + rows[k][1] + ' / ' + rows[k][0] + '</span></button>';
    }).join('');
    var sp = BANK.filter(function(i) { return i.spare; }).length;
    if (sp) h += '<button type="button" class="bk-row" data-t="spares" data-s=""><b>More than you need</b><span>' + sp + '</span></button>';
    $('bk-rows').innerHTML = h;
    var pot = Object.keys(potential).sort(function(a, b) { return potential[b] - potential[a]; });
    $('bk-pot').innerHTML = pot.length ? 'Not ticked as built: ' + pot.map(function(k) { return '<b>' + STORE[k] + '</b> would free ' + potential[k]; }).join(', ') + '.' : '';
    $('bk-price').textContent = (LIVE ? 'Live GE prices, refreshed daily.' : 'GE prices from December 2026, because live prices aren\'t loading.') + (ironman() ? ' Ironman mode is on, so nothing is marked to sell.' : '');
    $('bk-sparenote').textContent = spareTabs() < S.spare ? 'Only ' + spareTabs() + ' fit with this layout (9 tabs at most).' : 'Empty tabs for whatever you\'re doing now.';
  }
  function choices(i) {
    var c = [['auto', 'Automatic'], ['keep', 'Keep in bank']];
    tabsFor().forEach(function(t) { if (t[0] !== 'all' && t[0] !== 'out') c.push(['tab:' + t[0], 'Move to ' + t[1]]); });
    if (i.d.ge) c.push(['Sell on GE', 'Sell on GE']);
    if (i.d.ha) c.push(['High alch', 'High alch']);
    c.push(['Drop / destroy', 'Drop / destroy']);
    if (i.d.st) c.push([STORE[i.d.st], 'Store: ' + STORE[i.d.st]]);
    return c;
  }
  function info() {
    var i = sel != null && ROW[sel], box = $('bk-info');
    box.classList.toggle('on', !!i);
    if (!i) { box.innerHTML = '<p class="ps-note" style="margin:0">Pick an item to see why it goes where it does, or to change it.</p>'; return; }
    var d = i.d, p = unit(i.id), T = tabNames(), cur = UI.ov[i.id] || 'auto';
    var worthTxt = i.d.sec === 'Coins' ? num(i.q) : num(i.q) + ' × ' + (d.ge ? (p ? gp(p) + ' gp = ' + gp(p * i.q) + ' gp' : 'no GE price') : 'not sold on the GE') + (d.ha ? ' · alch ' + gp(d.ha) : '') + (d.lim ? ' · buy limit ' + num(d.lim) : '');
    box.innerHTML = '<button type="button" class="bk-x" id="bk-close" aria-label="Close">✕</button><div class="bk-nm">' + esc(d.n) + '</div><div class="bk-dest">' + esc(i.dest === 'keep' ? 'Keep · ' + T[i.vt] + ' › ' + i.vs : i.dest) + '</div><p>' + esc(i.why) + '</p><div class="bk-val">' + esc(worthTxt) + '</div>' +
      '<div class="bk-acts"><button type="button" class="btn" id="bk-tick1">' + (UI.done[i.id] ? 'Untick' : 'Mark as done') + '</button><select id="bk-ov" aria-label="Change what happens to this item">' +
      choices(i).map(function(c) { return '<option value="' + esc(c[0]) + '"' + (c[0] === cur ? ' selected' : '') + '>' + esc(c[1]) + '</option>'; }).join('') + '</select>' +
      '<a href="' + WIKI + 'w/Special:Lookup?type=item&amp;id=' + i.id + '" target="_blank" rel="noopener">Wiki</a></div>';
  }
  function setOv(id, v) { if (v === 'auto') delete UI.ov[id]; else UI.ov[id] = v; decide(); render(); }
  function toggle(id) { if (UI.done[id]) delete UI.done[id]; else UI.done[id] = 1; render(); }

  // ---------- Import ----------
  function amount(s) {
    var m = /^([\d,.]+)\s*([kmb]?)$/i.exec(String(s).trim());
    if (!m) return NaN;
    return Math.floor(parseFloat(m[1].replace(/,/g, '')) * ({ k:1e3, m:1e6, b:1e9 }[m[2].toLowerCase()] || 1));
  }
  // Reads a Bank Memory copy (tabs), a CSV, or a plain typed list such as "Shark x 200"
  function parse(text) {
    var out = {}, names = {}, bad = [], skipped = 0;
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
      out[id] = (out[id] || 0) + q;
      if (!DB[id] && nm) names[id] = nm.slice(0, 60);
    });
    return { bank: Object.keys(out).map(function(id) { return [+id, out[id]]; }), names: names, bad: bad, skipped: skipped };
  }
  function say(t) { $('bk-msg').textContent = t; }
  function startWith(bank, names) {
    undoState = UI.bank ? JSON.stringify({ bank: UI.bank, names: UI.names, done: UI.done }) : null;
    UI.bank = bank; UI.names = names; UI.done = {}; UI.tab = 'out'; sel = null; query = ''; $('bk-q').value = '';
    loadBank(); decide(); render();
    $('bk-undo').hidden = !undoState;
    $('bk-import').open = false;
  }
  function doImport(text) {
    var r = parse(text || '');
    if (!r) { say('There\'s nothing to read yet. Paste your bank first.'); return; }
    if (!r.bank.length) { say('No items found in that. Use "Copy item data to clipboard" in the Bank Memory plugin, or type one item per line.'); return; }
    startWith(r.bank, r.names);
    say(r.bank.length + ' items sorted.' + (r.skipped ? ' ' + r.skipped + ' empty placeholders skipped.' : '') + (r.bad.length ? ' ' + r.bad.length + ' lines not recognised: ' + r.bad.slice(0, 3).join('; ') + (r.bad.length > 3 ? '…' : '') : ''));
    if (typeof psTrack === 'function') psTrack('bank_import');
    $('bk-main').scrollIntoView({ block: 'start' });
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
    var list = sorted(BANK.filter(function(i) { return i.vt === tab; })), pos = 0, ls = null, data = [];
    if (!list.length) return '';
    list.forEach(function(i) {
      if (UI.secs && ls !== null && i.vs !== ls) pos = Math.ceil(pos / 8) * 8;   // each section starts a new row
      ls = i.vs; data.push(pos++, i.id);
    });
    return ['banktags', 1, tabNames()[tab].replace(/[<>:\/,]/g, ''), list[0].id, 'layout'].concat(data).join(',');
  }
  function exportList() {
    var T = tabNames();
    $('bk-export').innerHTML = tabsFor().filter(function(t) { return t[0] !== 'all' && BANK.some(function(i) { return i.vt === t[0]; }); }).map(function(t) {
      return '<button type="button" class="btn btn-ghost" data-x="' + t[0] + '">' + esc(T[t[0]]) + '</button>';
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
  function paint() {
    Object.keys(DEF).forEach(function(k) { var e = $('bk-s-' + k); if (!e) return; if (e.type === 'checkbox') e.checked = S[k]; else e.value = String(S[k]); });
    $('bk-hide').setAttribute('aria-pressed', UI.hide); $('bk-secs').setAttribute('aria-pressed', UI.secs); $('bk-tick').setAttribute('aria-pressed', tick);
  }
  $('bk-settings').addEventListener('change', function(e) {
    var k = (e.target.id || '').replace('bk-s-', '');
    if (!(k in DEF)) return;
    if (e.target.type === 'checkbox') S[k] = e.target.checked;
    else if (typeof DEF[k] === 'number') S[k] = Math.max(0, Math.round(+e.target.value || 0));
    else S[k] = e.target.value;
    if (k === 'spare') S.spare = Math.min(4, S.spare);
    paint(); decide(); render();
  });
  $('bk-allpoh').onclick = function() {
    ['armour_case', 'cape_rack', 'magic_wardrobe', 'toy_box', 'fancy_dress', 'bookcase', 'menagerie'].forEach(function(k) { S[k] = true; }); S.treasure_chest = 3; paint(); decide(); render();
  };
  $('bk-reset').onclick = function() { S = Object.assign({}, DEF); paint(); decide(); render(); };

  // ---------- Events ----------
  function go(t, section) {
    UI.tab = t; query = ''; $('bk-q').value = ''; render(); $('bk-well').scrollTop = 0;
    if (section) Array.prototype.some.call($('bk-grid').querySelectorAll('.bk-hd'), function(h) {
      if (h.firstChild.textContent.trim() !== section) return false;
      $('bk-well').scrollTop = h.offsetTop - $('bk-well').offsetTop; return true;
    });
  }
  $('bk-tabs').onclick = function(e) { var b = e.target.closest('.bk-tab'); if (b) go(b.dataset.t); };
  $('bk-rows').onclick = function(e) { var b = e.target.closest('.bk-row'); if (b) { go(b.dataset.t, b.dataset.s); if (innerWidth <= 900) $('bk-main').scrollIntoView({ block:'start' }); } };
  $('bk-apply').onclick = function() { doImport($('bk-paste').value); };
  $('bk-file').onchange = function(e) { var f = e.target.files[0]; e.target.value = ''; if (f) f.text().then(doImport, function() { say('That file couldn\'t be read.'); }); };
  $('bk-sample').onclick = sample;
  $('bk-undo').onclick = function() {
    if (!undoState) return;
    var u = JSON.parse(undoState); UI.bank = u.bank; UI.names = u.names; UI.done = u.done; undoState = null; sel = null; this.hidden = true;
    loadBank(); decide(); render(); say('Back to your previous bank.');
  };
  $('bk-info').addEventListener('click', function(e) { if (e.target.id === 'bk-close') { sel = null; render(); } else if (e.target.id === 'bk-tick1') toggle(sel); });
  $('bk-info').addEventListener('change', function(e) { if (e.target.id === 'bk-ov') setOv(sel, e.target.value); });
  $('bk-export').onclick = function(e) {
    var b = e.target.closest('[data-x]'); if (!b) return;
    copy(tagString(b.dataset.x), function(ok) { $('bk-xmsg').textContent = ok ? tabNames()[b.dataset.x] + ' copied. Now import it in RuneLite.' : 'Your browser blocked the copy. Try again.'; });
    if (typeof psTrack === 'function') psTrack('bank_export_tag');
  };
  $('bk-q').oninput = function(e) { query = e.target.value; render(); };
  $('bk-hide').onclick = function() { UI.hide = !UI.hide; paint(); render(); };
  $('bk-secs').onclick = function() { UI.secs = !UI.secs; paint(); render(); };
  $('bk-tick').onclick = function() { tick = !tick; sel = null; paint(); render(); };
  var armed = 0;
  $('bk-untick').onclick = function() {
    var b = this;
    if (!armed) { b.textContent = 'Tap again to clear'; armed = setTimeout(function() { armed = 0; b.textContent = 'Clear ticks'; }, 3000); return; }
    clearTimeout(armed); armed = 0; b.textContent = 'Clear ticks'; UI.done = {}; render();
  };
  $('bk-grid').addEventListener('click', function(e) {
    var it = e.target.closest('.bk-it'); if (!it || dragged) return;
    var id = +it.dataset.id;
    if (tick) { toggle(id); return; }
    sel = sel === id ? null : id; render();
  });
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && sel != null) { sel = null; render(); } });

  // Drag onto a tab: mouse straight away, touch after a short hold so scrolling still works
  var drag = null, dragged = false;
  function target(x, y) {
    var el = document.elementFromPoint(x, y), t = el && el.closest('.bk-tab');
    return t && t.dataset.t !== 'all' ? { el: t, tab: t.dataset.t } : null;
  }
  function begin(x, y) {
    drag.on = true; tip.style.display = 'none';
    drag.g = document.createElement('div'); drag.g.className = 'bk-ghost'; drag.g.innerHTML = icon(ROW[drag.id]); document.body.appendChild(drag.g);
    move(x, y);
  }
  function move(x, y) {
    drag.g.style.left = x + 'px'; drag.g.style.top = y + 'px';
    document.querySelectorAll('.bk-tab.drop').forEach(function(e) { e.classList.remove('drop'); });
    drag.t = target(x, y); if (drag.t) drag.t.el.classList.add('drop');
  }
  function end(cancel) {
    if (!drag) return;
    clearTimeout(drag.timer);
    var d = drag; drag = null;
    if (!d.on) return;
    d.g.remove(); dragged = true; setTimeout(function() { dragged = false; }, 50);
    document.querySelectorAll('.bk-tab.drop').forEach(function(e) { e.classList.remove('drop'); });
    if (!cancel && d.t) setOv(d.id, d.t.tab === 'out' ? 'auto' : 'tab:' + d.t.tab);
  }
  $('bk-grid').addEventListener('pointerdown', function(e) {
    var it = e.target.closest('.bk-it'); if (!it || e.button > 0 || tick) return;
    drag = { id: +it.dataset.id, x: e.clientX, y: e.clientY, on: false, touch: e.pointerType !== 'mouse' };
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
    tip.innerHTML = '<b>' + esc(i.d.n) + '</b><i>' + esc(i.dest === 'keep' ? 'Keep · ' + i.vs : i.dest) + '</i>' + esc(i.why);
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

  function boot() { loadBank(); paint(); decide(); render(); if (BANK.length) $('bk-import').open = false; }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__bank = { parse: parse, tagString: tagString, afterTax: afterTax, idByName: idByName, sample: sample, import: doImport, state: function() { return { S: S, UI: UI, BANK: BANK, potential: potential }; }, redo: function() { decide(); render(); }, SAMPLE: SAMPLE };
})();
