// ============================================================
// skill_cooking.js — ProgressScape
// Cooking guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// Levels, XP and hourly rates: OSRS Wiki (Cooking training, Ironman Guide/Cooking), checked December 2026.
// XP values cross-checked with RuneLite's skill calculator (BSD 2-Clause). Burn curves were solved from the success
// charts on the wiki's food pages and match every charted value. Item ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Cooking',
  curved: 1,       // success rises with level, so rates are worked out level by level
  example: 385,    // item the calculator opens on: shark
  intro: function(r) {
    var a = r.of('fast'), f = r.of('fish');
    return 'Cooking is one of the quickest skills to 99. Quests get you to about level ' + r.quest + '. From there the fastest route is mostly ' + a.main.join(', then ') + ': about ' + a.hours + ' in all, and it ' + a.word + ' ' + a.cost + ' gp at today\'s prices. Sticking to fish takes ' + f.hours + ' and ' + f.word + ' ' + f.cost + '. You burn less as you level, and the numbers here allow for it.';
  },
  facts: [['Type', 'Artisan'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Never burns', 'Cooking cape, or the Bake Pie spell']],
  tints: { 'Karambwan': '#a56fc0', 'Fish': '#4f9db5', 'Sailing fish': '#4a6fc4', 'Pies': '#c98a45', 'Wine': '#b5485f', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"315":["Shrimps",18,3,6000],"317":["Raw shrimps",34,3,15000],"325":["Sardine",16,6,6000],"327":["Raw sardine",22,6,15000],"329":["Salmon",25,18,6000],"331":["Raw salmon",30,18,15000],"333":["Trout",18,6,6000],"335":["Raw trout",50,6,15000],"345":["Raw herring",180,6,15000],"347":["Herring",14,6,6000],"349":["Raw pike",86,12,15000],"351":["Pike",36,12,6000],"353":["Raw mackerel",15,9,15000],"355":["Mackerel",36,9,6000],"359":["Raw tuna",34,24,15000],"361":["Tuna",31,24,6000],"371":["Raw swordfish",183,48,15000],"373":["Swordfish",192,48,6000],"377":["Raw lobster",110,42,15000],"379":["Lobster",80,42,6000],"383":["Raw shark",507,102,15000],"385":["Shark",751,102,10000],"389":["Raw manta ray",878,120,15000],"391":["Manta ray",1256,120,10000],"775":["Cooking gauntlets",0,0,0],"1937":["Jug of water",22,1,13000],"1949":["Chef's hat",490,1,150],"1987":["Grapes",56,1,20000],"1993":["Jug of wine",4,1,6000],"2317":["Uncooked apple pie",465,9,13000],"2319":["Uncooked meat pie",370,4,13000],"2321":["Uncooked berry pie",462,3,13000],"2323":["Apple pie",108,18,10000],"2325":["Redberry pie",168,7,15],"2327":["Meat pie",32,9,10000],"3142":["Raw karambwan",214,120,13000],"3144":["Cooked karambwan",304,150,10000],"6570":["Fire cape",0,0,0],"7186":["Raw fish pie",786,30,13000],"7188":["Fish pie",157,60,10000],"7196":["Raw admiral pie",1648,93,13000],"7198":["Admiral pie",134,186,10000],"7206":["Raw wild pie",4680,54,13000],"7208":["Wild pie",673,109,10000],"7216":["Raw summer pie",1856,42,13000],"7218":["Summer pie",1284,84,10000],"7944":["Raw monkfish",84,138,13000],"7946":["Monkfish",120,138,13000],"9075":["Astral rune",114,30,25000],"9801":["Cooking cape",0,59400,0],"11787":["Steam battlestaff",25311,10200,8],"11934":["Raw dark crab",680,195,15000],"11936":["Dark crab",1018,192,10000],"13439":["Raw anglerfish",1066,270,15000],"13441":["Anglerfish",1316,270,10000],"19656":["Uncooked botanical pie",1100,9,13000],"19662":["Botanical pie",727,18,10000],"21684":["Uncooked mushroom pie",12000,9,13000],"21690":["Mushroom pie",13720,18,10000],"22114":["Mythical cape",0,6000,0],"22789":["Uncooked dragonfruit pie",1778,24,10000],"22795":["Dragonfruit pie",368,42,10000],"32317":["Raw haddock",151,102,15000],"32320":["Haddock",374,102,0],"32325":["Raw yellowfin",512,102,15000],"32328":["Yellowfin",443,102,0],"32333":["Raw halibut",1865,102,15000],"32336":["Halibut",2214,102,10000],"32349":["Raw marlin",3916,102,15000],"32352":["Marlin",4292,102,10000]},
  // [cooked id, raw id, level, xp, fire curve, range curve (0 = same as fire), cooking gauntlets curve (0 = no effect), group]
  // A curve is the game's success number at level 1 and level 99, out of 256. See chance() below.
  fish: [
    [315,317,1,30,[128,512],0,0,"Fish"],
    [325,327,1,40,[118,492],0,0,"Fish"],
    [347,345,5,50,[108,472],0,0,"Fish"],
    [355,353,10,60,[98,452],0,0,"Fish"],
    [333,335,15,70,[88,432],0,0,"Fish"],
    [351,349,20,80,[78,412],0,0,"Fish"],
    [329,331,25,90,[68,392],0,0,"Fish"],
    [361,359,30,100,[58,372],0,0,"Fish"],
    [3144,3142,30,190,[70,255],0,0,"Karambwan"],
    [379,377,40,120,[38,332],0,[55,368],"Fish"],
    [373,371,45,140,[18,292],[30,310],[30,310],"Fish"],
    [7946,7944,62,150,[8,276],[12,280],[24,290],"Fish"],
    [32320,32317,73,180,[-330,237],[-320,247],0,"Sailing fish"],
    [32328,32325,79,200,[-505,232],[-495,242],0,"Sailing fish"],
    [385,383,80,210,[1,202],[1,232],[15,270],"Fish"],
    [32336,32333,83,212.5,[-694,227],[-684,237],0,"Sailing fish"],
    [13441,13439,84,230,[1,200],[-3,220],[11,260],"Fish"],
    [11936,11934,90,215,[10,222],0,0,"Fish"],
    [391,389,91,216.3,[1,202],[-3,222],0,"Fish"],
    [32352,32349,91,225,[-1626,217],[-1616,227],0,"Sailing fish"]
  ],
  // Baked with the Bake Pie spell: [pie id, raw pie id, level, xp]
  pies: [
    [2325,2321,10,78],
    [2327,2319,20,110],
    [2323,2317,30,130],
    [7188,7186,47,164],
    [19662,19656,52,180],
    [21690,21684,60,200],
    [7198,7196,70,210],
    [22795,22789,73,220],
    [7208,7206,85,240],
    [7218,7216,95,260]
  ],
  // [progression entry id, xp, Cooking level needed]. Other requirements are read from data.js.
  quests: [[2, 300, 1], [42, 500, 1], [11, 1525, 1], [194, 8000, 1], [71, 1000, 1], [77, 1000, 1], [153, 7000, 1], [233, 4000, 1], [110, 5000, 22], [121, 1470, 30], [155, 5000, 30], [154, 1000, 31], [492, 2000, 35], [256, 5000, 36], [195, 2500, 40], [196, 1500, 41], [197, 2825, 53], [258, 10000, 70]],
  earlyQuests: 50,   // quests below this level are counted by default
  gap: 'Nothing listed that you can cook yet.',
  minStep: .25,      // hours: shorter stretches stay on the previous food
  routeNote: 'Amounts allow for burning, so they are averages. If a new food would only last a few minutes, the route stays on the last one.',
  // Ways to train. money: skip things that are rarely traded. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 1993, s: function(m) { return m.pie ? null : m.x; }, iron: 1 },
    { id: 'fish', n: 'Fish only', pic: 385, s: function(m) { return m.fish ? m.x : null; }, iron: 1 },
    { id: 'pie', n: 'Bake Pie, with Magic', pic: 7218, s: function(m) { return m.pie ? 1e9 + m.x : m.fish ? m.x : null; } },
    { id: 'gp', n: 'Most profit', money: 1, pic: 391, s: function(m) { return m.real; } }
  ],
  combos: [
    ['Fishing', 'Cook what you catch', 'Cooking your own catch is the main source of Cooking XP for ironmen. Tempoross and barbarian fishing both give a little Cooking XP as you go.', []],
    ['Magic', 'Bake Pie', 'Gives 60 Magic XP a pie as well as the Cooking XP, and never burns. That is about 113,000 Magic XP an hour. Needs 65 Magic and', [270]],
    ['Farming', 'Sweetcorn', 'Grow it in allotments on your herb runs, then cook it from 28.', []],
    ['Sailing', 'Trawled fish', 'Haddock, yellowfin, halibut and marlin all come from the sea. They burn a lot when you first unlock them, so check the burn table.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [775, 'Burn less lobster, swordfish, monkfish, shark and anglerfish. No effect on karambwans', 'Family Crest', 217],
    [9801, 'Nothing burns while you wear it', '99 Cooking', 0],
    [6570, 'Lets you into inner Mor Ul Rek, which has a bank right beside a fire', 'TzHaar Fight Cave', 0],
    [22114, 'Teleports next to a bank and range in the Myths\' Guild', 'Dragon Slayer II', 352],
    [11787, 'Supplies the fire and water runes for Bake Pie', 'Grand Exchange', 0],
    [1949, 'Needed to enter the Cooks\' Guild at 32 Cooking', 'Grand Exchange', 0]
  ],
  ironman: [
    'Do Gertrude\'s Cat, Cook\'s Assistant and the dwarf and goblin parts of Recipe for Disaster first. They take you to 18.',
    'Buy raw sardines in Port Sarim for the first few levels if you haven\'t fished any.',
    'Sweetcorn from your allotments covers 28 to 65.',
    'From 65, pineapple pizzas in the Mess need no supplies and give 150,000 to 200,000 XP an hour, but they are very click-heavy.',
    'From 68, make wine. Grapes come from the Hosidius Vinery, the Culinaromancer\'s Chest, Zulrah and Vorkath.'
  ],
  imNote: 'Hours are for cooking only, not catching the fish.',
  settings: [
    ['where', 'Cooking at', 'hos5', { opts: [['fire', "Fire by a bank (Rogues' Den)"], ['range', "Range by a bank (Myths' Guild)"], ['hos5', 'Hosidius, easy diary'], ['hos10', 'Hosidius, elite diary']] }],
    ['gaunt', 'Cooking gauntlets', true], ['tick', '1-tick karambwans', false]
  ],
  sources: [['Cooking training', 'Pay-to-play_Cooking_training'], ['Cooking', 'Cooking'], ['Ironman Cooking', 'Ironman_Guide/Cooking'], ['burn levels', 'Cooking/Burn_level'], ['Shark', 'Shark'], ['Cooked karambwan', 'Cooked_karambwan'], ['Anglerfish', 'Anglerfish']],
  groupLabel: 'Food', kindLabel: 'Level',
  methodNote: 'The most profit route allows for buy limits, by spreading each method\'s profit over the hours you can keep it going. XP and gp are for your level now, or the level a food unlocks if that is higher.',
  places: ['Cooking', 'Bake Pie', 'Wine'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  look: function() {
    if (this._look) return this._look;
    var g = this, L = this._look = {};
    function put(id, grp, l) { L[g.items[id][0]] = [grp, l < 40 ? g.kinds[0] : l < 70 ? g.kinds[1] : g.kinds[2]]; }
    g.fish.forEach(function(f) { put(f[0], f[7], f[2]); put(f[1], f[7], f[2]); });
    g.pies.forEach(function(p) { put(p[0], 'Pies', p[2]); put(p[1], 'Pies', p[2]); });
    [1993, 1987, 1937].forEach(function(i) { put(i, 'Wine', 35); });
    return L;
  },
  group: function(n) { return (this.look()[n] || ['Other'])[0]; },
  kind: function(n) { return (this.look()[n] || [0, ''])[1]; },
  shape: function(n) { var k = this.group(n); return k === 'Pies' ? 'Pie' : k === 'Wine' ? 'Potion' : k === 'Other' ? 'Ore' : 'Fish'; },

  // Chance to cook without burning. Curves run in a straight line from level 1 to 99; Hosidius adds a flat 12 or 25 out of 256.
  chance: function(f, lv, where, gaunt) {
    var c = gaunt && f[6] ? f[6] : where !== 'fire' && f[5] ? f[5] : f[4];
    var n = 1 + Math.floor(c[0] * (99 - lv) / 98 + c[1] * (lv - 1) / 98 + .5) + (where === 'hos5' ? 12 : where === 'hos10' ? 25 : 0);
    return Math.max(0, Math.min(256, n)) / 256;
  },
  stops: function(f, where, gaunt) { for (var l = f[2]; l < 100; l++) if (this.chance(f, l, where, gaunt) >= 1) return l; return 0; },

  recipes: function(o) {
    var g = this, out = [];
    g.fish.forEach(function(f) {
      var lv = Math.max(o.level, f[2]), p = g.chance(f, lv, o.where, o.gaunt), st = g.stops(f, o.where, o.gaunt);
      out.push({ id: f[0], l: f[2], xa: f[3] * p, each: f[3], made: p, mats: [[f[1], 1]], note: 'At level ' + lv + ' you burn ' + (100 - p * 100).toFixed(p > .995 ? 0 : 1) + '% with this setup. ' + (st ? 'Burning stops at ' + st + '.' : 'It still burns at 99 without the cape.') });
    });
    g.pies.forEach(function(p) { out.push({ id: p[0], l: p[2], xa: p[3], made: 1, mats: [[p[1], 1], [9075, 1]], note: 'With the Bake Pie spell and a steam battlestaff. Also gives 60 Magic XP each.' }); });
    out.push({ id: 1993, l: 68, xa: 200, made: 1, mats: [[1987, 1], [1937, 1]], note: 'You can make wine from 35, but only from 68 does it never go bad. Bad wine gives no XP.' });
    return out;
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, out = [], im = o.ironman, hos = /^hos/.test(o.where);
    function add(m) { m.group = g.group(g.items[m.main][0]); m.own = im; out.push(m); }
    g.fish.forEach(function(f) {
      var kar = f[0] === 3144, fast = kar && o.tick, where = fast ? 'fire' : o.where, p = g.chance(f, Math.max(o.level, f[2]), where, o.gaunt), rate = fast ? 5000 : hos ? 1365 : 1435;
      var nm = g.items[f[0]][0], st = g.stops(f, where, o.gaunt);
      add({ n: kar ? 'Cooked karambwans' : nm + (/(sh|lmon|una|ngs?|mps|rel|out|ike|but|lin|fin|ock|dine|ing)$/.test(nm) ? '' : 's'), main: f[0], p: 'Cooking', sub: (100 - p * 100).toFixed(p > .995 ? 0 : 1) + '% burnt', l: f[2], x: rate * p * f[3], xa: p * f[3], e: fast ? 3 : 1, fish: 1, mats: [[f[1], 1]], out: [[f[0], p]], need: kar ? 155 : 0,
        tip: (fast ? '1-ticked at the Rogues\' Den fire, 5,000 an hour. ' : '') + (st ? 'Stops burning at ' + st + ' with this setup.' : 'Still burns at 99 with this setup.') });
    });
    if (!im) g.pies.forEach(function(p) { var nm = g.items[p[0]][0]; add({ n: nm + 's', main: p[0], p: 'Bake Pie', l: p[2], x: 1885 * p[3], xa: p[3], e: 1, pie: 1, mats: [[p[1], 1], [9075, 1]], out: [[p[0], 1]], tip: 'Also about 113,000 Magic XP an hour.' }); });
    add({ n: 'Jugs of wine', main: 1993, p: 'Wine', l: 68, x: 2437 * 200, xa: 200, e: 2, wine: 1, mats: [[1987, 1], [1937, 1]], out: [[1993, 1]], tip: 'The XP arrives about 12 seconds after you stop making them.' });
    return out;
  },

  // Burn table, with the reader's gauntlets setting
  extra: {
    id: 'burn', title: 'Burn chance', noun: 'fish', intro: 'The level each fish stops burning, by where you cook it. "Never" means it can still burn at 99. The gauntlets tick box and cooking spot under Route to 99 change these numbers.',
    head: [['Fish'], ['You burn', 'r'], ['Fire', 'r'], ['Range', 'r'], ['Hosidius (easy)', 'r'], ['Hosidius (elite)', 'r']],
    rows: function(o) {
      var g = this;
      return g.fish.map(function(f) {
        var p = g.chance(f, Math.max(o.level, f[2]), o.where, o.gaunt);
        return { id: f[0], l: f[2], no: f[2] > o.level, c: [p >= 1 ? '<span class="pos">None</span>' : (100 - p * 100).toFixed(1) + '%'].concat(['fire', 'range', 'hos5', 'hos10'].map(function(w) { return g.stops(f, w, o.gaunt) || 'Never'; })) };
      });
    }
  }
};
