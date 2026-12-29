// ============================================================
// skill_hunter.js — ProgressScape
// Hunter guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per catch: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Hunter training, Ironman Guide/Hunter,
// Bird house trapping, Drift net fishing, and the antelope and pyre fox money making guides), checked December 2026.
// Item ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Hunter',
  curved: 1,       // you catch more as you level, so rates are worked out level by level
  example: 10034,  // creature the calculator opens on: red chinchompa
  intro: function(r) {
    var f = r.of('fast'), c = r.of('chin'), a = r.of('afk'), g = r.of('gp');
    return 'Quests get you to level ' + r.quest + '. Start bird house runs as soon as you can: they take under 90 seconds and add up between other things. The fastest route is mostly ' + f.main.join(' and ') + ' and takes about ' + f.hours + '. Red chinchompas from 63 take ' + c.hours + ' and make ' + c.cost + ' gp at today\'s prices. Low-effort hunting takes ' + a.hours + '. The best-paid route makes ' + g.cost + ' in ' + g.hours + '.';
  },
  facts: [['Type', 'Gathering'], ['Members only', 'Yes'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Key levels', '5 bird houses, 63 red chins, 72 Expert rumours, 80 herbiboar']],
  // Pictures of the thing itself, where the item it gives would be misleading. = means the wiki's picture is already small
  shots: { "Crimson swift": "Crimson swift", "Golden warbler": "Golden warbler", "Copper longtail": "Copper longtail", "Cerulean twitch": "Cerulean twitch", "Tropical wagtail": "Tropical wagtail", "Feldip weasel": "Feldip weasel", "Feldip weasels": "Feldip weasel", "Desert devil": "Desert devil", "Spined larupia": "Spined larupia", "Embertailed jerboa": "Embertailed jerboa", "Embertailed jerboas": "Embertailed jerboa", "Horned graahk": "Horned graahk", "Razor-backed kebbit": "Razor-backed kebbit", "Razor-backed kebbits": "Razor-backed kebbit", "Sabre-toothed kyatt": "Sabre-toothed kyatt", "Spotted kebbit": "Spotted kebbit", "Spotted kebbits": "Spotted kebbit", "Dark kebbit": "Dark kebbit", "Dark kebbits": "Dark kebbit", "Dashing kebbit": "Dashing kebbit", "Dashing kebbits": "Dashing kebbit", "Pyre fox": "Pyre fox", "Pyre foxes": "Pyre fox", "Sunlight antelope": "Sunlight antelope", "Sunlight antelopes": "Sunlight antelope", "Moonlight antelope": "Moonlight antelope", "Moonlight antelopes": "Moonlight antelope", "Maniacal monkey": "Maniacal monkey", "Maniacal monkeys": "Maniacal monkey", "Herbiboar": "Herbiboar", "Bird snares": "=Bird snare", "Ruby harvests and birds": "Ruby harvest", "Sapphire glacialis": "Sapphire glacialis" },
  tints: { 'Birds': '#8fa35a', 'Tracking': '#a8743c', 'Butterflies and implings': '#8a62b8', 'Salamanders': '#4f9d6b', 'Box traps': '#c0563f', 'Falconry': '#c98a45', 'Pitfalls': '#9a4a33', 'Crabs': '#4a7fb0', 'Other traps': '#4f9db5', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"207":["Grimy ranarr weed",4853,0,11000],"5075":["Bird nest",3383,0,11000,"Bird nest (empty)"],"10008":["Box trap",41,0,250],"10012":["Butterfly jar",47,0,13000],"10033":["Chinchompa",1011,0,7000],"10034":["Red chinchompa",1520,0,7000],"10043":["Larupia top",298,0,150],"10087":["Stripy feather",22,0,8000],"10088":["Red feather",22,0,8000],"10089":["Blue feather",42,0,8000],"10090":["Yellow feather",86,0,8000],"10091":["Orange feather",15,0,8000],"10095":["Larupia fur",902,0,10000],"10099":["Graahk fur",788,0,10000],"10103":["Kyatt fur",446,0,10000],"10109":["Kebbit teeth",235,0,10000],"10115":["Dark kebbit fur",55,0,10000],"10119":["Feldip weasel fur",579,0,10000],"10123":["Desert devil fur",493,0,10000],"10125":["Spotted kebbit fur",52,0,10000],"10127":["Dashing kebbit fur",112,0,10000],"10146":["Orange salamander",138,0,125],"10147":["Red salamander",50,0,125],"10148":["Black salamander",276,0,125],"10149":["Swamp lizard",115,0,125],"11250":["Nature impling jar",6255,0,18000],"11252":["Magpie impling jar",24788,0,18000],"11254":["Ninja impling jar",44650,0,18000],"11256":["Dragon impling jar",399299,0,18000],"11959":["Black chinchompa",3882,0,11000],"12625":["Stamina potion(4)",2555,0,2000],"19610":["Monkey tail",368917,0,8],"21512":["Bird house",422,0,250],"21515":["Oak bird house",366,0,250],"21518":["Willow bird house",404,0,250],"21521":["Teak bird house",1112,0,250],"21555":["Numulite",39,0,30000,"Numulite 1"],"21652":["Drift net",2422,0,600],"22192":["Maple bird house",766,0,250],"22195":["Mahogany bird house",676,0,250],"22198":["Yew bird house",806,0,250],"22201":["Magic bird house",1663,0,250],"22204":["Redwood bird house",2782,0,250],"22820":["Molch pearl",0,0,0,"Molch pearl 1"],"28834":["Tecu salamander",178616,0,125],"28872":["Sunlight antler bolts",113,0,11000,"Sunlight antler bolts 1"],"28878":["Moonlight antler bolts",120,0,11000,"Moonlight antler bolts 1"],"28893":["Moonlight moth",1067,0,125,"Moonlight moth (item)"],"28924":["Sunfire splinters",206,0,30000,"Sunfire splinters 1"],"29110":["Raw pyre fox",880,0,13000],"29113":["Raw moonlight antelope",1344,0,13000],"29116":["Raw sunlight antelope",1307,0,13000],"29163":["Fox fur",2488,0,0],"29166":["Jerboa tail",219,0,18000],"29174":["Moonlight antelope fur",170,0,18000],"29177":["Sunlight antelope fur",3470,0,0],"29248":["Hunters' loot sack (master)",0,0,0],"29263":["Guild hunter headwear",0,0,0],"31671":["Red crab",156,0,0],"31677":["Rainbow crab",1989,0,0,"Rainbow crab (1)"],"33651":["Stymphike feather",53,0,0]},
  // [level, name, xp, picture, item sold (0 = none), kind]
  catches: [
    [1,"Crimson swift",34,10088,10088,"Birds"],
    [5,"Golden warbler",47,10090,10090,"Birds"],
    [7,"Feldip weasel",48,10119,10119,"Tracking"],
    [9,"Copper longtail",61,10091,10091,"Birds"],
    [11,"Cerulean twitch",64.5,10089,10089,"Birds"],
    [13,"Desert devil",66,10123,10123,"Tracking"],
    [19,"Tropical wagtail",95,10087,10087,"Birds"],
    [21,"Red crab",64,31671,31671,"Crabs"],
    [29,"Swamp lizard",152,10149,10149,"Salamanders"],
    [31,"Spined larupia",180,10095,10095,"Pitfalls"],
    [39,"Embertailed jerboa",137,29166,29166,"Box traps"],
    [41,"Horned graahk",240,10099,10099,"Pitfalls"],
    [43,"Spotted kebbit",104,10125,10125,"Falconry"],
    [47,"Orange salamander",224,10146,10146,"Salamanders"],
    [49,"Razor-backed kebbit",348.5,10109,0,"Tracking"],
    [53,"Chinchompa",198.4,10033,10033,"Box traps"],
    [55,"Sabre-toothed kyatt",300,10103,10103,"Pitfalls"],
    [57,"Dark kebbit",132,10115,10115,"Falconry"],
    [57,"Pyre fox",222,29163,29163,"Box traps"],
    [58,"Nature impling",34,11250,11250,"Butterflies and implings"],
    [59,"Red salamander",272,10147,10147,"Salamanders"],
    [60,"Maniacal monkey",1000,19610,0,"Other traps"],
    [63,"Red chinchompa",265,10034,10034,"Box traps"],
    [65,"Magpie impling",44,11252,11252,"Butterflies and implings"],
    [67,"Black salamander",319.5,10148,10148,"Salamanders"],
    [69,"Dashing kebbit",156,10127,10127,"Falconry"],
    [72,"Sunlight antelope",380,29177,29177,"Pitfalls"],
    [73,"Black chinchompa",315,11959,11959,"Box traps"],
    [74,"Ninja impling",52,11254,11254,"Butterflies and implings"],
    [75,"Moonlight moth",84,28893,28893,"Butterflies and implings"],
    [77,"Rainbow crab",216,31677,0,"Crabs"],
    [79,"Tecu salamander",344,28834,28834,"Salamanders"],
    [83,"Dragon impling",65,11256,11256,"Butterflies and implings"],
    [91,"Moonlight antelope",450,29174,29174,"Pitfalls"]
  ],
  // [name, Hunter level, xp each, Crafting level, item]
  houses: [['Regular', 5, 112, 5, 21512], ['Oak', 14, 168, 15, 21515], ['Willow', 24, 224, 25, 21518], ['Teak', 34, 280, 35, 21521], ['Maple', 44, 369, 45, 22192], ['Mahogany', 49, 480, 50, 22195], ['Yew', 59, 612, 60, 22198], ['Magic', 74, 969, 75, 22201], ['Redwood', 89, 1200, 90, 22204]],
  // XP an hour by level, from the wiki. Levels in between are worked out in a straight line.
  rates: {
    jerboa: [[39, 50000]], lizard: [[29, 20000], [37, 28000], [40, 42500]],
    spotted: [[43, 60000], [57, 80000]], dark: [[57, 75000], [69, 80000]], dashing: [[69, 85000], [99, 95000]],
    razor: [[49, 115000]],   // the wiki gives 100,000 without stamina potions and up to 130,000 with
    orange: [[47, 40000], [59, 50000]], necro: [[47, 56500], [60, 95000], [80, 145000]],
    red: [[59, 57500], [60, 82500], [67, 102500]], black: [[67, 102500], [73, 112500], [79, 140000], [80, 150000]],
    monkey: [[60, 51000], [65, 59000], [70, 66000], [75, 74000], [80, 82000], [85, 89000], [90, 96000], [95, 104000], [99, 110000]],
    chin3: [[63, 85000], [70, 100000], [80, 163000], [90, 193000], [99, 220000]], chin: [[63, 61000], [70, 72000], [80, 115000], [90, 136000], [99, 155000]],
    bchin: [[73, 145000], [80, 167000], [90, 197000], [99, 225000]],
    rumour: [[72, 160000], [91, 195000], [99, 250000]],
    herbi: [[80, 137000], [85, 147000], [90, 157000], [95, 166000], [99, 171000]],
    drift: [[44, 60145], [50, 71875], [55, 82225], [60, 93150], [65, 104650], [70, 116725]],
    driftgp: [[47, 292], [50, 428], [60, 640], [70, 1232], [80, 1569], [90, 2295]],   // average loot in a full net
    aerial: [[35, 25000], [99, 80000]]
  },
  // [progression entry id, xp, Hunter level needed, 1 = needs high levels in other skills]
  quests: [[13, 1000, 1], [490, 1000, 1], [32, 1000, 1], [162, 1500, 12], [262, 5000, 20, 1], [226, 2500, 27], [343, 4000, 36, 1], [238, 4500, 46], [331, 15000, 52], [361, 40000, 56], [345, 50000, 60], [364, 50000, 62], [373, 40000, 70]],
  earlyQuests: 50,
  minStep: .3,   // hours: shorter stretches stay on the previous method
  routeNote: 'Bird house runs aren\'t in these routes, because you can only do one every 50 minutes. The profit route leaves out the Wilderness.',
  // Ways to train. money: skip things that are rarely traded. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 29248, iron: 1, s: function(m) { return m.tick || m.wild ? null : m.x; } },
    { id: 'chin', n: 'Red chinchompas from 63', pic: 10034, iron: 1, s: function(m) { return m.chin ? 1e9 : m.l < 63 && !m.tick ? m.x : null; } },
    { id: 'black', n: 'Black chinchompas from 73', pic: 11959, iron: 1, s: function(m) { return m.bchin ? 1e9 : m.l < 73 && !m.tick && !m.wild ? m.x : null; } },
    { id: 'afk', n: 'Low effort from 60', pic: 19610, iron: 1, s: function(m) { return m.e === 1 ? 1e9 + m.x : m.l < 60 && !m.tick ? m.x : null; } },
    { id: 'gp', n: 'Most profit', money: 1, pic: 29177, s: function(m) { return m.tick || m.unsure || m.wild ? null : m.x >= 25000 ? Math.max(1, m.real + 3000) : m.x / 1e6; } }
  ],
  combos: [
    ['Fishing', 'Drift nets', 'At 70 in both skills, drift nets give about 88,500 Fishing XP an hour on top of 117,000 Hunter XP.', [99]],
    ['Fishing', 'Aerial fishing', 'Trains both skills. Needs 43 Fishing.', []],
    ['Herblore', 'Herbiboar', 'Gives herbs and about 3,300 Herblore XP an hour. Needs 31 Herblore, and higher levels get better herbs.', [99]],
    ['Ranged', 'Chinchompas', 'Red and black chinchompas are the fastest Ranged training. Catching your own saves a lot of gp.', [226]],
    ['Farming', 'Bird house nests', 'Seed nests are a steady source of tree and herb seeds.', [99]],
    ['Prayer', 'Moonlight antelopes', 'Every antelope drops big bones. A bonecrusher buries them for you.', [12]]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [29263, 'Guarantees the rare part of a rumour after 28 catches instead of 30', 'Hunters\' Rumours', 335, 'Guild hunter outfit'],
    [10043, 'Helps you catch the animal it is made from', 'Hunter outfits from the fur shops', 0, 'Camouflage outfits'],
    [12625, 'Nearly every fast method involves a lot of running', 'Grand Exchange', 0]
  ],
  ironman: [
    'Do the Natural History Quiz first: it takes you from 1 to 9 in a few minutes.',
    'Bird houses from Bone Voyage onward are the best XP for your time, and give nests and seeds.',
    'Use the bird houses until about 80, then catch red chinchompas for Ranged.',
    'Rumours from 46 give loot sacks and variety.',
    'Herbiboar from 80 is a good source of herbs. Bring stamina potions and a herb sack.'
  ],
  imNote: '',
  settings: [['houses', 'Bird house runs a day', 3, { num: [1, 28], at: 'houses' }]],
  sources: [['Hunter training', 'Hunter_training'], ['Hunter', 'Hunter'], ['Ironman Hunter', 'Ironman_Guide/Hunter'], ['Bird house trapping', 'Bird_house_trapping'], ['Hunters\' Rumours', "Hunters'_Rumours"], ['Herbiboar', 'Herbiboar'], ['Hunting sunlight antelopes', 'Money_making_guide/Hunting_sunlight_antelopes'], ['Hunting pyre foxes', 'Money_making_guide/Hunting_pyre_foxes'], ['Hunting moonlight antelopes', 'Money_making_guide/Hunting_moonlight_antelopes'], ['Drift net fishing', 'Drift_net_fishing']],
  groupLabel: 'Kind', kindLabel: 'Level', makeLabel: 'Catch this many',
  methodNote: 'Rates are for your level, or the level a method opens if you are below it. Loot from rumours, razor-backed kebbits, monkeys and aerial fishing isn\'t counted. Herbiboar and rainbow crab profits are the wiki\'s figures, not live.',
  places: ['Feldip Hills', 'Piscatoris', 'Canifis swamp', 'Desert', 'Ourania', 'Varlamore', 'Fossil Island', 'Ape Atoll', 'Lake Molch', 'Wilderness', 'Vampyrium', 'By boat'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  find: function(n) { return this.catches.find(function(c) { return c[1] === n; }); },
  group: function(n) { var c = this.find(n); return c ? c[5] : 'Other'; },
  kind: function(n) { var c = this.find(n), l = c ? c[0] : 1; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function() { return 'Parts'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },

  pace: function(c) { return c.id === 10033 ? [225, 0] : 0; },   // grey chinchompas, from the wiki's money making guide
  xpPace: 1,   // the calculator's time comes from each method's XP rate
  recipes: function() {
    var g = this;
    return g.catches.map(function(c) {
      var it = g.items[c[3]], n = it[0];
      return { id: c[3], n: c[1], l: c[0], xa: c[2], made: 1, gather: 1, mats: [], note: c[4] ? (n.toLowerCase() === c[1].toLowerCase() ? '' : 'Worth is for the ' + n.toLowerCase() + ' only.') : '' };
    });
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, R = g.rates, out = [], im = o.ironman, L = o.level;
    function lv(l) { return Math.max(o.level, l); }
    // Measured in XP. t: rate table. out and mats are for each point of XP
    function add(m, t) { m.x = g.at(t, lv(m.l)); m.xa = 1; m.vague = 1; m.mats = m.mats || []; m.out = im ? [] : m.out || []; m.own = im; if (!m.mats.length && !m.out.length && !m.coins && m.gfix == null) m.gx = 1e-9; out.push(m); }
    // Something caught one at a time and sold. xp each, item id
    function sold(m, t, xp, id) { m.out = [[id, 1 / xp]]; add(m, t); }
    add({ n: 'Bird snares', main: 10088, group: 'Birds', p: 'Feldip Hills', l: 1, e: 2, tip: 'Only needed if you skip the quests. The rate is our estimate.' }, [[1, 5000]]);
    add({ n: 'Feldip weasels', main: 10119, group: 'Tracking', p: 'Feldip Hills', l: 9, e: 2, tip: '' }, [[9, 13000]]);
    add({ n: 'Ruby harvests and birds', main: 10091, group: 'Birds', p: 'Piscatoris', l: 15, e: 2, tip: 'Catch butterflies while two bird snares fill.' }, [[15, 20000]]);
    add({ n: 'Red crabs', main: 31671, group: 'Crabs', p: 'By boat', l: 21, e: 2, tip: 'Needs part of the Pandemonium quest and 10 Construction.' }, [[21, 31000]]);
    add({ n: 'Sapphire glacialis', main: 10012, group: 'Butterflies and implings', p: 'Piscatoris', l: 25, e: 2, tip: 'Near Rellekka, with a butterfly net.' }, [[25, 28500]]);
    add({ n: 'Swamp lizards', main: 10149, group: 'Salamanders', p: 'Canifis swamp', l: 29, e: 2, tip: 'Three traps from 40.' }, R.lizard);
    add({ n: 'Embertailed jerboas', main: 29166, group: 'Box traps', p: 'Varlamore', l: 39, e: 2, out: [[29166, 1 / 137]], tip: 'Three box traps at the Locus Oasis. Keep the tails for pyre foxes. Needs Eagles\' Peak started.' }, R.jerboa);
    add({ n: 'Aerial fishing', main: 22820, group: 'Other traps', p: 'Lake Molch', l: 35, e: 3, tip: 'Needs 43 Fishing, and trains it too.' }, R.aerial);
    var hv = g.at(R.driftgp, Math.max(L, 47)) / 10, dx = g.at(R.drift, lv(44)) / 1150;
    out.push({ n: 'Drift net fishing', main: 21652, group: 'Other traps', p: 'Fossil Island', l: 44, x: dx * 1150, xa: dx, count: 1, vague: 1, e: 2, own: im, mats: [[21652, .1], [21555, .5]], out: [], coins: hv, tip: 'Needs 47 Fishing and Bone Voyage, and trains Fishing too. Assumes your Fishing keeps pace.' });
    sold({ n: 'Spotted kebbits', main: 10125, group: 'Falconry', p: 'Piscatoris', l: 43, e: 3, tip: 'Rent a falcon for 500 gp.' }, R.spotted, 104, 10125);
    add({ n: 'Orange salamanders', main: 10146, group: 'Salamanders', p: 'Desert', l: 47, e: 3, tip: 'Uzer. Bring waterskins.' }, R.orange);
    add({ n: 'Orange salamanders, Necropolis', main: 10146, group: 'Salamanders', p: 'Desert', l: 47, e: 3, tip: 'Needs Beneath Cursed Sands and 62 Agility. Much faster than Uzer.' }, R.necro);
    add({ n: 'Razor-backed kebbits', main: 10109, group: 'Tracking', p: 'Piscatoris', l: 49, e: 3, tip: 'Bring stamina potions. The wiki gives 100,000 without them and up to 130,000 with.' }, R.razor);
    sold({ n: 'Dark kebbits', main: 10115, group: 'Falconry', p: 'Piscatoris', l: 57, e: 3, tip: 'Rent a falcon for 500 gp.' }, R.dark, 132, 10115);
    // 350 foxes an hour, one jerboa tail each
    add({ n: 'Pyre foxes', main: 29163, group: 'Box traps', p: 'Varlamore', l: 57, e: 2, mats: [[29166, 1 / 222]], out: [[29163, 1 / 222], [29110, 1 / 222]], tip: 'About 350 an hour, baited with jerboa tails. Needs Children of the Sun.' }, [[57, 77700]]);
    add({ n: 'Red salamanders', main: 10147, group: 'Salamanders', p: 'Ourania', l: 59, e: 3, tip: 'Four traps from 60.' }, R.red);
    add({ n: 'Maniacal monkeys', main: 19610, group: 'Other traps', p: 'Ape Atoll', l: 60, e: 1, tip: 'About one click every 25 to 30 seconds. Needs Monkey Madness II.' }, R.monkey);
    sold({ n: 'Red chinchompas', main: 10034, group: 'Box traps', p: 'Feldip Hills', l: 63, e: 2, chin: 1, tip: 'Needs Eagles\' Peak started. A fifth trap opens at 80.' }, R.chin, 265, 10034);
    sold({ n: 'Red chinchompas, 3-tick', main: 10034, group: 'Box traps', p: 'Feldip Hills', l: 63, e: 3, tick: 1, tip: 'Needs Eagles\' Peak started. A fifth trap opens at 80.' }, R.chin3, 265, 10034);
    sold({ n: 'Black salamanders', main: 10148, group: 'Salamanders', p: 'Wilderness', l: 67, e: 3, wild: 1, unsure: 1, tip: 'The Bone Yard. Players will attack you.' }, R.black, 319.5, 10148);
    sold({ n: 'Dashing kebbits', main: 10127, group: 'Falconry', p: 'Piscatoris', l: 69, e: 3, tip: 'Rent a falcon for 500 gp.' }, R.dashing, 156, 10127);
    add({ n: "Hunter Guild rumours", main: 29248, group: 'Other traps', p: 'Varlamore', l: 72, e: 3, tip: 'Rumours open at 46, but the wiki only gives rates from 72. Master rumours need 91 and At First Light.' }, R.rumour);
    // 220 an hour: fur, 12 bolts from each antler, meat, 4 splinters
    add({ n: 'Sunlight antelopes', main: 29177, group: 'Pitfalls', p: 'Varlamore', l: 72, e: 3, mats: [[12625, 2.75 / 83600]], out: [[29177, 1 / 380], [28872, 12 / 380], [29116, 1 / 380], [28924, 4 / 380]], tip: 'About 220 an hour. Profit counts making antler bolts, which needs 62 Fletching.' }, [[72, 83600]]);
    sold({ n: 'Black chinchompas', main: 11959, group: 'Box traps', p: 'Wilderness', l: 73, e: 3, wild: 1, bchin: 1, tip: 'Players will attack you. Rates are for playing alone, with no allowance for deaths.' }, R.bchin, 315, 11959);
    sold({ n: 'Moonlight moths', main: 28893, group: 'Butterflies and implings', p: 'Varlamore', l: 75, e: 2, unsure: 1, tip: 'Only about 7,000 are traded a day, so an hour\'s catch is slow to sell. Needs Perilous Moons.' }, [[75, 100000]], 84, 28893);
    add({ n: 'Rainbow crabs', main: 31677, group: 'Crabs', p: 'By boat', l: 77, e: 3, gfix: 712500, tip: 'Five traps. Needs 64 Sailing. With four traps it is about 122,000 XP and 580,000 gp an hour.' }, [[77, 155000]]);
    add({ n: 'Herbiboar', main: 207, group: 'Tracking', p: 'Fossil Island', l: 80, e: 2, gfix: 366426, tip: 'Assumes 66 an hour with stamina potions. Needs 31 Herblore and Bone Voyage. Higher Herblore gives better herbs.' }, R.herbi);
    add({ n: 'Stymphikes', main: 33651, group: 'Other traps', p: 'Vampyrium', l: 82, e: 3, tip: 'This is the wiki\'s highest possible rate. Needs The Blood Moon Rises. Bait and feathers aren\'t counted.' }, [[82, 143175]]);
    add({ n: 'Moonlight antelopes', main: 29174, group: 'Pitfalls', p: 'Varlamore', l: 91, e: 3, mats: [[12625, 2.5 / 90000]], out: [[28878, 12 / 450], [29113, 1 / 450], [29174, 1 / 450]], tip: 'About 200 an hour. Profit counts making antler bolts, which needs 72 Fletching.' }, [[91, 90000]]);
    return out;
  },

  // XP an hour by level for the main methods, then bird houses
  extra: [{
    id: 'rates', title: 'XP an hour as you level', noun: 'methods', intro: 'How each method speeds up with your level.',
    head: [['Method'], ['40', 'r'], ['50', 'r'], ['60', 'r'], ['70', 'r'], ['80', 'r'], ['90', 'r'], ['99', 'r']],
    rows: function(o) {
      var g = this, at = [40, 50, 60, 70, 80, 90, 99], cols = at.map(function(l) { return g.methods(Object.assign({}, o, { level: l })); });
      return cols[6].slice().sort(function(a, b) { return a.l - b.l; }).filter(function(m) { return m.l >= 15; }).map(function(m) {
        return { id: m.main, n: m.n, l: m.l, no: m.l > o.level, c: cols.map(function(c, i) { var e = c.find(function(x) { return x.n === m.n; }); return at[i] < m.l ? '' : Math.round(e.x / 100) / 10 + 'k'; }) };
      });
    }
  }, {
    id: 'houses', title: 'Bird house runs', noun: 'bird houses', intro: 'One run is four houses on Fossil Island. They take about 50 minutes to fill and under 90 seconds to empty and reset. You need Bone Voyage, a log and 10 cheap seeds for each house, and four clockworks, which you get back every time. A redwood run at 99 makes about 52,000 gp from nests.',
    head: [['House'], ['Crafting', 'r'], ['XP a run', 'r'], ['XP a day', 'r'], ['Runs to the next house', 'r'], ['Days', 'r']],
    rows: function(o) {
      var g = this, XP = xpTable(), runs = Math.max(1, +o.houses || 1);
      return g.houses.map(function(h, i) {
        var next = g.houses[i + 1] ? g.houses[i + 1][1] : 99, n = Math.ceil((XP(next) - XP(h[1])) / (h[2] * 4));
        return { id: h[4], n: h[0], l: h[1], no: h[1] > o.level, c: [h[3], (h[2] * 4).toLocaleString('en-GB'), (h[2] * 4 * runs).toLocaleString('en-GB'), n.toLocaleString('en-GB') + (next === 99 ? ' (to 99)' : ''), Math.ceil(n / runs).toLocaleString('en-GB')] };
      });
      // XP needed for a level
      function xpTable() { return function(l) { for (var i = 1, p = 0; i < l; i++) p += Math.floor(i + 300 * Math.pow(2, i / 7)); return Math.floor(p / 4); }; }
    }
  }]
};
