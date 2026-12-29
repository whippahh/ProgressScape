// ============================================================
// skill_firemaking.js — ProgressScape
// Firemaking guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// Levels and XP: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Pay-to-play Firemaking
// training, Ironman Guide/Firemaking, Pyre logs), checked December 2026. Item ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Firemaking',
  curved: 1,       // Wintertodt pays more XP as you level, so rates are worked out level by level
  example: 1515,   // item the calculator opens on: yew logs
  intro: function(r) {
    var f = r.of('fast'), v = r.of('value'), t = r.of('todt');
    return 'Firemaking is quick and cheap. Quests give little of it until Making Friends with My Arm, which gives 40,000 XP at 66. Burning the best logs in a line takes about ' + f.hours + ' to 99 and costs ' + f.cost + ' gp at today\'s prices. Mixing in cheaper logs, mostly ' + v.main.join(' and ') + ', takes ' + v.hours + ' and costs ' + v.cost + '. Wintertodt costs almost nothing and takes ' + t.hours + '.';
  },
  facts: [['Type', 'Artisan'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['No supplies needed', 'Wintertodt, from 50']],
  tints: { 'Logs': '#a8743c', 'Hardwoods': '#8a4b2f', 'Sailing logs': '#4a7fb0', 'Pyre logs': '#8a62b8', 'Wintertodt': '#4fa3b8', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"590":["Tinderbox",109,0,40],"1511":["Logs",23,0,15000],"1513":["Magic logs",679,0,12000],"1515":["Yew logs",82,0,12000],"1517":["Maple logs",8,0,15000],"1519":["Willow logs",24,0,15000],"1521":["Oak logs",31,0,15000],"3430":["Sacred oil(4)",2675,0,2000],"3438":["Pyre logs",1781,0,11000],"3440":["Oak pyre logs",2288,0,11000],"3442":["Willow pyre logs",2517,0,11000],"3444":["Maple pyre logs",2546,0,11000],"3446":["Yew pyre logs",3247,0,11000],"3448":["Magic pyre logs",4331,0,11000],"6211":["Teak pyre logs",2841,0,11000],"6213":["Mahogany pyre logs",14578,0,11000],"6332":["Mahogany logs",59,0,11000],"6333":["Teak logs",73,0,13000],"7329":["Red firelighter",64,0,250],"7404":["Red logs",0,0,0],"9804":["Firemaking cape",0,0,0],"10808":["Arctic pyre logs",2739,0,11000],"10810":["Arctic pine logs",678,0,11000],"13241":["Infernal axe",0,0,0],"19669":["Redwood logs",764,0,12000],"19672":["Redwood pyre logs",4312,0,11000],"20703":["Supply crate",0,0,0],"20708":["Pyromancer hood",0,0,0],"20720":["Bruma torch",0,0,0],"31383":["Camphor pyre logs",4018,0,0],"31386":["Ironwood pyre logs",3434,0,0],"31389":["Rosewood pyre logs",4382,0,0],"32904":["Camphor logs",290,0,0],"32907":["Ironwood logs",112,0,12000],"32910":["Rosewood logs",372,0,12000]},
  // [log id, level, xp, logs an hour burned in a line (0 = campfire only)]. Below about level 43 logs often take more than one try to light.
  logs: [
    [1511,1,40,0],
    [7404,1,50,1485],
    [1521,15,60,0],
    [1519,30,90,1190],
    [6333,35,105,1314],
    [10810,42,125,1485],
    [1517,45,135,1485],
    [6332,50,157.5,1485],
    [1515,60,202.5,1485],
    [32904,66,180,1485],
    [1513,75,303.8,1485],
    [32907,80,220.5,1485],
    [19669,90,350,1485],
    [32910,92,268,1485]
  ],
  // [pyre log id, log id, doses of sacred oil]. Each dose gives 5 XP.
  pyres: [
    [3438,1511,2],
    [3440,1521,2],
    [3442,1519,3],
    [6211,6333,3],
    [10808,10810,2],
    [3444,1517,3],
    [6213,6332,3],
    [3446,1515,4],
    [31383,32904,4],
    [3448,1513,4],
    [31386,32907,4],
    [19672,19669,4],
    [31389,32910,4]
  ],
  // [progression entry id, xp, Firemaking level needed, 1 = needs high levels in other skills]
  quests: [[197, 1575, 1, 1], [109, 1500, 16], [129, 4000, 20], [184, 7000, 45], [360, 40000, 66]],
  earlyQuests: 50,
  minStep: .08,   // hours: shorter stretches stay on the previous item
  // Score for "best value" routes: the lowest cost per XP once an hour of your time is given a price. Ironmen just take the fastest.
  value: function(m, S) { return m.g == null ? m.x : (m.g - S.hour) / m.x; },
  routeNote: 'If a new log would only last a few minutes, the route stays on the last one. The XP counted at Wintertodt is Firemaking only.',
  // Ways to train. money: skip things that are rarely traded. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 19669, iron: 1, s: function(m) { return m.x; } },
    { id: 'value', n: 'Best value', money: 1, pic: 32907, s: function(m, S) { return m.todt || m.pyre ? null : SKILL_GUIDE.value(m, S); } },
    { id: 'todt', n: 'Wintertodt from 50', pic: 20720, iron: 1, s: function(m, S) { return m.todt ? 1e9 : m.l < 50 && !m.pyre ? SKILL_GUIDE.value(m, S) : null; } },
    { id: 'fire', n: 'Campfire only', pic: 1515, iron: 1, s: function(m, S) { return m.camp ? SKILL_GUIDE.value(m, S) : null; } },
    { id: 'gp', n: 'Most profit', money: 1, pic: 3448, s: function(m) { return m.pyre && m.real > 0 ? 1e6 + m.real : m.camp ? m.c : null; } }
  ],
  combos: [
    ['Construction', 'Wintertodt braziers', 'Each brazier you fix gives 4 times your Construction level in XP. You need a house first.', [144]],
    ['Woodcutting', 'Wintertodt roots', 'Chopping gives about 10,000 Woodcutting XP an hour at 50, rising to 21,000 at 99.', []],
    ['Crafting', 'Dorgesh-Kaan lamps', 'Each lamp gives XP in both skills. Needs 52 Firemaking, 87 Crafting to make your own light orbs, and', [50]],
    ['Prayer', 'Shade remains', 'Burning remains on pyre logs gives XP in both skills. Urium remains are also where zealot\'s robes come from.', [135]],
    ['Prayer', 'Lighting a gilded altar', 'You need 30 Firemaking to light the burners with marrentill.', [268]]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [20708, '2.5% more Firemaking XP with all four pieces', 'Supply crates from Wintertodt', 144, 'Pyromancer outfit'],
    [20720, 'Lights fires like a tinderbox and keeps you warm at Wintertodt', 'Supply crates from Wintertodt', 144],
    [9804, 'The cape for 99 Firemaking', '99 Firemaking', 0]
  ],
  ironman: [
    'Burn the logs that spawn at the top of Lumbridge Castle to 15, then cut and burn oaks to 35 Woodcutting.',
    'Cut teak from 35 to 50 on both skills.',
    'From 50, go to Wintertodt. It is the best option for an ironman and also gives planks, seeds, herbs and ore.',
    'Fletching the roots is only worth it if you wouldn\'t reach 500 points otherwise.',
    'Staying until 60 Woodcutting usually puts you near 88 to 90 Firemaking.'
  ],
  imNote: 'Hours are for burning only, not cutting the logs.',
  settings: [['hour', 'An hour of my time is worth (gp)', 1000000, { im: 1, num: [0, 50000000] }], ['tend', 'Re-tend the campfire after every log', false], ['pyro', 'Pyromancer outfit', false]],
  sources: [['Firemaking training', 'Pay-to-play_Firemaking_training'], ['Firemaking', 'Firemaking'], ['Ironman Firemaking', 'Ironman_Guide/Firemaking'], ['Pyre logs', 'Pyre_logs']],
  groupLabel: 'Kind', kindLabel: 'Level', f2p: 1,
  methodNote: 'Wintertodt shows 0 gp because the wiki gives no value for its crates and food isn\'t counted.',
  places: ['Burning in a line', 'Campfire', 'Wintertodt', 'Anywhere with a bank'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  group: function(n) { return /pyre/i.test(n) ? 'Pyre logs' : /^(Teak|Mahogany|Arctic)/.test(n) ? 'Hardwoods' : /^(Camphor|Ironwood|Rosewood)/.test(n) ? 'Sailing logs' : /logs$/i.test(n) ? 'Logs' : /Bruma|crate/.test(n) ? 'Wintertodt' : 'Other'; },
  kind: function(n) { var g = this, a = g.logs.find(function(k) { return g.items[k[0]][0] === n; }), l = a ? a[1] : 1; return l < 40 ? g.kinds[0] : l < 70 ? g.kinds[1] : g.kinds[2]; },
  shape: function(n) { return /logs$/i.test(n) ? 'Log' : /oil/.test(n) ? 'Potion' : 'Other'; },
  mat: function(id) { return id === 7404 ? [[1511, 1], [7329, 1]] : [[id, 1]]; },

  recipes: function(o) {
    var g = this, k = o.pyro ? 1.025 : 1;
    return g.logs.map(function(a) { return { id: a[0], l: a[1], xa: a[2] * k, made: 1, used: 1, mats: g.mat(a[0]), note: a[0] === 7404 ? 'Use a red firelighter on normal logs. Red logs always light first time.' : '' }; })
      .concat(g.pyres.map(function(p) { return { id: p[0], l: 5, xa: p[2] * 5, made: 1, mats: [[p[1], 1], [3430, p[2] / 4]], note: 'This is for making the pyre logs. Needs Shades of Mort\'ton. The outfit isn\'t counted.' }; }));
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, out = [], im = o.ironman, k = o.pyro ? 1.025 : 1;
    function add(m) { m.group = m.group || g.group(g.items[m.main][0]); m.own = im; m.count = 1; out.push(m); }
    g.logs.forEach(function(a) {
      var nm = g.items[a[0]][0], f = { 1511: 1, 1521: 1, 1519: 1, 1517: 1, 1515: 1 }[a[0]];
      if (a[3]) add({ n: nm, main: a[0], p: 'Burning in a line', l: a[1], x: a[3] * a[2] * k, xa: a[2] * k, e: 3, mats: g.mat(a[0]), out: [], f2p: f, tip: 'Burn in rows near a bank. The quickest spot is just east of the Grand Exchange.' });
      if (a[0] !== 7404) add({ n: nm, main: a[0], p: 'Campfire', l: a[1], x: (o.tend ? 975 : 665) * a[2] * k, xa: a[2] * k, e: o.tend ? 2 : 1, camp: 1, mats: g.mat(a[0]), out: [], tip: o.tend ? 'Clicking the fire again after each log, 975 an hour.' : 'Leave it running, 665 logs an hour.' });
    });
    // 161,000 XP an hour at 50 up to 320,000 at 99 on the wiki, which is a steady 3,230 a level
    add({ n: 'Wintertodt', main: 20720, p: 'Wintertodt', l: 50, x: 3230 * Math.max(50, o.level) * k, xa: 1, e: 2, todt: 1, vague: 1, mats: [], out: [], gx: 1e-9, tip: 'Worlds 307, 309, 311 and 389. Rounds last about 4 minutes. Feed the roots in without fletching them.' });
    if (!im) g.pyres.forEach(function(p) { add({ n: g.items[p[0]][0], main: p[0], p: 'Anywhere with a bank', l: 5, x: 1470 * p[2] * 5, xa: p[2] * 5, e: 1, pyre: 1, mats: [[p[1], 1], [3430, p[2] / 4]], out: [[p[0], 1]], tip: 'Use sacred oil on the logs. Needs Shades of Mort\'ton.' }); });
    return out;
  }
};
