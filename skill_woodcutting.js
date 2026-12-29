// ============================================================
// skill_woodcutting.js — ProgressScape
// Woodcutting guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per log: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Woodcutting training,
// Free-to-play Woodcutting training, Sulliuscep, Bloodwood tree, Magic logs), checked December 2026. Item ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Woodcutting',
  curved: 1,       // you gather more as you level, so rates are worked out level by level
  example: 1515,   // item the calculator opens on: yew logs
  intro: function(r) {
    var f = r.of('fast'), e = r.of('easy'), u = r.of('sull'), a = r.of('afk');
    return 'Quests get you to level ' + r.quest + ', past the slowest part. The fastest route is mostly ' + f.main.join(' and ') + ' and takes about ' + f.hours + '. Without any tick timing it takes ' + e.hours + ', or ' + u.hours + ' if you stay on sulliusceps from 65. Low-effort trees take ' + a.hours + '. Woodcutting costs nothing, so pick by how much you want to click.';
  },
  facts: [['Type', 'Gathering'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Key levels', '35 teak, 65 sulliuscep, 77 bloodwood, 90 redwood']],
  tints: { 'Trees': '#5f9a4c', 'Hardwoods': '#a8743c', 'Sailing trees': '#4a7fb0', 'Special': '#8a62b8', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"1511":["Logs",23,0,15000],"1513":["Magic logs",679,0,12000],"1515":["Yew logs",82,0,12000],"1517":["Maple logs",8,0,15000],"1519":["Willow logs",24,0,15000],"1521":["Oak logs",31,0,15000],"2862":["Achey tree logs",774,0,13000],"3239":["Bark",48,0,13000],"6332":["Mahogany logs",59,0,11000],"6333":["Teak logs",73,0,13000],"6739":["Dragon axe",64250,0,40],"9807":["Woodcutting cape",0,0,0],"10810":["Arctic pine logs",678,0,11000],"10941":["Lumberjack hat",0,0,0],"19669":["Redwood logs",764,0,12000],"21555":["Numulite",39,0,30000,"Numulite 1"],"21626":["Sulliuscep cap",10378,0,100],"24691":["Blisterwood logs",0,0,0],"28140":["Log basket",0,0,0],"28157":["Forester's ration",39,0,6000],"28173":["Forestry hat",0,0,0],"28220":["Crystal felling axe",0,0,0],"32904":["Camphor logs",290,0,0],"32907":["Ironwood logs",112,0,12000],"32910":["Rosewood logs",372,0,12000],"33539":["Bucket of bloodwood sap",0,0,0]},
  // [log id, level, xp]
  logs: [
    [1511,1,25],
    [2862,1,25],
    [1521,15,37.5],
    [1519,30,67.5],
    [6333,35,85],
    [1517,45,100],
    [3239,45,82.5],
    [6332,50,125],
    [10810,54,40],
    [1515,60,175],
    [24691,62,76],
    [32904,66,143.5],
    [1513,75,250],
    [32907,80,175],
    [19669,90,380],
    [32910,92,212.5]
  ],
  // XP an hour by level. est marks tables where the wiki only gives a figure for 99: lower levels are scaled to match how maples speed up.
  rates: {
    logs: [[1, 12500], [15, 18750]],
    oak: [[15, 15000], [30, 25000], [99, 40000]],   // 99 is the wiki's. 15 and 30 are estimates
    willow: [[30, 24000], [40, 31500], [60, 39500], [80, 50500], [99, 64000]],
    maple: [[45, 22000], [60, 26000], [80, 36000], [99, 48000]],
    teak: [[35, 34000], [41, 42000], [50, 46000], [61, 65000], [71, 74000], [80, 80000], [90, 87000], [99, 93000]],
    teak2: [[35, 78000], [41, 97000], [50, 108000], [61, 151000], [71, 172000], [80, 186000], [90, 201000], [99, 215000]],
    teak15: [[35, 93000], [41, 115000], [50, 126000], [61, 173000], [71, 194000], [80, 208000], [90, 222000], [99, 235000]],
    sull: { dragon: [[65, 82700], [71, 86300], [80, 91600], [90, 97400], [99, 101900]], crystal: [[65, 82700], [70, 85700], [71, 89500], [80, 94800], [90, 100100], [99, 105000]] },
    blister: [[62, 45000], [89, 69000], [99, 85000]],   // 62 is an estimate
    blood: [[77, 130000], [99, 210000]],
    ironwood: [[80, 80000], [99, 100000]],
    redwood: { dragon: [[90, 57500], [99, 65000]], crystal: [[90, 70000], [99, 75000]] },
    est: { 6332: 46500, 10810: 20000, 1515: 47000, 32904: 70000, 1513: 27500, 32910: 87500 }   // the wiki's figure at 99
  },
  // [progression entry id, xp, Woodcutting level needed, 1 = needs high levels in other skills]
  quests: [[30, 2000, 1], [53, 4000, 1], [149, 2812, 1], [129, 1500, 1], [196, 1500, 1], [159, 2500, 1], [150, 10000, 1], [197, 1575, 1, 1], [55, 2000, 15], [118, 2500, 35], [373, 40000, 70], [337, 60000, 71]],
  earlyQuests: 50,
  minStep: .3,   // hours: shorter stretches stay on the previous method
  routeNote: 'The profit route skips anything under 25,000 XP an hour once it can.',
  // Ways to train. money: skip things that are rarely traded. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 6333, iron: 1, s: function(m) { return m.x; } },
    { id: 'easy', n: 'No tick timing', pic: 33539, iron: 1, s: function(m) { return m.tick ? null : m.x; } },
    { id: 'sull', n: 'Sulliusceps from 65', pic: 21626, iron: 1, s: function(m) { return m.sull ? 1e9 : m.l < 65 && !m.tick ? m.x : null; } },
    { id: 'afk', n: 'Low effort', pic: 19669, iron: 1, s: function(m) { return m.e === 1 ? m.x : null; } },
    { id: 'gp', n: 'Most profit', money: 1, pic: 32904, s: function(m) { return m.tick || m.unsure ? null : m.x >= 25000 ? Math.max(1, m.real + 3000) : m.x / 1e6; } }
  ],
  combos: [
    ['Firemaking', 'Burn what you cut', 'Logs you cut can go straight on a campfire. Ironmen usually do this until Wintertodt.', []],
    ['Firemaking', 'Wintertodt', 'Also gives about 10,000 Woodcutting XP an hour at 50 and 21,000 at 99.', [144]],
    ['Construction', 'Teak and mahogany planks', 'Bank the hardwoods and turn them into planks at the sawmill.', []],
    ['Prayer', 'Sulliuscep fossils', 'Fossils from 65 to 99 can be turned into about 2.4M Prayer XP.', [99]],
    ['Fletching', 'Seeking arrows', 'Bloodwood sap goes into seeking arrows. You can\'t sell the sap itself.', [483]]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [10941, '2.5% more Woodcutting XP with all four pieces', 'Temple Trekking or the Forestry shop', 315, 'Lumberjack outfit'],
    [6739, 'The special attack boosts Woodcutting by 3. Needs 61', 'Grand Exchange', 0],
    [28220, 'Faster again, and 10% more XP with forester\'s rations. Needs 71', 'Song of the Elves', 373],
    [28157, 'Used by any felling axe for 10% more XP. 1 in 5 logs is lost', 'Grand Exchange', 0],
    [28140, 'Holds 28 more logs', 'Forestry shop', 0],
    [9807, '+1 Woodcutting and 10% more bird nests', '99 Woodcutting', 0]
  ],
  ironman: [
    'Do Monk\'s Friend first, then cut oaks from 15 to 35.',
    'Cut teaks to about 50 and burn them, then go to Wintertodt.',
    'Buy a rune axe from the Woodcutting Guild at 60 instead of hunting for a drop.',
    'Save teak logs for Construction planks.',
    'Sulliusceps from 65 need Bone Voyage. Bring Ranged defence for the tar monsters.'
  ],
  imNote: '',
  settings: [['axe', 'Axe', 'dragon', { opts: [['dragon', 'Dragon, from 61'], ['crystal', 'Crystal, from 71']] }], ['blood', 'Bloodwood unlocked', true], ['jack', 'Lumberjack outfit', false]],
  sources: [['Woodcutting training', 'Pay-to-play_Woodcutting_training'], ['Free-to-play Woodcutting training', 'Free-to-play_Woodcutting_training'], ['Woodcutting', 'Woodcutting'], ['Ironman Woodcutting', 'Ironman_Guide/Woodcutting'], ['Sulliuscep', 'Sulliuscep'], ['Bloodwood tree', 'Bloodwood_tree'], ['Magic logs', 'Magic_logs']],
  groupLabel: 'Kind', kindLabel: 'Level', f2p: 1, makeLabel: 'Cut this many',
  methodNote: 'Rates are for your level, or the level a tree opens if you are below it. For mahogany, arctic pine, yew, camphor, magic and rosewood the wiki only gives a rate at 99, so lower levels are our estimate. Logs count as banked and sold, except teaks cut with tick timing, which are dropped. Banking time isn\'t taken off.',
  places: ['Anywhere', 'Near a bank', 'Fossil Island', 'Ape Atoll or Prifddinas', 'Neitiznot', 'Darkmeyer', 'Vampyrium', 'Woodcutting Guild', 'By boat'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  find: function(n) { var g = this; return g.logs.find(function(f) { return g.items[f[0]][0] === n; }); },
  group: function(n) { return /^(Teak|Mahogany|Arctic)/.test(n) ? 'Hardwoods' : /^(Camphor|Ironwood|Rosewood)/.test(n) ? 'Sailing trees' : /^(Blisterwood|Bark|Achey)/.test(n) ? 'Special' : /logs$/i.test(n) ? 'Trees' : 'Other'; },
  kind: function(n) { var f = this.find(n), l = f ? f[1] : 1; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function(n) { return /logs$|^Bark/i.test(n) ? 'Log' : 'Parts'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },
  // XP an hour cutting one kind of tree without tick timing, before the outfit. 0 = no rate known.
  rate: function(id, l, o) {
    var R = this.rates, c = o.axe === 'crystal' && l >= 71 ? 'crystal' : 'dragon', e = R.est[id];
    if (e) return e * this.at(R.maple, l) / 48000;
    return { 1511: this.at(R.logs, l), 2862: 17000, 1521: this.at(R.oak, l), 1519: this.at(R.willow, l), 6333: this.at(R.teak, l), 1517: this.at(R.maple, l), 24691: this.at(R.blister, l), 32907: this.at(R.ironwood, l) * (c === 'crystal' ? 1.1 : 1), 19669: this.at(R.redwood[c], l) }[id] || 0;
  },

  recipes: function(o) {
    var g = this, k = o.jack ? 1.025 : 1;
    return g.logs.map(function(f) {
      var lv = Math.max(o.level, f[1]), ph = g.rate(f[0], lv, o) / f[2];
      return { id: f[0], l: f[1], xa: f[2] * k, made: 1, gather: 1, ph: ph, mats: [], note: ph ? 'About ' + Math.round(ph).toLocaleString('en-GB') + ' an hour at level ' + lv + (g.rates.est[f[0]] && lv < 99 ? ', which is our estimate.' : '.') : 'No hourly rate was found for this one.' };
    });
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, R = g.rates, out = [], im = o.ironman, k = o.jack ? 1.025 : 1, c = o.axe === 'crystal' && o.level >= 71 ? 'crystal' : 'dragon';
    function lv(l) { return Math.max(o.level, l); }
    // Measured in XP, nothing sold
    function byXp(m, x) { m.x = x * k; m.xa = 1; m.vague = 1; m.mats = []; m.out = m.out || []; m.own = im; if (!m.out.length) m.gx = 1e-9; out.push(m); }
    // A tree whose logs you keep
    function tree(id, n, p, e, tip, need) {
      var f = g.logs.find(function(q) { return q[0] === id; });
      out.push({ n: n, main: id, group: g.group(g.items[id][0]), p: p, l: f[1], x: g.rate(id, lv(f[1]), o) * k, xa: f[2] * k, e: e, own: im, count: 1, mats: [], out: [[id, 1]], f2p: { 1511: 1, 1521: 1, 1519: 1, 1515: 1 }[id], tip: tip });
    }
    tree(1511, 'Logs', 'Anywhere', 2, 'Just south of the Grand Exchange is a good spot.');
    tree(2862, 'Achey tree logs', 'Anywhere', 2, 'Castle Wars and Feldip Hills. Hardly anyone buys these.');
    tree(1521, 'Oak logs', 'Near a bank', 1, 'South-west of Varrock West Bank, or Draynor Village.');
    tree(1519, 'Willow logs', 'Near a bank', 1, 'Draynor Village.');
    tree(6333, 'Teak logs', 'Near a bank', 2, 'Forestry events add up to about 20,000 XP an hour.');
    byXp({ n: 'Teak, 2-tick', main: 6333, group: 'Hardwoods', p: 'Ape Atoll or Prifddinas', l: 35, e: 3, tick: 1, tip: 'Uses birds or rabbits to time each swing. Easier to keep up than 1.5-tick.' }, g.at(R.teak2, lv(35)));
    byXp({ n: 'Teak, 1.5-tick', main: 6333, group: 'Hardwoods', p: 'Fossil Island', l: 35, e: 3, tick: 1, tip: 'On teaks you planted yourself, which needs 35 Farming. The rate assumes a dragon felling axe from 61 and crystal from 71.' }, g.at(R.teak15, lv(35)));
    tree(1517, 'Maple logs', 'Near a bank', 1, 'Seers\' Village.');
    tree(6332, 'Mahogany logs', 'Near a bank', 1, '');
    tree(10810, 'Arctic pine logs', 'Neitiznot', 1, 'Slow XP, but the logs sell well for the level.');
    tree(1515, 'Yew logs', 'Near a bank', 1, 'Trees last nearly 2 minutes. Forestry events add XP.');
    byXp({ n: 'Blisterwood', main: 24691, group: 'Special', p: 'Darkmeyer', l: 62, e: 1, tip: 'The tree never runs out. Needs part of Sins of the Father.' }, g.at(R.blister, lv(62)));
    byXp({ n: 'Sulliusceps', main: 21626, group: 'Special', p: 'Fossil Island', l: 65, e: 2, sull: 1, out: [[21626, .01 / 127 / k], [21555, 2.7 / 127 / k]], tip: 'Needs Bone Voyage. World 321. Profit counts numulites and caps, not fossils.' }, g.at(R.sull[c], lv(65)));
    tree(32904, 'Camphor logs', 'By boat', 1, 'Needs 45 Sailing and part of Troubled Tortugans.');
    tree(1513, 'Magic logs', 'Woodcutting Guild', 1, 'Slow XP. Better from 85.');
    if (o.blood) byXp({ n: 'Bloodwood', main: 33539, group: 'Special', p: 'Vampyrium', l: 77, e: 3, tip: 'Needs The Blood Moon Rises. Run three trees at once and drain the sap into buckets.' }, g.at(R.blood, lv(77)));
    tree(32907, 'Ironwood logs', 'By boat', 1, 'Needs 72 Sailing. Trees last nearly 4 minutes.');
    tree(19669, 'Redwood logs', 'Woodcutting Guild', 1, 'Trees last over 4 minutes. 88 is enough with the guild\'s boosts.');
    tree(32910, 'Rosewood logs', 'By boat', 1, 'Needs 79 Sailing. Trees last over 4 minutes.');
    return out;
  },

  // XP an hour by level for the main methods
  extra: {
    id: 'rates', title: 'XP an hour as you level', noun: 'methods', intro: 'How each method speeds up, with the axe and outfit you picked under Route to 99.',
    head: [['Method'], ['40', 'r'], ['50', 'r'], ['60', 'r'], ['70', 'r'], ['80', 'r'], ['90', 'r'], ['99', 'r']],
    rows: function(o) {
      var g = this, at = [40, 50, 60, 70, 80, 90, 99], cols = at.map(function(l) { return g.methods(Object.assign({}, o, { level: l })); });
      return cols[6].slice().sort(function(a, b) { return a.l - b.l; }).filter(function(m) { return m.l >= 15; }).map(function(m) {
        return { id: m.main, n: m.n, l: m.l, no: m.l > o.level, c: cols.map(function(c, i) { var e = c.find(function(x) { return x.n === m.n; }); return at[i] < m.l ? '' : Math.round(e.x / 100) / 10 + 'k'; }) };
      });
    }
  }
};
