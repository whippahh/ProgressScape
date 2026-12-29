// ============================================================
// skill_farming.js — ProgressScape
// Farming guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP and growth times: RuneLite's skill calculator and farming tracker (BSD 2-Clause) and the OSRS Wiki. Payments, patches and yields:
// OSRS Wiki (Tree, Fruit tree, Hardwood tree and Special patch, Seeds, Herb patch, Tithe Farm, Giant seaweed), checked December 2026.
// Item ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Farming',
  curved: 1,       // new trees and patches open as you level, so days are worked out level by level
  daily: 1,        // patches limit you, not clicking: routes are in days, and every method has a number of hours it can take a day
  example: 5374,   // item the calculator opens on: magic sapling
  intro: function(r) {
    var a = r.of('all'), c = r.of('cheap'), h = r.of('herb'), t = r.of('tithe');
    return 'Farming is mostly waiting, so the times here count the hours your patches take to grow. Quests get you to level ' + r.quest + '. Planting the best trees in every patch gets you to 99 in about ' + a.hours + ', with only ' + a.play + ' of play in total, and costs ' + a.cost + ' gp at today\'s prices. That is without missing a day. If you play for hours a day, the sweat route fills the gaps between runs with the Tithe Farm and takes ' + r.of('sweat').hours + '. Adding herb runs brings the cost to ' + h.cost + ' for ' + h.play + ' of play. Keeping to cheaper trees takes ' + c.hours + ' and ' + c.word.replace('loses', 'costs') + ' ' + c.cost + '. If you would rather sit and grind, the Tithe Farm takes ' + t.play + ' of play.';
  },
  facts: [['Type', 'Gathering'], ['Members only', 'Yes'], ['Fastest to 99', function(r) { return r.of('all').hours + ' of daily runs'; }], ['Most gp a day', function(r) { return r.top('gd'); }], ['Key levels', '15 trees, 27 fruit trees, 32 ranarr, 65 Farming Guild herbs']],
  // Pictures of the thing itself, where the item it gives would be misleading. = means the wiki's picture is already small
  shots: { "Hespori": "Hespori" },
  tints: { 'Trees': '#5f9a4c', 'Fruit trees': '#c98a45', 'Hardwoods': '#8a4b2f', 'Special trees': '#8a62b8', 'Herbs': '#3f9b86', 'Other crops': '#4a7fb0', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"199":["Grimy guam leaf",235,0,13000],"201":["Grimy marrentill",148,0,13000],"203":["Grimy tarromin",332,0,13000],"205":["Grimy harralander",199,0,13000],"207":["Grimy ranarr weed",4853,0,11000],"209":["Grimy irit leaf",1017,0,13000],"211":["Grimy avantoe",1749,0,13000],"213":["Grimy kwuarm",2017,0,13000],"215":["Grimy cadantine",1947,0,11000],"217":["Grimy dwarf weed",1201,0,11000],"219":["Grimy torstol",3255,0,11000],"225":["Limpwurt root",195,0,13000],"239":["White berries",723,0,13000],"2114":["Pineapple",169,0,13000],"2485":["Grimy lantadyme",1175,0,11000],"3049":["Grimy toadflax",1892,0,13000],"3051":["Grimy snapdragon",6182,0,11000],"3138":["Potato cactus",58,0,11000],"5291":["Guam seed",33,0,600,"Guam seed 1"],"5292":["Marrentill seed",16,0,600,"Marrentill seed 1"],"5293":["Tarromin seed",24,0,600,"Tarromin seed 1"],"5294":["Harralander seed",104,0,600,"Harralander seed 1"],"5295":["Ranarr seed",22224,0,200,"Ranarr seed 1"],"5296":["Toadflax seed",528,0,600,"Toadflax seed 1"],"5297":["Irit seed",88,0,600,"Irit seed 1"],"5298":["Avantoe seed",234,0,200,"Avantoe seed 1"],"5299":["Kwuarm seed",779,0,200,"Kwuarm seed 1"],"5300":["Snapdragon seed",33728,0,200,"Snapdragon seed 1"],"5301":["Cadantine seed",1741,0,200,"Cadantine seed 1"],"5302":["Lantadyme seed",179,0,200,"Lantadyme seed 1"],"5303":["Dwarf weed seed",426,0,200,"Dwarf weed seed 1"],"5304":["Torstol seed",13533,0,200,"Torstol seed 1"],"5370":["Oak sapling",676,0,200],"5371":["Willow sapling",499,0,200],"5372":["Maple sapling",2484,0,200],"5373":["Yew sapling",11609,0,200],"5374":["Magic sapling",68539,0,200],"5386":["Apples(5)",1133,0,600],"5396":["Oranges(5)",2554,0,600],"5406":["Strawberries(5)",623,0,200],"5416":["Bananas(5)",801,0,600],"5496":["Apple sapling",362,0,200],"5497":["Banana sapling",133,0,200],"5498":["Orange sapling",172,0,200],"5499":["Curry sapling",366,0,200],"5500":["Pineapple sapling",426,0,200],"5501":["Papaya sapling",1679,0,200],"5502":["Palm sapling",14310,0,200],"5503":["Calquat sapling",1031,0,200],"5968":["Tomatoes(5)",580,0,600],"5970":["Curry leaf",51,0,11000],"5972":["Papaya fruit",1707,0,11000],"5974":["Coconut",939,0,11000],"5982":["Watermelon",15,0,11000],"5986":["Sweetcorn",70,0,11000],"5998":["Yanillian hops",797,0,11000],"6016":["Cactus spine",1606,0,11000],"6018":["Poison ivy berries",184,0,11000],"7409":["Magic secateurs",0,0,0],"8431":["Bagged plant 1",2189,0,10000],"9810":["Farming cape",0,0,0],"13226":["Herb sack",0,0,0],"13353":["Gricoller's can",0,0,0],"13420":["Gricoller's fertiliser",0,0,0],"13639":["Seed box",0,0,0],"13646":["Farmer's strawhat",0,0,0],"21477":["Teak sapling",302,0,200],"21480":["Mahogany sapling",526,0,200],"21483":["Ultracompost",497,0,2000],"21490":["Seaweed spore",185,0,600,"Seaweed spore 1"],"21504":["Giant seaweed",40,0,11000],"22856":["Celastrus sapling",26286,0,100],"22859":["Redwood sapling",13011,0,100],"22866":["Dragonfruit sapling",151973,0,200],"22875":["Hespori seed",0,0,0,"Hespori seed 1"],"22929":["Dragonfruit",667,0,11000],"22935":["Celastrus bark",7864,0,12000],"22994":["Bottomless compost bucket",270350,0,5],"23659":["Crystal sapling",0,0,0],"30088":["Huasca seed",47853,0,200,"Huasca seed 1"],"30094":["Grimy huasca",7043,0,0],"31502":["Camphor sapling",5045,0,0],"31505":["Ironwood sapling",44646,0,0],"31508":["Rosewood sapling",177686,0,0]},
  // [kind, name, level, xp for planting and checking, minutes to grow, sapling id, payment id, payment quantity]
  trees: [
    ["tree","Oak",15,481.3,160,5370,5968,1],
    ["tree","Willow",30,1481.5,240,5371,5386,1],
    ["tree","Maple",45,3448.4,320,5372,5396,1],
    ["tree","Yew",60,7150.9,400,5373,6016,10],
    ["tree","Magic",75,13913.8,480,5374,5974,25],
    ["fruit","Apple",27,1221.5,960,5496,5986,9],
    ["fruit","Banana",33,1778.5,960,5497,5386,4],
    ["fruit","Orange",39,2505.7,960,5498,5406,3],
    ["fruit","Curry",42,2946.9,960,5499,5416,5],
    ["fruit","Pineapple",51,4662.7,960,5500,5982,10],
    ["fruit","Papaya",57,6218.4,960,5501,2114,10],
    ["fruit","Palm",68,10260.6,960,5502,5972,15],
    ["fruit","Dragonfruit",81,17475,960,22866,5974,15],
    ["hard","Teak",35,7325,4480,21477,225,15],
    ["hard","Mahogany",55,15783,5120,21480,5998,25],
    ["hard","Camphor",66,17928,5120,31502,239,10],
    ["hard","Ironwood",80,20525,5120,31505,5970,10],
    ["hard","Rosewood",92,23352,5760,31508,22929,8],
    ["calq","Calquat",72,12225.5,1280,5503,6018,8],
    ["cela","Celastrus",85,14334,800,22856,3138,8],
    ["redw","Redwood",90,22680,6400,22859,22929,6],
    ["crys","Crystal",74,13366,480,23659,0,0]
  ],
  // [level, grimy herb id, seed id, xp to plant, xp for each herb picked]. All take 80 minutes.
  herbs: [
    [9,199,5291,11,12.5],
    [14,201,5292,13.5,15],
    [19,203,5293,16,18],
    [26,205,5294,21.5,24],
    [32,207,5295,27,30.5],
    [38,3049,5296,34,38.5],
    [44,209,5297,43,48.5],
    [50,211,5298,54.5,61.5],
    [56,213,5299,69,78],
    [62,3051,5300,87.5,98.5],
    [65,30094,30088,86.5,110],
    [67,215,5301,106.5,120],
    [73,2485,5302,134.5,151.5],
    [79,217,5303,170.5,192],
    [85,219,5304,199.5,224.5]
  ],
  kindNames: { tree: 'Trees', fruit: 'Fruit trees', hard: 'Hardwoods', calq: 'Special trees', cela: 'Special trees', redw: 'Special trees', crys: 'Special trees' },
  // [progression entry id, xp, Farming level needed, 1 = needs high levels in other skills]
  quests: [[71, 1000, 1], [68, 3500, 1], [110, 5000, 17], [190, 10000, 20], [128, 5000, 25], [187, 5000, 29], [129, 3000, 30], [192, 7000, 40, 1], [337, 10000, 45, 1], [492, 10000, 45], [364, 75000, 65], [373, 40000, 70]],
  earlyQuests: 45,
  routeNote: 'You pay the farmer to look after every tree, so none die. Each route uses the patches ticked under Your daily runs. Fruit trees, calquats and celastrus go in once a day, hardwoods every 4 days and redwoods every 5.',
  // Ways to train. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'all', n: 'Best trees, every patch', pic: 5374, iron: 1, s: function(m) { return m.set === 'all' ? 1e9 : m.start && m.l < 15 ? 1 : null; } },
    { id: 'cheap', n: 'Cheaper trees', pic: 5501, s: function(m) { return m.set === 'cheap' ? 1e9 : m.start ? 1 : null; } },
    { id: 'herb', n: 'Best trees and herb runs', pic: 207, iron: 1, s: function(m) { return m.set === 'herb' ? 1e9 : m.start ? 1 : null; } },
    { id: 'tithe', n: 'Tithe Farm from 34', pic: 13353, iron: 1, s: function(m) { return m.tithe ? 1e9 : m.l < 34 && m.set === 'all' ? 2 : m.start ? 1 : null; } },
    { id: 'sweat', n: 'Sweat: trees, herbs, Tithe Farm between', pic: 9810, iron: 1, s: function(m) { return m.set === 'sweat' ? 1e9 : m.start ? 1 : null; } }
  ],
  combos: [
    ['Hunter', 'Bird house runs', 'Fossil Island has three hardwood patches and the seaweed patches, so do your bird houses on the same trip.', [99]],
    ['Crafting', 'Giant seaweed', 'Seaweed and sand make molten glass. Two patches take a minute between other things.', [99]],
    ['Herblore', 'Herb runs', 'Growing your own ranarrs and snapdragons cuts most of the cost of potions.', []],
    ['Thieving', 'Master Farmers', 'Ranarr, snapdragon and snape grass seeds. From 38, and never fails from 94 with the hard Ardougne Diary.', []],
    ['Combat', 'Hespori', 'A short boss fight every 32 hours for 12,662 Farming XP. Needs 65 Farming and a hespori seed from contracts.', [229]],
    ['Any skill', 'Farming contracts', 'Grow what Guildmaster Jane asks for and she pays in seeds. Easy from 45, medium from 65, hard from 85.', [103]]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [7409, '10% more herbs. Works from your inventory', 'Fairytale I', 68],
    [13646, '2.5% more Farming XP with all four pieces', '400 Tithe Farm points', 91, "Farmer's outfit"],
    [21483, 'More crops and less disease. Not needed on trees you pay for', 'Supercompost and volcanic ash, or the Grand Exchange', 0],
    [22994, 'Holds up to 10,000 doses of compost in one slot', 'Hespori', 229],
    [13639, 'Carries your seeds in one slot', '250 Tithe Farm points', 91],
    [13226, 'Carries your herbs in one slot. Needs 58 Herblore', '250 Tithe Farm points', 91],
    [9810, '+1 Farming, 5% more herbs and teleports to the Farming Guild', '99 Farming', 0]
  ],
  ironman: [
    'Do the quests first. They take you to 38 and skip the slow early seeds.',
    'Tithe Farm from 34 gives auto-weed, the seed box and the herb sack, and is fast XP early on.',
    'Farming contracts from 65 are the steadiest source of herb and tree seeds.',
    'Bird houses, Wintertodt crates and Master Farmers fill the gaps.',
    'Lobstrosities drop about 120 seaweed spores an hour for giant seaweed.'
  ],
  imNote: '',
  settings: [
    ['trun', 'Tree runs a day', 1, { num: [1, 3] }], ['hrun', 'Herb runs a day', 2, { num: [1, 15] }], ['cap', 'Cheaper trees: most gp per XP', 3, { im: 1, num: [0, 50] }], ['sweat', 'Sweat route: hours played a day', 8, { num: [1, 20] }], ['suit', "Farmer's outfit", false],
    ['sec', 'Seconds a patch', 30, { num: [10, 300], at: 'runs' }], ['hp', 'Herb patches', 7, { num: [1, 10], at: 'runs' }], ['hy', 'Herbs from each patch', 8, { num: [3, 15], at: 'runs' }],
    ['varl', 'Varlamore patches', true, { at: 'runs' }], ['fos', 'Fossil Island patches', true, { at: 'runs' }], ['lle', 'Lletya fruit tree', true, { at: 'runs' }], ['sail', 'Patches by boat', false, { at: 'runs' }], ['prif', 'Crystal tree', false, { at: 'runs' }]
  ],
  sources: [['Farming training', 'Farming_training'], ['Farming', 'Farming'], ['Ironman Farming', 'Ironman_Guide/Farming'], ['Tree patch', 'Tree_patch'], ['Fruit tree patch', 'Fruit_tree_patch'], ['Hardwood tree patch', 'Hardwood_tree_patch'], ['Special patch', 'Special_patch'], ['Seeds', 'Seeds'], ['Herb patch', 'Herb_patch'], ['Farming ranarr weed', 'Money_making_guide/Farming_ranarr_weed'], ['Tithe Farm', 'Tithe_Farm'], ['Giant seaweed', 'Giant_seaweed'], ['Hespori', 'Hespori']],
  groupLabel: 'Kind', kindLabel: 'Level', makeLabel: 'Plant or grow this many',
  methodNote: 'XP and gp a day use the patches and runs you set. XP/hr is while you are actually planting. Tree costs include the sapling, the payment and 200 gp to clear the old tree (2,000 for a redwood). Fruit isn\'t counted.',
  places: ['Tree patches', 'Fruit tree patches', 'Hardwood patches', 'Special patches', 'Herb patches', 'Fossil Island', 'Hosidius', 'Your house', 'Farming Guild'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  tree: function(id) { return this.trees.find(function(t) { return t[5] === +id; }); },
  byName: function(n) { var g = this; return g.trees.find(function(t) { return t[1] + ' tree' === n; }) || g.herbs.find(function(h) { return g.items[h[1]][0] === n; }); },
  group: function(n) { var t = this.byName(n); return !t ? 'Other crops' : typeof t[0] === 'string' ? this.kindNames[t[0]] : 'Herbs'; },
  kind: function(n) { var t = this.byName(n), l = !t ? 1 : typeof t[0] === 'string' ? t[2] : t[0]; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function(n) { return /^Grimy/.test(n) ? 'Leaf' : 'Parts'; },
  // How many patches of a kind you can use at a level
  patches: function(kind, l, o) {
    var v = o.varl ? 1 : 0, b = o.sail ? 1 : 0;
    return { tree: 5 + v + (l >= 65), fruit: 4 + v + (o.lle ? 1 : 0) + (l >= 85), hard: (o.fos ? 3 : 0) + v + b, calq: 1 + v + b, cela: 1, redw: 1, crys: o.prif ? 1 : 0 }[kind];
  },
  // Runs a day. A tree run can't come round faster than the trees grow.
  runs: function(t, o) { return t[0] === 'tree' ? Math.min(+o.trun || 1, Math.floor(1440 / t[4])) : 1 / Math.ceil(t[4] / 1440); },
  fee: function(t) { return t[0] === 'redw' ? 2000 : 200; },
  cost: function(t, o) { return o.price(t[5]) + t[7] * (t[6] ? o.price(t[6]) : 0) + this.fee(t) - (t[0] === 'cela' ? 9 * o.price(22935) * .98 : 0); },
  xp: function(t, o) { return (t[3] + (t[0] === 'cela' ? 9 * 23.5 : 0)) * (o.suit ? 1.025 : 1); },   // celastrus: about 9 bark a tree with ultracompost
  // The tree to plant in each kind of patch at a level. cap: the most gp per XP you'll pay, or null for the best XP
  best: function(o, l, cap) {
    var g = this;
    return ['tree', 'fruit', 'hard', 'calq', 'cela', 'redw', 'crys'].map(function(k) {
      var c = g.trees.filter(function(t) { return t[0] === k && t[2] <= l; }); if (!c.length || !g.patches(k, l, o)) return null;
      if (cap == null) return c[c.length - 1];
      var ok = c.filter(function(t) { return g.cost(t, o) / g.xp(t, o) <= cap; });
      return ok.length ? ok[ok.length - 1] : k === 'tree' || k === 'fruit' ? c.slice().sort(function(a, b) { return g.cost(a, o) / g.xp(a, o) - g.cost(b, o) / g.xp(b, o); })[0] : null;
    }).filter(Boolean);
  },
  // Best-paid herb at a level
  bestHerb: function(o, l) {
    var g = this;
    return g.herbs.filter(function(h) { return h[0] <= l; }).sort(function(a, b) { return worth(b) - worth(a); })[0];
    function worth(h) { return o.ironman ? h[0] : o.hy * o.price(h[1]) * .98 - o.price(h[2]); }
  },

  recipes: function(o) {
    var g = this;
    return g.trees.map(function(t) {
      var h = t[4] / 60;
      return { id: t[5], n: t[1] + ' tree', l: t[2], xa: g.xp(t, o), made: 1, used: 1, extra: g.fee(t), mats: [[t[5], 1]].concat(t[6] ? [[t[6], t[7]]] : []), note: 'Grows in ' + (h < 48 ? Math.floor(h) + ' hours' + (t[4] % 60 ? ' ' + t[4] % 60 + ' minutes' : '') : (Math.round(h / 2.4) / 10) + ' days') + '.' + (t[0] === 'cela' ? ' Also gives about 9 celastrus bark, which isn\'t taken off the cost here.' : t[0] === 'crys' ? ' Crystal acorns can\'t be bought.' : '') };
    }).concat(g.herbs.map(function(h) { return { id: h[1], l: h[0], xa: (h[3] + o.hy * h[4]) * (o.suit ? 1.025 : 1), made: +o.hy, mats: [[h[2], 1], [21483, 1]], note: 'Uses ' + o.hy + ' herbs a patch with ultracompost, which you can change under Your daily runs. Grows in 80 minutes.' }; }));
  },
  // Training methods: see skill_smithing.js for what each field means. day: hours of play a day
  methods: function(o) {
    var g = this, out = [], im = o.ironman, L = o.level, hr = 3600 / Math.max(10, +o.sec || 30), suit = o.suit ? 1.025 : 1;
    var where = { tree: 'Tree patches', fruit: 'Fruit tree patches', hard: 'Hardwood patches' };
    // One kind of tree in every patch that takes it
    g.trees.forEach(function(t) {
      var n = g.patches(t[0], Math.max(L, t[2]), o); if (!n) return;
      var r = g.runs(t, o), x = g.xp(t, o);
      out.push({ n: t[1] + ' trees', main: t[5], group: g.kindNames[t[0]], p: where[t[0]] || 'Special patches', sub: n + (n === 1 ? ' patch' : ' patches'), l: t[2], x: x * hr, xa: x, day: r * n / hr, e: 1, own: im, count: 1, extra: g.fee(t), mats: t[6] ? [[t[5], 1], [t[6], t[7]]] : [], out: t[0] === 'cela' ? [[22935, 9]] : [], tip: '' });
    });
    g.herbs.forEach(function(h) {
      var x = (h[3] + o.hy * h[4]) * suit;
      out.push({ n: g.items[h[1]][0], main: h[1], group: 'Herbs', p: 'Herb patches', sub: o.hp + ' patches', l: h[0], x: x * hr, xa: x, day: o.hrun * o.hp / hr, e: 2, own: im, mats: [[h[2], 1], [21483, 1]], out: [[h[1], +o.hy]], tip: '' });
    });
    if (o.fos) {
      // The wiki gives an average of 8 to 38 a patch, depending on level
      var sw = 8 + 30 * (Math.max(23, L) - 23) / 76, sx = (19 + 21 * sw) * suit;
      out.push({ n: 'Giant seaweed', main: 21504, group: 'Other crops', p: 'Fossil Island', sub: '2 patches', l: 23, x: sx * hr, xa: sx, day: o.hrun * 2 / hr, e: 2, own: im, mats: [[21490, 1], [21483, 1]], out: [[21504, sw]], tip: '' });
    }
    out.push({ n: 'Hespori', main: 22875, group: 'Other crops', p: 'Farming Guild', l: 65, x: 12662 * suit * 20, xa: 12662 * suit, day: .5 / 20, e: 2, own: im, gx: 1e-9, count: 1, mats: [], out: [], tip: 'Every 32 hours. Loot isn\'t counted.' });
    // 78 bagged plants for 78,000 gp takes you from 1 to 15 on the wiki. The pace is our estimate
    out.push({ n: 'Bagged plants', main: 8431, group: 'Other crops', p: 'Your house', l: 1, start: 1, x: 31 * 600, xa: 31, day: 1, e: 2, own: im, count: 1, coins: im ? 0 : -1000, mats: [], out: [], tip: 'Buy bagged plant 1 from the Garden Supplier in Falador Park for 1,000 gp. Only worth it to 15.' });
    // The wiki says 90,000 to 100,000 from 74. The lower two are scaled from XP for a full sack
    out.push({ n: 'Tithe Farm', main: 13353, group: 'Other crops', p: 'Hosidius', l: 34, tithe: 1, vague: 1, x: (L >= 74 ? 95000 : L >= 54 ? 58000 : 25000) * suit, xa: 1, day: 2, e: 3, own: im, gx: 1e-9, mats: [], out: [], tip: 'Counted as 2 hours a day. You can play it for as long as you like.' });
    // A day's runs put together, for the routes
    // grind: hours played a day. Herbs go in every 80 minutes and the Tithe Farm fills the rest
    function set(id, trees, herb, grind) {
      var x = 0, play, runs = grind ? Math.floor(grind * 60 / 80) + 1 : o.hrun, mats = {}, n = 0, extra = 0, outs = [], names;
      trees.forEach(function(t) { var c = g.patches(t[0], L, o) * g.runs(t, o); x += c * g.xp(t, o); n += c; extra += c * g.fee(t); if (t[6]) { add(t[5], c); add(t[6], c * t[7]); } if (t[0] === 'cela') outs.push([22935, 9 * c]); });
      names = trees.map(function(t) { return t[1].toLowerCase(); });
      if (herb) { var c = runs * o.hp; x += c * (herb[3] + o.hy * herb[4]) * suit; n += c; add(herb[2], c); add(21483, c); outs.push([herb[1], c * o.hy]); names.push(g.items[herb[1]][0].replace('Grimy ', '')); }
      if (!x) return;
      play = n / hr;
      if (grind && L >= 34 && grind > play) { x += (grind - play) * (L >= 74 ? 95000 : L >= 54 ? 58000 : 25000) * suit; names.push('Tithe Farm'); play = grind; }
      function add(i, q) { mats[i] = (mats[i] || 0) + q; }
      names[0] = names[0].charAt(0).toUpperCase() + names[0].slice(1);
      out.push({ n: names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0], main: trees.length ? trees[0][5] : herb[1], group: trees.length ? 'Trees' : 'Herbs', p: Math.round(n * 10) / 10 + ' patches a day', set: id, hide: 1, l: 1, x: x / play, xa: 1, vague: 1, day: play, e: grind ? 3 : 1, own: im, extra: extra / x, mats: Object.keys(mats).map(function(i) { return [+i, mats[i] / x]; }), out: outs.map(function(q) { return [q[0], q[1] / x]; }), tip: '' });
    }
    if (L >= 15) { set('all', g.best(o, L, null)); set('cheap', g.best(o, L, +o.cap)); }
    if (L >= 9) set('sweat', L >= 15 ? g.best(o, L, null) : [], g.bestHerb(o, L), Math.max(1, +o.sweat || 8));
    if (L >= 9) set('herb', L >= 15 ? g.best(o, L, null) : [], g.bestHerb(o, L));
    return out;
  },

  extra: [{
    id: 'runs', title: 'Your daily runs', noun: 'patches', intro: 'What to plant today, using the best XP for your level. If you haven\'t loaded a player, it shows level 75. Set your patches and pace here and the routes above follow. The wiki\'s fastest run is about 23 seconds a patch.',
    head: [['Plant'], ['Patches', 'r'], ['Grows in', 'r'], ['How often', 'r'], ['XP a day', 'r'], ['gp a day', 'r'], ['Minutes a day', 'r']],
    rows: function(o) {
      var g = this, l = o.level >= 9 ? o.level : 75, sec = Math.max(10, +o.sec || 30), tot = [0, 0, 0], N = function(x) { return Math.round(x).toLocaleString('en-GB'); };
      function row(id, n, lv, p, grow, often, x, c) { var m = p * often * sec / 60; tot[0] += x; tot[1] += c; tot[2] += m; return { id: id, n: n, l: lv, c: [p, grow, often >= 1 ? often + ' a day' : 'every ' + Math.round(1 / often) + ' days', N(x), o.ironman ? '' : (c < 0 ? '−' : '+') + N(Math.abs(c)), m.toFixed(1)] }; }
      var out = l >= 15 ? g.best(o, l, null).map(function(t) { var p = g.patches(t[0], l, o), r = g.runs(t, o); return row(t[5], t[1] + ' trees', t[2], p, time(t[4]), r, p * r * g.xp(t, o), -p * r * g.cost(t, o)); }) : [];
      var h = g.bestHerb(o, l), hc = o.hp * o.hrun;
      out.push(row(h[1], 'Herbs: ' + g.items[h[1]][0].replace('Grimy ', ''), h[0], +o.hp, '1h 20m', +o.hrun, hc * (h[3] + o.hy * h[4]) * (o.suit ? 1.025 : 1), hc * (o.hy * o.price(h[1]) * .98 - o.price(h[2]) - o.price(21483))));
      out.push({ id: 9810, n: 'Everything together', l: l, c: ['', '', '', N(tot[0]), o.ironman ? '' : (tot[1] < 0 ? '−' : '+') + N(Math.abs(tot[1])), tot[2].toFixed(1)] });
      return out;
      function time(m) { var h = m / 60; return h >= 48 ? Math.round(h / 2.4) / 10 + ' days' : Math.floor(h) + 'h' + (m % 60 ? ' ' + m % 60 + 'm' : ''); }
    }
  }, {
    id: 'trees', title: 'Every tree compared', noun: 'trees', intro: 'XP is for planting and checking. The cost covers the sapling, the farmer and clearing the patch.',
    head: [['Tree'], ['Grows in', 'r'], ['XP', 'r'], ['Farmer wants', 'r'], ['Cost', 'r'], ['gp per XP', 'r']],
    rows: function(o) {
      var g = this;
      return g.trees.slice().sort(function(a, b) { return a[2] - b[2]; }).map(function(t) {
        var h = t[4] / 60, c = g.cost(t, o), x = g.xp(t, o), im = o.ironman || t[0] === 'crys';
        return { id: t[5], n: t[1], l: t[2], no: t[2] > o.level, c: [h >= 48 ? Math.round(h / 2.4) / 10 + ' days' : Math.floor(h) + 'h' + (t[4] % 60 ? ' ' + t[4] % 60 + 'm' : ''), Math.round(x).toLocaleString('en-GB'), t[6] ? t[7] + ' × ' + g.items[t[6]][0].toLowerCase() : 'Nothing', im ? '' : (c < 0 ? '+' : '') + Math.round(Math.abs(c)).toLocaleString('en-GB'), im ? '' : (c < 0 ? '+' : '') + Math.abs(c / x).toFixed(1)] };
      });
    }
  }]
};
