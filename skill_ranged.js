// ============================================================
// skill_ranged.js — ProgressScape
// Ranged guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// Crab and free-to-play rates are worked out here from the game's damage formulas (OSRS Wiki: Maximum ranged hit). Weapon and monster stats: the
// wiki's own numbers. Chinchompa, venator bow, Pest Control and cannon rates: OSRS Wiki (Ranged training), checked December 2026.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Ranged',
  curved: 1,       // damage and spells grow with your level, so rates are worked out level by level
  noProfit: 1,
  example: 900605,   // monster the calculator opens on: ammonite crab
  intro: function(r) {
    var f = r.of('fast'), v = r.of('val'), c = r.of('crab'), p = r.of('pest');
    return 'Quests get you to level ' + r.quest + '. Chinchompas are far faster than anything else: the fastest route takes about ' + f.hours + (r.o.ironman ? '. The' : ' and ' + (f.word === 'loses' ? 'costs ' : 'makes ') + f.cost + ' gp. The best value route takes ' + v.hours + ' and ' + (v.word === 'loses' ? 'costs ' : 'makes ') + v.cost + '. The') + ' Gemstone Crab takes ' + c.hours + ' with almost no clicking, and Pest Control from 70 takes ' + p.hours + ' and costs nothing once you are there.';
  },
  facts: [['Type', 'Combat'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Key levels', '45 grey, 55 red and 65 black chinchompas, 50 amethyst darts, 75 blowpipe, 80 venator bow'], ['Hitpoints', 'You get a third of your Ranged XP as Hitpoints XP']],
  // Pictures of the thing itself, where the item it gives would be misleading. = means the wiki's picture is already small
  shots: { "Cow": "Cow (1)", "Cows": "Cow (1)", "Giant frog": "Giant frog", "Giant frogs": "Giant frog", "Flesh Crawler": "Flesh Crawler", "Flesh crawlers": "Flesh Crawler", "Dwarf multicannon on ogres": "Dwarf multicannon" },
  tints: { 'Crabs': '#c98a45', 'Chinchompas': '#c0563f', 'Monsters': '#8a62b8', 'Minigames': '#4a7fb0', 'Free to play': '#4f9d6b', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"2":["Steel cannonball",241,0,11000],"806":["Bronze dart",26,0,7000],"807":["Iron dart",9,0,7000],"808":["Steel dart",3,0,7000],"809":["Mithril dart",7,0,7000],"810":["Adamant dart",31,0,11000],"811":["Rune dart",229,0,11000],"841":["Shortbow",69,0,18000],"843":["Oak shortbow",37,0,18000],"849":["Willow shortbow",101,0,18000],"853":["Maple shortbow",156,0,18000],"857":["Yew shortbow",314,0,18000],"861":["Magic shortbow",763,0,18000],"884":["Iron arrow",4,0,7000,"Iron arrow 1"],"886":["Steel arrow",7,0,7000,"Steel arrow 1"],"888":["Mithril arrow",5,0,7000,"Mithril arrow 1"],"890":["Adamant arrow",20,0,11000,"Adamant arrow 1"],"892":["Rune arrow",40,0,11000,"Rune arrow 1"],"2444":["Ranging potion(4)",2023,0,2000],"9144":["Runite bolts",60,0,11000,"Runite bolts 1"],"9183":["Adamant crossbow",606,0,70],"9185":["Rune crossbow",9261,0,70],"9242":["Ruby bolts (e)",187,0,11000,"Ruby bolts (e) 1"],"10033":["Chinchompa",1011,0,7000],"10034":["Red chinchompa",1520,0,7000],"10499":["Ava's accumulator",0,0,0],"11230":["Dragon dart",907,0,11000],"11959":["Black chinchompa",3882,0,11000],"12924":["Toxic blowpipe (empty)",6875189,0,8],"12934":["Zulrah's scales",122,0,30000,"Zulrah's scales 1"],"19547":["Necklace of anguish",16954453,0,8],"21000":["Twisted buckler",8033784,0,8],"21326":["Amethyst arrow",126,0,11000,"Amethyst arrow 1"],"21914":["Ava's assembler (broken)",0,0,0],"23733":["Divine ranging potion(4)",6071,0,2000],"25849":["Amethyst dart",178,0,11000],"27612":["Venator bow (uncharged)",70805703,0,8],"28869":["Hunters' sunlight crossbow",4427,0,70],"28872":["Sunlight antler bolts",113,0,11000,"Sunlight antler bolts 1"],"900601":["Cow",0,0,0,"Cowhide"],"900602":["Giant frog",0,0,0,"Big bones"],"900603":["Flesh Crawler",0,0,0,"Iron ore"],"900604":["Sand Crab",0,0,0,"Sand Crab"],"900605":["Ammonite Crab",0,0,0,"Ammonite Crab"],"900606":["Gemstone Crab",0,0,0,"Gemstone Crab"],"900610":["Pest Control",0,0,0,"Void ranger helm"],"900611":["Dwarf multicannon",0,0,0,"Cannon barrels"]},
  // [weapon, ammo (0 = it throws itself), level, ticks a shot on rapid, ranged strength with that ammo, ranged attack, 1 = one-handed, special]
  weapons: [
    [806,0,1,2,1,0,1],
    [807,0,1,2,2,0,1],
    [808,0,5,2,3,0,1],
    [809,0,20,2,9,0,1],
    [810,0,30,2,17,0,1],
    [811,0,40,2,26,0,1],
    [25849,0,50,2,28,0,1],
    [11230,0,60,2,35,0,1],
    [841,884,1,3,10,8,0],
    [843,886,5,3,16,14,0],
    [849,888,20,3,22,20,0],
    [853,890,30,3,31,29,0],
    [857,892,40,3,49,47,0],
    [861,21326,50,3,55,69,0],
    [9183,9242,46,5,103,78,1,"ruby"],
    [9185,9144,61,5,115,90,1],
    [9185,9242,61,5,103,90,1,"ruby"],
    [28869,28872,66,3,55,79,1],
    [12924,810,75,2,37,30,0,"pipe"],
    [12924,25849,75,2,48,30,0,"pipe"],
    [12924,11230,75,2,55,30,0,"pipe"]
  ],
  // [id, level, hitpoints (0 = never dies), Defence, ranged defence, share of the time you're hitting, 1 = free to play]
  monsters: [
    [900601,1,8,1,-21,0.6,1],
    [900602,20,23,6,0,0.65,1],
    [900603,40,25,10,15,0.8,1],
    [900604,1,60,1,0,0.88,0],
    [900605,1,100,1,0,0.92,0],
    [900606,1,0,1,0,0.95,0]
  ],
  // What armour and jewellery add: [level, ranged strength, ranged attack, extra strength from a one-handed weapon's off-hand]
  kit: {
    f2p: [[1, 0, 8, 0], [40, 0, 30, 0]],
    low: [[1, 0, 8, 0], [40, 0, 45, 0], [70, 0, 67, 0]],
    mid: [[1, 0, 8, 0], [40, 0, 57, 0], [75, 7, 90, 0]],                    // necklace of anguish and Ava's assembler
    top: [[1, 0, 8, 0], [40, 0, 57, 0], [75, 7, 90, 10], [80, 20, 155, 10]]   // Masori, Dizana's quiver, venator ring and a twisted buckler
  },
  // XP an hour by level, from the wiki. Chinchompas: 1,970 thrown an hour at perfect play
  rates: {
    grey: [[45, 290000], [55, 360000], [65, 470000], [75, 570000], [85, 640000], [95, 710000], [99, 740000]],
    red: [[55, 430000], [65, 540000], [75, 670000], [85, 740000], [95, 810000], [99, 840000]],
    black: [[65, 690000], [75, 830000], [85, 930000], [95, 1000000], [99, 1030000]],
    pest: [[70, 91300], [73, 91300], [74, 97700], [77, 97700], [78, 104000], [81, 104000], [82, 110500], [84, 110500], [85, 116900], [88, 116900], [89, 123300], [91, 123300], [92, 129700], [94, 129700], [95, 136100], [97, 136100], [98, 142500]],
    ven: [[80, 140000], [99, 230000]]
  },
  // [progression entry id, xp, Ranged level needed, 1 = needs high levels in other skills]
  quests: [[51,2000,1],[116,4662.5,1],[115,10000,1],[121,735,30],[125,2000,30],[196,1500,30],[158,10500,40],[197,2075,1,1]],
  earlyQuests: 50,
  minStep: .3,   // hours: shorter stretches stay on the previous method
  routeNote: 'Shadow of the Storm lets you pick the skill for its 10,000 XP. This counts it on Ranged. Prayer potions aren\'t in the chinchompa costs, because the monkeys drop them.',
  // Gold for each XP, with your time priced in. Without prices (Ironman), simply the XP rate
  value: function(m, S) { return m.g == null ? m.x : (m.g - S.hour) / m.x; },
  // Ways to train. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 11959, iron: 1, s: function(m) { return m.x; } },
    { id: 'val', n: 'Best value', pic: 10034, s: function(m, S) { return SKILL_GUIDE.value(m, S); } },
    { id: 'crab', n: 'Gemstone Crab', pic: 900606, iron: 1, s: function(m) { return m.main === 900606 ? 1 : null; } },
    { id: 'pest', n: 'Pest Control from 70', pic: 900610, iron: 1, s: function(m) { return m.main === 900610 ? 1e9 : m.main === 900606 ? 1 : null; } },
    { id: 'f2p', n: 'Free to play', pic: 853, iron: 1, only: [], s: function(m) { return m.f2p ? m.x : null; } }
  ],
  combos: [
    ['Defence', 'Chinchompas on long fuse', 'Long fuse splits the XP between Ranged and Defence.', []],
    ['Hunter', 'Catching your own', 'Red chinchompas open at 63 Hunter and black ones at 73. Ironmen need them.', []],
    ['Slayer', 'Cannon or blowpipe tasks', 'Using a cannon on Slayer tasks gives 2 to 4 million Ranged XP on the way to 99 Slayer.', [15]],
    ['Prayer', 'Rigour', 'Adds 20% accuracy and 23% damage. The chinchompa rates count it.', []],
    ['Fletching', 'Making your own ammo', 'Darts, arrows and bolts all come from Fletching.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [10499, "Picks up 72% of your ammo. The attractor at 30 picks up 60%, and the assembler at 70 picks up 80%", 'Animal Magnetism', 119, "Ava's accumulator"],
    [2444, 'Adds 4 plus 10% to Ranged. Counted in the rates below', 'Grand Exchange', 0, 'Ranging potion'],
    [19547, '+5 ranged strength, from 75 Hitpoints', 'Grand Exchange', 0],
    [21914, 'The best back slot for most players, +2 ranged strength', "Vorkath's head", 355, "Ava's assembler"],
    [21000, '+10 ranged strength off-hand for darts and crossbows', 'Grand Exchange', 0],
    [27612, 'Hits up to three monsters a shot in multicombat. Needs 80 Ranged', 'Grand Exchange', 0, 'Venator bow']
  ],
  ironman: [
    'Shadow of the Storm, Temple of Ikov, Horror from the Deep and Death to the Dorgeshuun give you about 27,000 XP.',
    'Get Ava\'s attractor at 30 and the accumulator at 50. They save most of your ammo.',
    'Loar shades from 40 are good with cheap knives or darts, because they have little armour. Needs Shades of Mort\'ton.',
    'Fight Scurrius from 50 for the bone shortbow.',
    'Catch your own chinchompas and throw them at maniacal monkeys from 55.'
  ],
  imNote: '',
  settings: [
    ['hour', 'An hour of my time is worth (gp)', 1000000, { im: 1, num: [0, 50000000] }],
    ['pace', 'How well you chin', 'good', { opts: [['best', 'Perfectly'], ['good', 'Well (15% less)'], ['easy', 'Relaxed (25% less)']] }],
    ['cap', 'Most to spend on a weapon', '5000000', { opts: [['100000', '100k'], ['5000000', '5M'], ['10000000', '10M'], ['1e12', 'Any price']] }],
    ['ammo', 'Most to spend on ammo an hour', '200000', { opts: [['20000', '20k'], ['200000', '200k'], ['500000', '500k'], ['1e12', 'Any price']] }],
    ['kit', 'Armour and jewellery', 'mid', { opts: [['low', 'Cheap'], ['mid', 'Good'], ['top', 'Best']] }],
    ['pot', 'Ranging potions', true], ['mm2', 'Monkey Madness II started', true]
  ],
  sources: [['Ranged training', 'Ranged_training'], ['Ranged', 'Ranged'], ['Ironman Ranged', 'Ironman_Guide/Ranged'], ['Maximum ranged hit', 'Maximum_ranged_hit'], ['Chinchompas', 'Chinchompa_(weapon)'], ['Venator bow', 'Venator_bow'], ['Gemstone Crab', 'Gemstone_Crab'], ['Pest Control', 'Pest_Control']],
  groupLabel: 'Kind', kindLabel: 'Level', f2p: 1, makeLabel: 'Kill this many',
  methodNote: 'Crab and free-to-play rates come from the damage formulas, using the best weapon and ammo you can wield within your budgets. How much of the time you are hitting is our estimate. Chinchompa, venator bow, cannon and Pest Control rates are the wiki\'s. The chinchompa rates need Rigour and strong gear.',
  places: ['Lumbridge', 'Stronghold of Security', 'Zeah', 'Fossil Island', 'Varlamore', 'Ape Atoll', 'Castle Wars', "Void Knights' Outpost"],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  mon: function(n) { var g = this; return g.monsters.find(function(m) { return g.items[m[0]][0] === n; }); },
  group: function(n) { var m = this.mon(n); return m ? m[6] ? 'Free to play' : 'Crabs' : /chinchompa/i.test(n) ? 'Chinchompas' : n === 'Pest Control' ? 'Minigames' : /multicannon|^Venator/.test(n) ? 'Monsters' : 'Other'; },
  kind: function(n) { var m = this.mon(n), l = m ? m[1] : 70; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function(n) { return /arrow|dart|bolt/.test(n) ? 'Arrow' : /bow/.test(n) ? 'Bow' : 'Weapons'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },
  // How much of your ammo is lost: Ava's devices pick up 60%, 72% and 80%
  lost: function(l, f2p) { return f2p ? .4 : l >= 70 ? .2 : l >= 50 ? .28 : l >= 30 ? .4 : .6; },
  // One weapon against one monster. Returns the biggest hit, XP an hour, and what it uses for each XP
  hit: function(o, w, m, l, f2p) {
    var g = this, k = g.kit[f2p ? 'f2p' : o.kit].filter(function(r) { return r[0] <= l; }).pop(), e = l + (o.pot && !f2p ? Math.floor(l * .1) + 2 : 0) + 8;   // potion counted 2 levels down on average
    var max = Math.floor(.5 + e * (w[4] + k[1] + (w[6] ? k[3] : 0) + 64) / 640), roll = e * (w[5] + k[2] + 64), def = (m[3] + 9) * (m[4] + 64);
    var p = roll > def ? 1 - (def + 2) / (2 * (roll + 1)) : roll / (2 * (def + 1)), mean = p * max / 2;
    if (w[7] === 'ruby' && !m[2]) mean = .94 * mean + .06 * 100;   // ruby bolts take 20% of its health 6% of the time, up to 100
    var shots = 6000 / w[3] * m[5], x = mean * shots * (m[2] ? 4 * m[2] / (m[2] + max / 3) : 3.5);
    var use = [[w[1] || w[0], shots * g.lost(l, f2p) / x]]; if (w[7] === 'pipe') use.push([12934, shots * 2 / 3 / x]);
    return { max: max, x: x, use: use, cost: use.reduce(function(t, u) { return t + o.price(u[0]) * u[1] * x; }, 0) };
  },
  best: function(o, m, l, f2p) {
    var g = this, top = null;
    g.weapons.forEach(function(w) {
      if (w[2] > l || f2p && [841, 843, 849, 853].indexOf(w[0]) < 0) return;
      var h = g.hit(o, w, m, l, f2p); if (!o.ironman && !f2p && (o.price(w[0]) > (w[1] ? +o.cap : 1e12) || h.cost > +o.ammo)) return;
      if (!top || h.x > top.x * 1.0001 || h.x > top.x * .9999 && h.cost < top.cost) { top = h; top.w = w; }
    });
    return top;
  },
  label: function(w) { return (this.items[w[0]][0] + (w[1] ? ' and ' + this.items[w[1]][0] + (/\)$/.test(this.items[w[1]][0]) ? '' : 's') : 's')).toLowerCase().replace(/bolts?s/, 'bolts').replace(' (empty)', ''); },
  recipes: function(o) {
    var g = this;
    return g.monsters.filter(function(m) { return m[2]; }).map(function(m) {
      var l = Math.max(o.level, m[1]), b = g.best(o, m, l, m[6]);
      return { id: m[0], l: m[1], xa: m[2] * 4, made: 1, gather: 1, ph: b.x / (m[2] * 4), mats: [], note: 'About ' + Math.round(b.x / (m[2] * 4)) + ' kills an hour at level ' + l + ' with ' + g.label(b.w) + '. Your biggest hit would be ' + b.max + '.' };
    });
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, R = g.rates, out = [], im = o.ironman, f = { best: 1, good: .85, easy: .75 }[o.pace];
    function lv(l) { return Math.max(o.level, l); }
    function add(m, x) { m.x = x; m.xa = 1; m.vague = 1; m.mats = m.mats || []; m.out = []; m.own = im && m.mats.length; if (!m.mats.length && !m.coins) m.gx = 1e-9; out.push(m); }
    function mob(i, n, p, e, tip, f2p) {
      var m = g.monsters[i], l = lv(m[1]), b = g.best(o, m, l, f2p);
      add({ n: n, main: m[0], group: f2p ? 'Free to play' : 'Crabs', p: p, sub: g.label(b.w), l: m[1], e: e, f2p: f2p, mats: b.use.concat(o.pot && !f2p ? [[2444, 2.5 / b.x]] : []), tip: tip }, b.x);   // ten doses an hour
    }
    function chin(n, id, l, t, tip) { add({ n: n + ' chinchompas', main: id, group: 'Chinchompas', p: 'Ape Atoll', l: l, e: 3, mats: [[id, 1970 / (g.at(t, lv(l)) * f)]], tip: tip }, g.at(t, lv(l)) * f); }
    mob(0, 'Cows', 'Lumbridge', 2, 'Pick your arrows up as you go.', 1);
    mob(1, 'Giant frogs', 'Lumbridge', 2, 'Lumbridge Swamp.', 1);
    mob(2, 'Flesh crawlers', 'Stronghold of Security', 1, 'They always attack you and only hit for 1.', 1);
    mob(3, 'Sand crabs', 'Zeah', 1, 'Walk away and come back every 10 minutes so they attack you again.');
    mob(4, 'Ammonite crabs', 'Fossil Island', 1, 'Needs Bone Voyage. Walk away and come back every 10 minutes.');
    mob(5, 'Gemstone Crab', 'Varlamore', 1, 'Follow it to its next spot every 10 minutes. Needs Children of the Sun.');
    // The cannon does the work, so your level doesn't matter. Cannonballs an hour is our estimate
    add({ n: 'Dwarf multicannon on ogres', main: 900611, group: 'Monsters', p: 'Castle Wars', l: 1, e: 2, mats: [[2, 2000 / 40000]], tip: 'Set it up east of Castle Wars. Works from level 1. Needs Dwarf Cannon, and the cannon itself costs about 750,000 gp.' }, 40000);
    if (o.mm2) {
      chin('Grey', 10033, 45, R.grey, 'Stack maniacal monkeys in Kruk\'s Dungeon and use medium fuse from 4 to 6 squares away. Needs 43 Prayer.');
      chin('Red', 10034, 55, R.red, 'The same as grey chinchompas, but stronger.');
      chin('Black', 11959, 65, R.black, 'The fastest XP in the game for Ranged.');
      if (im || o.price(27612) <= +o.cap) add({ n: 'Venator bow on monkeys', main: 27612, group: 'Monsters', p: 'Ape Atoll', l: 80, e: 2, coins: im ? 0 : -18000 / g.at(R.ven, lv(80)), mats: [[21326, 1500 * .2 / g.at(R.ven, lv(80))]], tip: 'Each arrow can hit three monkeys. The top rate needs strong gear and Rigour.' }, g.at(R.ven, lv(80)));
    }
    add({ n: 'Pest Control', main: 900610, group: 'Minigames', p: "Void Knights' Outpost", l: 70, e: 2, tip: 'On the veteran boat, spending your points on Ranged XP 100 at a time. This counts 7 points a game and 26 games an hour. Combat level 100 is best.' }, g.at(R.pest, lv(70)));
    return out;
  },

  extra: [{
    id: 'weapons', title: 'Weapons and ammo compared', noun: 'weapons', intro: 'Every weapon on the Gemstone Crab at your level, with the armour you picked above. The cost is the ammo you lose. Ruby bolts also hit for up to 100 now and then, which the XP counts.',
    head: [['Weapon'], ['Price', 'r'], ['Biggest hit', 'r'], ['XP an hour', 'r'], ['Ammo an hour', 'r']],
    rows: function(o) {
      var g = this, m = g.monsters[5];
      return g.weapons.map(function(w) {
        var h = g.hit(o, w, m, Math.max(o.level, w[2])), p = o.price(w[0]), n = g.label(w);
        return { id: w[0], n: n.charAt(0).toUpperCase() + n.slice(1), l: w[2], no: w[2] > o.level, c: [p >= 1e6 ? (p / 1e6).toFixed(1) + 'M' : Math.round(p).toLocaleString('en-GB'), h.max, Math.round(h.x).toLocaleString('en-GB'), Math.round(h.cost).toLocaleString('en-GB') + ' gp'] };
      });
    }
  }, {
    id: 'rates', title: 'XP an hour as you level', noun: 'methods', intro: 'How each method speeds up as you level.',
    head: [['Method'], ['40', 'r'], ['50', 'r'], ['60', 'r'], ['70', 'r'], ['80', 'r'], ['90', 'r'], ['99', 'r']],
    rows: function(o) {
      var g = this, at = [40, 50, 60, 70, 80, 90, 99], cols = at.map(function(l) { return g.methods(Object.assign({}, o, { level: l })); });
      return cols[6].slice().sort(function(a, b) { return a.l - b.l; }).filter(function(m) { return m.l >= 15; }).map(function(m) {
        return { id: m.main, n: m.n, l: m.l, no: m.l > o.level, c: cols.map(function(c, i) { var e = c.find(function(x) { return x.n === m.n; }); return at[i] < m.l ? '' : Math.round(e.x / 100) / 10 + 'k'; }) };
      });
    }
  }]
};
