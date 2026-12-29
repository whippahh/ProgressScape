// ============================================================
// skill_sailing.js — ProgressScape
// Sailing guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per salvage, trial and bounty: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Sailing training,
// the three Barracuda Trial pages, and the salvaging, halibut and marlin money making guides), checked December 2026.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Sailing',
  curved: 1,       // better boats and wrecks come with levels, so rates are worked out level by level
  example: 31758,   // what the calculator opens on: Gwenith Glide, Marlin
  intro: function(r) {
    var f = r.of('fast'), c = r.of('cour'), a = r.of('afk'), g = r.of('gp');
    return 'Finish Pandemonium to unlock Sailing. Levels 1 to 55 are slow, and it speeds up a lot after that. The fastest route is mostly ' + f.main.join(' and ') + ' and takes about ' + f.hours + '. Courier tasks take ' + c.hours + '. Letting your crew salvage while you sort takes ' + a.hours + ' and makes ' + a.cost + ' gp. The best-paid route makes ' + g.cost + ' in ' + g.hours + ', but needs high Fishing.';
  },
  facts: [['Type', 'Support'], ['Members only', 'Yes'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Key levels', '30, 55 and 72 trials, 50 sloop, 73 crystal extractor, 78 marlin']],
  tints: { 'Barracuda Trials': '#4a7fb0', 'Port tasks': '#c98a45', 'Salvaging': '#a8743c', 'Trawling': '#4f9db5', 'Bounties': '#c0563f', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"1539":["Steel nails",21,0,13000],"1939":["Swamp tar",4,0,13000],"4819":["Bronze nails",5,0,13000],"4820":["Iron nails",9,0,13000],"4822":["Mithril nails",70,0,13000],"4823":["Adamantite nails",117,0,13000],"4824":["Rune nails",776,0,13000],"8788":["Magic stone",994477,0,11000],"31288":["Sailing cape",0,0,0],"31406":["Dragon nails",7427,0,13000],"31732":["Stormy key",0,0,0],"31734":["Ralph's fabric roll",0,0,0],"31744":["Fetid key",0,0,0],"31745":["Captured wind mote",0,0,0],"31746":["Gurtob's fabric roll",0,0,0],"31756":["Serrated key",0,0,0],"31757":["Heart of Ithell",0,0,0],"31758":["Gwyna's fabric roll",0,0,0],"31811":["Whirlpool surprise",0,0,0],"31823":["Horizon's lure",0,0,0],"31952":["Swift albatross feather",479191,0,5],"31979":["Ironwood repair kit",1968,0,13000],"31985":["Captain's log",0,0,0],"32041":["Wooden hull parts",11,0,100],"32044":["Oak hull parts",648,0,100],"32047":["Teak hull parts",614,0,100],"32050":["Mahogany hull parts",4380,0,100],"32053":["Camphor hull parts",7389,0,100],"32056":["Ironwood hull parts",11735,0,100],"32059":["Rosewood hull parts",14119,0,100],"32062":["Large wooden hull parts",157,0,100],"32065":["Large oak hull parts",4569,0,0],"32068":["Large teak hull parts",5998,0,100],"32071":["Large mahogany hull parts",28378,0,100],"32074":["Large camphor hull parts",41261,0,100],"32077":["Large ironwood hull parts",76923,0,100],"32080":["Large rosewood hull parts",84347,0,100],"32307":["Fine fish offcuts",262,0,8000],"32317":["Raw haddock",130,0,15000],"32325":["Raw yellowfin",577,0,15000],"32333":["Raw halibut",1883,0,15000],"32341":["Raw bluefin",1011,0,15000],"32349":["Raw marlin",3933,0,15000],"32399":["Sailors' amulet",0,0,0],"32809":["Bull shark jaw",0,0,0],"32810":["Hammerhead shark jaw",0,0,0],"32811":["Tiger shark jaw",0,0,0],"32812":["Great white shark jaw",0,0,0],"32813":["Narwhal blubber",0,0,0],"32814":["Orca blubber",0,0,0],"32815":["Pygmy kraken tentacle",0,0,0],"32816":["Spined kraken tentacle",0,0,0],"32817":["Armoured kraken tentacle",0,0,0],"32818":["Vampyre kraken tentacle",0,0,0],"32823":["Tern feather",0,0,0],"32824":["Osprey feather",0,0,0],"32825":["Frigatebird feather",0,0,0],"32826":["Albatross feather",0,0,0],"32838":["Eagle ray skin",0,0,0],"32839":["Butterfly ray skin",0,0,0],"32840":["Stingray skin",0,0,0],"32841":["Manta ray skin",0,0,0],"32846":["Mogre head",0,0,0],"32847":["Small salvage",0,0,0],"32849":["Fishy salvage",0,0,0],"32851":["Barracuda salvage",0,0,0],"32853":["Large salvage",0,0,0],"32855":["Plundered salvage",0,0,0],"32857":["Martial salvage",0,0,0],"32859":["Fremennik salvage",0,0,0],"32861":["Opulent salvage",0,0,0],"32889":["Lead bar",1155,0,10000],"32892":["Cupronickel bar",2339,0,10000],"33144":["Veiled kraken tentacle",0,0,0],"34351":["Medium port reward bag (port sarim)",0,0,0,"Medium port reward bag"],"34353":["Large port reward bag (port sarim)",0,0,0,"Large port reward bag"],"34355":["Huge port reward bag (port sarim)",0,0,0,"Huge port reward bag"]},
  // [id, level, xp, t = trial lap, s = salvage hooked and sorted, b = bounty task, name]
  jobs: [
    [31732,30,595,"t","Tempor Tantrum, Swordfish"],
    [31811,30,1025,"t","Tempor Tantrum, Shark"],
    [31734,30,1790,"t","Tempor Tantrum, Marlin"],
    [31744,55,2392,"t","Jubbly Jive, Swordfish"],
    [31745,55,4270,"t","Jubbly Jive, Shark"],
    [31746,55,8204,"t","Jubbly Jive, Marlin"],
    [31756,72,4100,"t","Gwenith Glide, Swordfish"],
    [31757,72,9315,"t","Gwenith Glide, Shark"],
    [31758,72,19410,"t","Gwenith Glide, Marlin"],
    [32847,15,15.5,"s","Small wreck salvage"],
    [32849,26,26,"s","Fisherman's wreck salvage"],
    [32851,35,46.5,"s","Barracuda wreck salvage"],
    [32853,53,72,"s","Large wreck salvage"],
    [32855,64,107.5,"s","Pirate wreck salvage"],
    [32857,73,201.5,"s","Mercenary wreck salvage"],
    [32859,80,237,"s","Fremennik wreck salvage"],
    [32861,87,295,"s","Merchant wreck salvage"],
    [32809,30,3465,"b","Bull shark bounty"],
    [32838,30,3465,"b","Eagle ray bounty"],
    [32846,30,3465,"b","Mogre bounty"],
    [32824,30,3465,"b","Osprey bounty"],
    [32823,30,3465,"b","Tern bounty"],
    [32839,40,8800,"b","Butterfly ray bounty"],
    [32810,40,8800,"b","Hammerhead shark bounty"],
    [32825,45,11825,"b","Frigatebird bounty"],
    [32840,45,11825,"b","Stingray bounty"],
    [32826,50,14575,"b","Albatross bounty"],
    [32815,50,14575,"b","Pygmy kraken bounty"],
    [32811,55,19910,"b","Tiger shark bounty"],
    [32841,60,25135,"b","Manta ray bounty"],
    [32813,62,19910,"b","Narwhal bounty"],
    [32816,65,30965,"b","Spined kraken bounty"],
    [32817,75,40370,"b","Armoured kraken bounty"],
    [32812,75,40370,"b","Great white shark bounty"],
    [32814,80,47080,"b","Orca bounty"],
    [32818,80,47080,"b","Vampyre kraken bounty"],
    [33144,80,47080,"b","Veiled kraken bounty"]
  ],
  // [trial, level, rank, xp a lap, target time in seconds, bonus the first time, wiki XP an hour, reward]
  trials: [
    ["Tempor Tantrum",30,"Swordfish",595,108,1000,19342,31732],
    ["Tempor Tantrum",30,"Shark",1025,171,2000,21938,31811],
    ["Tempor Tantrum",30,"Marlin",1790,270,3000,24519,31734],
    ["Jubbly Jive",55,"Swordfish",2392,123,5000,64746,31744],
    ["Jubbly Jive",55,"Shark",4270,180,7500,80905,31745],
    ["Jubbly Jive",55,"Marlin",8204,321,10000,88923,31746],
    ["Gwenith Glide",72,"Swordfish",4100,120,25000,113538,31756],
    ["Gwenith Glide",72,"Shark",9315,222,35000,144543,31757],
    ["Gwenith Glide",72,"Marlin",19410,369,50000,184369,31758]
  ],
  // [hull, Sailing, Construction, speed, skiff parts, sloop parts, nails, bars]. A skiff takes 10 parts, 300 nails, 20 tar and 5 bars. A sloop takes 16, 600, 25 and 5.
  hulls: [
    ["Wooden",15,1,1.5,32041,32062,4819,0],
    ["Oak",20,8,1.5,32044,32065,4820,0],
    ["Teak",31,23,2,32047,32068,1539,32889],
    ["Mahogany",48,41,2,32050,32071,4822,32889],
    ["Camphor",67,59,2.5,32053,32074,4823,32889],
    ["Ironwood",81,75,2.5,32056,32077,4824,32892],
    ["Rosewood",93,84,3,32059,32080,31406,32892]
  ],
  // XP an hour by level, from the wiki
  rates: {
    early: [[1, 4000], [12, 8000], [22, 10000]],   // our estimate: Wise Old Man uses 10,000 for port tasks, charting and quests together
    small: [[15, 3000]], fish: [[26, 5200]], barr: [[35, 10000], [43, 10000], [44, 13500], [49, 13500], [50, 17000]],
    large: [[53, 19000], [58, 19000], [59, 27500]], pirate: [[64, 45500]], merc: [[73, 57500], [74, 67500]], frem: [[80, 75000]], merch: [[87, 87500]],
    rell: [[62, 66000], [64, 66000], [65, 99000]], lunar: [[76, 130000], [83, 130000], [84, 160000]]
  },
  // [progression entry id, xp, Sailing level needed, 1 = needs high levels in other skills]
  quests: [[73,300,1],[74,800,12],[75,1400,22],[488,10000,40],[344,10000,45,1],[489,15000,52],[481,12500,62,1],[494,35000,65,1]],
  earlyQuests: 50,
  minStep: .3,   // hours: shorter stretches stay on the previous method
  routeNote: 'Nothing here counts sailing time to a wreck or shoal, or the cost of your boat, which is in Boat hulls below. First-time trial bonuses add up to 138,500 XP and aren\'t in the routes.',
  // Ways to train. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 31758, iron: 1, s: function(m) { return m.x; } },
    { id: 'cour', n: 'Courier tasks', pic: 34355, iron: 1, s: function(m) { return m.group === 'Port tasks' ? m.x : m.l < 62 && m.group === 'Barracuda Trials' ? m.x : null; } },
    { id: 'hook', n: 'Salvaging, hooking yourself', pic: 32861, iron: 1, s: function(m) { return m.hook ? 1e9 + m.x : m.l < 15 ? m.x : null; } },
    { id: 'afk', n: 'Low effort: sorting salvage', pic: 32857, iron: 1, s: function(m) { return m.sort ? 1e9 + m.x : m.l < 53 && !m.hook ? m.x : null; } },
    { id: 'gp', n: 'Most profit', money: 1, pic: 32349, s: function(m) { return m.x >= 25000 ? Math.max(1, m.real + 3000) : m.x / 1e6; } }
  ],
  combos: [
    ['Fishing', 'Deep sea trawling', 'Marlin gives about 47,700 Fishing XP an hour on top of the Sailing XP. Halibut gives about 41,400.', []],
    ['Construction', 'Building your boat', 'Every hull, mast, helm and hook needs Construction too. A rosewood hull needs 84.', []],
    ['Magic', 'Alching salvage', 'Sorting pirate wrecks and alching what you find gives about 18,100 Magic XP an hour.', []],
    ['Hunter', 'Rainbow crabs', 'You need 64 Sailing to reach them, and 77 Hunter.', []],
    ['Thieving', 'Port Roberts stalls', 'You need 50 Sailing to reach them. They go up to about 250,000 Thieving XP an hour.', []],
    ['Smithing', 'Grimstone Island', 'Cannonballs smelt at double speed there. Needs 87 Sailing.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [8788, '250 XP every time you empty it, about once a minute. Needs 73 Sailing, 67 Construction and 2 magic stones', 'Build it on your boat', 0, 'Crystal extractor'],
    [31811, 'Boosts Sailing by 3 when you drink it from a keg', 'Shark rank in the Tempor Tantrum', 304, 'Whirlpool surprise'],
    [31823, '2.5% more Sailing XP from a keg', 'Charting every sea', 0],
    [31745, 'Builds a gale catcher, which gives you speed when you need it in trials', 'Shark rank in the Jubbly Jive', 306],
    [32399, 'Teleports you between ports', 'Barracuda wrecks', 0],
    [31288, '+1 Sailing', '99 Sailing', 0]
  ],
  ironman: [
    'Do courier tasks between Port Sarim and the Pandemonium from level 4. Holding two at once from 7 roughly doubles your XP.',
    'Chart the seas as you pass through them. All 358 tasks together give 691,270 XP, including 100,000 for the last one.',
    'Planks, nails and keel parts are what hold you back. Trials give sawmill coupons, and Managing Miscellania gives teak and mahogany.',
    'Do each trial as it opens, at 30, 55 and 72.',
    'Mercenary wrecks from 73 give the most from sorting.'
  ],
  imNote: '',
  settings: [['rank', 'Trial rank', 'Marlin', { opts: [['Swordfish', 'Swordfish'], ['Shark', 'Shark'], ['Marlin', 'Marlin']] }], ['ext', 'Crystal extractor from 73', false], ['fish', 'Your Fishing level', 99, { num: [1, 99] }], ['prif', 'Song of the Elves done', true], ['sum', 'Troubled Tortugans done', false]],
  sources: [['Sailing training', 'Sailing_training'], ['Sailing', 'Sailing'], ['Ironman Sailing', 'Ironman_Guide/Sailing'], ['Tempor Tantrum', 'The_Tempor_Tantrum'], ['Jubbly Jive', 'The_Jubbly_Jive'], ['Gwenith Glide', 'The_Gwenith_Glide'], ['Salvaging', 'Shipwreck_salvaging'], ['Courier tasks', 'Courier_task'], ['Bounty tasks', 'Bounty_task'], ['Sea charting', 'Sea_charting'], ['Marlin', 'Money_making_guide/Deep_sea_trawling_for_marlin'], ['Halibut', 'Money_making_guide/Deep_sea_trawling_for_halibut'], ['Hulls', 'Hull']],
  groupLabel: 'Kind', kindLabel: 'Level', makeLabel: 'Do this many',
  methodNote: 'The wiki calls most of its Sailing rates estimates, and they change with game updates. The courier rates are from before a 10% XP increase, so they may be a little low. Salvage profits are the wiki\'s figures, not live. Reward bags from port tasks aren\'t counted.',
  places: ['Ports', 'Trials', 'Wrecks', 'Shoals'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  job: function(n) { var g = this; return g.jobs.find(function(j) { return j[4] === n || g.items[j[0]][0] === n; }); },
  group: function(n) { var j = this.job(n); return j ? { t: 'Barracuda Trials', s: 'Salvaging', b: 'Bounties' }[j[3]] : 'Other'; },
  kind: function(n) { var j = this.job(n), l = j ? j[1] : 1; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function(n) { return /^Raw/.test(n) ? 'Fish' : 'Parts'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },

  xpPace: 1,   // the calculator's time comes from each method's XP rate
  recipes: function(o) {
    var g = this;
    return g.jobs.map(function(j) {
      var t = g.trials.find(function(x) { return x[7] === j[0]; }), ph = t ? t[6] / t[3] : 0;
      return { id: j[0], n: j[4], l: j[1], xa: j[2], made: 1, gather: 1, ph: ph, mats: [], note: t ? 'About ' + ph.toFixed(1) + ' laps an hour. Beat ' + clock(t[4]) + ' for the rank.' : j[3] === 'b' ? 'Also pays ' + j[2].toLocaleString('en-GB') + ' coins. The wiki gives no hourly rate for bounties.' : 'XP for hooking one yourself and then sorting it.' };
    });
    function clock(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  },
  // Training methods: see skill_smithing.js for what each field means. hook: you work the hooks. sort: your crew does, and you sort
  methods: function(o) {
    var g = this, R = g.rates, out = [], im = o.ironman;
    function lv(l) { return Math.max(o.level, l); }
    // Measured in XP. t: rate table. out and mats are for each point of XP
    function add(m, t) { m.x = g.at(t, lv(m.l)); m.xa = 1; m.vague = 1; m.mats = m.mats || []; m.out = im ? [] : m.out || []; m.own = im; if (!m.mats.length && !m.out.length && !m.coins && m.gfix == null) m.gx = 1e-9; out.push(m); }
    // Empties the crystal extractor every 90 seconds or so, on top of the main job
    function ext(t, l) { return o.ext && lv(l) >= 73 ? [[1, g.at(t, lv(l)) + 10000]] : t; }
    function trial(name, tip) {
      var t = g.trials.find(function(x) { return x[0] === name && x[2] === o.rank; }), l = lv(t[1]);
      // A rosewood hull at 93 takes the Marlin rank from 184,000 to about 204,000
      add({ n: name, main: t[7], group: 'Barracuda Trials', p: 'Trials', sub: o.rank, l: t[1], e: 3, tip: tip }, ext([[1, t[6] * (t[1] === 72 && l >= 93 ? 1.106 : 1)]], t[1]));
    }
    function wreck(n, id, l, t, gp, x2, tip) {
      add({ n: n + ' wrecks, hooking', main: id, group: 'Salvaging', p: 'Wrecks', l: l, e: 2, hook: 1, tip: tip }, ext(t, l));
      if (x2) add({ n: n + ' wrecks, sorting', main: id, group: 'Salvaging', p: 'Wrecks', l: l, e: 1, sort: 1, gfix: gp, tip: 'Your crew does most of the hooking while you sort. Needs a salvaging station, and 55 Magic to alch what you find.' }, ext([[1, x2]], l));
    }
    add({ n: 'Early couriers and charting', main: 31985, group: 'Port tasks', p: 'Ports', l: 1, e: 2, tip: 'Port Sarim and the Pandemonium, then Musa Point from 10. Chart what you pass. This rate is our estimate.' }, R.early);
    wreck('Small', 32847, 15, R.small, 0, 0, 'The wiki\'s guide makes about 22,000 gp an hour from sorting these.');
    wreck("Fisherman's", 32849, 26, R.fish, 0, 0, 'The wiki\'s guide makes about 23,000 gp an hour from sorting these.');
    trial('Tempor Tantrum', 'Needs a skiff, an iron helm and an oak mast.');
    wreck('Barracuda', 32851, 35, R.barr, 0, 0, 'Faster with a mithril hook from 44, and a second hook on a sloop from 50.');
    if (o.sum) add({ n: 'Summer Shore couriers', main: 34351, group: 'Port tasks', p: 'Ports', l: 48, e: 2, need: 344, tip: 'Needs Troubled Tortugans.' }, [[48, 20000]]);
    wreck('Large', 32853, 53, R.large, 171541, 17856, 'Two adamant hooks from 59.');
    trial('Jubbly Jive', 'Needs a skiff, a mithril helm and an innoculation station.');
    add({ n: 'Rellekka couriers', main: 34353, group: 'Port tasks', p: 'Ports', l: 62, e: 2, tip: 'Much better from 65, when Etceteria opens.' }, ext(R.rell, 62));
    wreck('Pirate', 32855, 64, R.pirate, 219901, 26844, 'Two adamant hooks.');
    if (o.prif) add({ n: 'Prifddinas couriers', main: 34353, group: 'Port tasks', p: 'Ports', l: 70, e: 2, need: 373, tip: 'Needs Song of the Elves.' }, ext([[70, 74000]], 70));
    trial('Gwenith Glide', 'Needs a skiff, an adamant keel, a wind catcher and Regicide. Faster with a rosewood hull from 93.');
    wreck('Mercenary', 32857, 73, R.merc, 343212, 49345, 'Two rune hooks from 74. Needs an adamant helm.');
    add({ n: 'Lunar Isle couriers', main: 34355, group: 'Port tasks', p: 'Ports', l: 76, e: 2, tip: 'Red Rock and Aldarin pay the most. You can hold five tasks from 84. Needs Lunar Diplomacy.' }, ext(R.lunar, 76));
    wreck('Fremennik', 32859, 80, R.frem, 249948, 51708, 'Two rune hooks. Needs an eternal brazier.');
    wreck('Merchant', 32861, 87, R.merch, 211339, 60200, 'Two dragon hooks, with a crewmate good enough to use one.');
    // Fish an hour from the wiki's money making guides
    if (o.fish >= 83) add({ n: 'Halibut trawling', main: 32333, group: 'Trawling', p: 'Shoals', l: 84, e: 2, mats: im ? [] : [[32307, 45 / 53438]], out: [[32333, 755 / 53438], [32325, 75 / 53438], [32341, 17 / 53438], [32349, 8 / 53438]], tip: 'About 855 fish an hour with two cotton nets. Needs 83 Fishing, a camphor sloop and a good crew.' }, [[84, 53438]]);
    if (o.fish >= 91) add({ n: 'Marlin trawling', main: 32349, group: 'Trawling', p: 'Shoals', l: 78, e: 2, mats: im ? [] : [[32307, 65 / 45313], [31979, 8 / 45313]], out: [[32349, 650 / 45313], [32341, 75 / 45313]], tip: 'About 725 fish an hour with two cotton nets and a good crew. Needs 91 Fishing and an eternal brazier. The wiki recommends 92 Sailing.' }, [[78, 45313]]);
    return out;
  },

  extra: [{
    id: 'trials', title: 'Barracuda Trials', noun: 'ranks', intro: 'Each trial has three ranks, and you earn them in order. The bonus is paid once, the first time you beat the target time. All nine bonuses come to 138,500 XP.',
    head: [['Trial and rank'], ['Target time', 'r'], ['XP a lap', 'r'], ['First-time bonus', 'r'], ['XP an hour', 'r'], ['Laps to the next trial', 'r']],
    rows: function(o) {
      function xp(l) { for (var i = 1, p = 0; i < l; i++) p += Math.floor(i + 300 * Math.pow(2, i / 7)); return Math.floor(p / 4); }
      return this.trials.map(function(t) {
        var next = t[1] === 30 ? 55 : t[1] === 55 ? 72 : 99, n = Math.ceil((xp(next) - xp(Math.min(next, Math.max(o.level, t[1])))) / t[3]);
        return { id: t[7], n: t[0] + ', ' + t[2], l: t[1], no: t[1] > o.level, c: [Math.floor(t[4] / 60) + ':' + ('0' + t[4] % 60).slice(-2), t[3].toLocaleString('en-GB'), t[5].toLocaleString('en-GB'), t[6].toLocaleString('en-GB'), n ? n.toLocaleString('en-GB') + ' (to ' + next + ')' : 'Done'] };
      });
    }
  }, {
    id: 'hulls', title: 'Boat hulls', noun: 'hulls', intro: 'What each hull costs at today\'s prices if you buy the parts and build it yourself. Buying the boat is extra: 15,000 gp for a skiff at 15 and 200,000 gp for a sloop at 50. Trials need a skiff. Salvaging and trawling are better on a sloop.',
    head: [['Hull'], ['Construction', 'r'], ['Speed added', 'r'], ['Skiff', 'r'], ['Sloop', 'r']],
    rows: function(o) {
      function cost(h, sloop) { return Math.round((sloop ? 16 : 10) * o.price(h[sloop ? 5 : 4]) + (sloop ? 600 : 300) * o.price(h[6]) + (sloop ? 25 : 20) * o.price(1939) + (h[7] ? 5 * o.price(h[7]) : 0)).toLocaleString('en-GB'); }
      return this.hulls.map(function(h) { return { id: h[4], n: h[0], l: h[1], no: h[1] > o.level, c: [h[2], h[3].toFixed(1), cost(h, false), cost(h, true)] }; });
    }
  }]
};
