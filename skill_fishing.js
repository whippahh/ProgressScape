// ============================================================
// skill_fishing.js — ProgressScape
// Fishing guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per fish: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Fishing training, Drift net
// fishing, Tempoross strategies, marlin trawling), checked December 2026. Lobster, shark, anglerfish and dark crab rates are worked
// out from the catch charts on their wiki pages. Item ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Fishing',
  curved: 1,       // you catch more as you level, so rates are worked out level by level
  example: 383,    // item the calculator opens on: raw shark
  intro: function(r) {
    var f = r.of('fast'), e = r.of('easy'), a = r.of('afk'), g = r.of('gp');
    return 'Fishing is slow early, so do the quests first: they get you to level ' + r.quest + '. The fastest route from there takes about ' + f.hours + ', mostly on ' + f.main.join(' and ') + '. Without any tick timing it takes ' + e.hours + '. Low-effort spots take ' + a.hours + '. The best-paid route takes ' + g.hours + ' and ' + g.word + ' ' + g.cost + ' gp at today\'s prices.';
  },
  facts: [['Type', 'Gathering'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Key levels', '47 drift nets, 58 barbarian, 82 minnows, 91 marlin']],
  // Pictures of the thing itself, where the item it gives would be misleading. = means the wiki's picture is already small
  shots: { "Tempoross": "=Tiny tempor", "Leechfin": "=Leechfin" },
  tints: { 'Net': '#4f9db5', 'Rod': '#8fa35a', 'Harpoon': '#c0563f', 'Cage and vessel': '#c98a45', 'At sea': '#4a6fc4', 'Activities': '#8a62b8', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"305":["Big fishing net",256,0,40],"309":["Fly fishing rod",258,0,40],"313":["Fishing bait",5,0,8000],"314":["Feather",3,0,30000],"317":["Raw shrimps",34,0,15000],"321":["Raw anchovies",20,0,13000],"327":["Raw sardine",29,0,15000],"331":["Raw salmon",31,0,15000],"335":["Raw trout",53,0,15000],"341":["Raw cod",29,0,15000],"345":["Raw herring",166,0,15000],"349":["Raw pike",77,0,15000],"353":["Raw mackerel",22,0,15000],"359":["Raw tuna",35,0,15000],"363":["Raw bass",13,0,15000],"371":["Raw swordfish",186,0,15000],"377":["Raw lobster",113,0,15000],"383":["Raw shark",525,0,15000],"3142":["Raw karambwan",224,0,13000],"5001":["Raw cave eel",36,0,13000],"7944":["Raw monkfish",75,0,13000],"9798":["Fishing cape",0,0,0],"11328":["Leaping trout",6,0,13000],"11330":["Leaping salmon",6,0,13000],"11332":["Leaping sturgeon",20,0,13000],"11934":["Raw dark crab",717,0,15000],"11940":["Dark fishing bait",4,0,8000],"13258":["Angler hat",0,0,0],"13339":["Sacred eel",0,0,0],"13431":["Sandworms",106,0,8000],"13439":["Raw anglerfish",1075,0,15000],"21028":["Dragon harpoon",1685248,0,5],"21293":["Infernal eel",0,0,0],"21356":["Minnow",0,0,0,"Minnow 1"],"21555":["Numulite",39,0,30000,"Numulite 1"],"21652":["Drift net",2422,0,600],"22820":["Molch pearl",0,0,0,"Molch pearl 1"],"22947":["Rada's blessing 4",0,0,0,"Rada's blessing 4"],"23762":["Crystal harpoon",0,0,0],"25582":["Fish barrel",0,0,0],"25588":["Spirit flakes",0,0,0,"Spirit flakes 1"],"30773":["Diabolic worms",2351,0,8000],"30900":["Shark lure",166,0,10000],"31602":["Super fishing potion(4)",1745,0,0],"31979":["Ironwood repair kit",1968,0,13000],"32307":["Fine fish offcuts",262,0,8000],"32309":["Raw giant krill",37,0,15000],"32317":["Raw haddock",130,0,15000],"32325":["Raw yellowfin",577,0,15000],"32333":["Raw halibut",1883,0,15000],"32341":["Raw bluefin",1011,0,15000],"32349":["Raw marlin",3933,0,15000]},
  // [fish id, level, xp, bait id (0 = none), tool]
  fish: [
    [317,1,10,0,"Net"],
    [327,5,20,313,"Rod"],
    [345,10,30,313,"Rod"],
    [321,15,40,0,"Net"],
    [353,16,20,0,"Net"],
    [335,20,50,314,"Rod"],
    [341,23,45,0,"Net"],
    [349,25,60,313,"Rod"],
    [331,30,70,314,"Rod"],
    [359,35,80,0,"Harpoon"],
    [5001,38,80,313,"Rod"],
    [377,40,90,0,"Cage and vessel"],
    [363,46,100,0,"Net"],
    [11328,48,50,314,"Rod"],
    [371,50,100,0,"Harpoon"],
    [11330,58,70,314,"Rod"],
    [7944,62,120,0,"Net"],
    [3142,65,50,0,"Cage and vessel"],
    [32309,69,112.5,0,"At sea"],
    [11332,70,80,314,"Rod"],
    [32317,73,128.5,0,"At sea"],
    [383,76,110,0,"Harpoon"],
    [32325,79,155.5,0,"At sea"],
    [21293,80,95,313,"Rod"],
    [21356,82,26.5,0,"Net"],
    [13439,82,120,13431,"Rod"],
    [32333,83,195.5,0,"At sea"],
    [11934,85,130,11940,"Cage and vessel"],
    [13339,87,105,313,"Rod"],
    [32341,87,220.5,0,"At sea"],
    [32349,91,265.5,0,"At sea"]
  ],
  // XP an hour by level, from the wiki. Levels in between are worked out in a straight line.
  rates: {
    shrimp: [[1, 1500], [14, 3000], [15, 7500]],
    herring: [[5, 3000], [10, 8000]],
    fly: [[20, 13000], [30, 25000], [40, 30000], [50, 34000], [60, 37000], [70, 41000], [80, 44000], [90, 47000], [99, 50000]],
    fly3: [[20, 23000], [30, 45000], [40, 53000], [50, 61000], [60, 68000], [70, 75000], [80, 81000], [90, 87000], [99, 93000]],
    barb: [[48, 23000], [58, 37000], [70, 48000], [80, 52000], [90, 54000], [99, 57000]],
    barb3: [[48, 41000], [58, 68000], [70, 90000], [80, 97000], [90, 103000], [99, 108000]],
    drift: [[47, 53130], [50, 57500], [55, 64745], [60, 72450], [65, 80270], [70, 88550]],
    harpoon: { normal: [[35, 25400], [50, 60700], [61, 69600], [71, 78400], [85, 90200], [99, 103400]], dragon: [[61, 79900], [71, 91000], [85, 104900], [99, 120000]], crystal: [[71, 101800], [85, 116900], [99, 132800]] },
    leech: [[78, 109000], [85, 116000], [90, 122000], [95, 127000], [99, 130000]],
    temp: { normal: [[35, 30000], [70, 62000], [99, 70000]], crystal: [[70, 77000], [99, 95000]] },
    aerial: [[43, 27600], [56, 30133], [73, 49284], [91, 77474], [99, 93890]],
    monk: [[62, 35800], [70, 37000], [80, 38500], [90, 40000], [99, 42000]],
    kar: [[65, 26500], [70, 28600], [75, 30600], [80, 32700], [85, 34700], [90, 36700], [95, 38600], [99, 40000]],
    minnow: [[82, 40000], [85, 43000], [90, 45000], [95, 48000], [99, 56000]],
    sharks: [[82, 375], [85, 425], [90, 487], [95, 550], [99, 625]],   // raw sharks an hour from trading in minnows
    infernal: [[80, 29700], [90, 31800], [99, 34000]], infgp: [[80, 159869], [90, 171565], [99, 183260]],
    sacred: [[87, 20000], [99, 23000]], sacgp: [[87, 90668], [99, 104268]],
    driftgp: [[47, 292], [50, 428], [60, 640], [70, 1232], [80, 1569], [90, 2295]]   // average loot in a full net
  },
  // Chance to catch at two levels, from the wiki's charts
  odds: { lobster: [40, .164, 99, .375], shark: { normal: [76, .125, 99, .16], dragon: [76, .148, 99, .191], crystal: [76, .168, 99, .215] }, angler: [82, .121, 99, .145], worms: [82, .336, 99, .395], crab: [85, .141, 99, .16], elite: [85, .308, 99, .344] },
  // [progression entry id, xp, Fishing level needed, 1 = needs high levels in other skills]
  quests: [[72, 7175, 1], [149, 2812, 1], [154, 1000, 1], [155, 5000, 5], [76, 2437, 10], [75, 1000, 10], [262, 5000, 20, 1], [488, 3000, 30, 1], [232, 8000, 40, 1], [343, 3000, 45, 1], [192, 7000, 50], [197, 2725, 53], [321, 50000, 62]],
  earlyQuests: 50,
  minStep: .3,   // hours: shorter stretches stay on the previous method
  routeNote: 'The profit route skips anything under 25,000 XP an hour once it can. XP counted here is Fishing only. Barbarian fishing also trains Agility and Strength, and drift nets and aerial fishing also train Hunter.',
  // Ways to train. money: skip things that are rarely traded. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 371, iron: 1, s: function(m) { return m.x; } },
    { id: 'easy', n: 'No tick timing', pic: 21652, iron: 1, s: function(m) { return m.tick ? null : m.x; } },
    { id: 'temp', n: 'Tempoross from 35', pic: 25582, iron: 1, s: function(m) { return m.temp ? 1e9 : m.l < 35 && !m.tick ? m.x : null; } },
    { id: 'afk', n: 'Low effort', pic: 7944, iron: 1, s: function(m) { return m.e === 1 ? m.x : null; } },
    { id: 'gp', n: 'Most profit', money: 1, pic: 32349, s: function(m, S) { return m.tick || m.wild ? null : m.x >= 25000 ? Math.max(1, m.real + 3000) : m.x / 1e6; } }
  ],
  combos: [
    ['Hunter', 'Drift nets', 'At 70 in both skills, drift nets give about 117,000 Hunter XP an hour on top of 88,500 Fishing XP. Needs 44 Hunter and', [99]],
    ['Hunter', 'Aerial fishing', 'Gives more Hunter XP than Fishing XP. Needs 35 Hunter. Molch pearls buy shark lures.', []],
    ['Agility', 'Barbarian fishing', 'Every leaping fish gives a little Agility and Strength XP, up to about 9,800 an hour of each with tick timing.', []],
    ['Cooking', 'Karambwans', 'One hour of catching at 99 gives about 800 raw karambwans, worth roughly 150,000 Cooking XP.', [155]],
    ['Sailing', 'Deep sea trawling', 'Marlin gives about 45,000 Sailing XP an hour on top of the Fishing XP. Needs 78 Sailing.', []],
    ['Construction', 'Tempoross', 'Fixing masts and totem poles gives 4 times your Construction level each time.', [58]]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [13258, '2.5% more Fishing XP with all four pieces. Needed for minnows', 'Fishing Trawler, about 6 hours', 302, "Angler's outfit"],
    [21028, 'About 20% faster than a harpoon. The special attack boosts Fishing by 3. Needs 61', 'Grand Exchange', 0],
    [23762, 'About 35% faster than a harpoon. Needs 71', 'Song of the Elves', 373],
    [25582, 'Holds 28 more fish, so trips are twice as long', 'Tempoross rewards', 58],
    [22947, 'Up to 8% chance of a second fish. No extra XP', 'Kourend diaries', 426, "Rada's blessing"],
    [25588, '50% chance of a second fish, one flake a catch. No extra XP', 'Tempoross rewards', 58],
    [31602, '+6 Fishing. The normal fishing potion gives +3', 'Herblore', 0, 'Super fishing potion'],
    [9798, '+1 Fishing and free teleports to the Fishing Guild and Otto\'s Grotto', '99 Fishing', 0]
  ],
  ironman: [
    'Do Sea Slug first: it takes you from 1 to 24 on its own.',
    'Fly fish to 58 and cook what you catch by the Barbarian Village fire.',
    'From 58, barbarian fishing is the usual way to 99, and trains Agility and Strength too.',
    'Tempoross gives less XP but also planks, fish, seeds and Construction XP.',
    'Karambwans from 65 are the best food for the effort. Minnows from 82 turn into raw sharks.'
  ],
  imNote: '',
  settings: [
    ['harp', 'Harpoon', 'dragon', { opts: [['normal', 'Normal'], ['dragon', 'Dragon, from 61'], ['crystal', 'Crystal, from 71']] }], ['leech', 'Leechfin unlocked', true], ['angler', "Angler's outfit", false],
    ['bless', "Rada's blessing", '0', { at: 'methods', opts: [['0', 'None'], ['2', '1 (2%)'], ['4', '2 (4%)'], ['6', '3 (6%)'], ['8', '4 (8%)']] }], ['elite', 'Elite Wilderness Diary', false, { at: 'methods' }]
  ],
  sources: [['Fishing training', 'Pay-to-play_Fishing_training'], ['Free-to-play Fishing training', 'Free-to-play_Fishing_training'], ['Fishing', 'Fishing'], ['Ironman Fishing', 'Ironman_Guide/Fishing'], ['Drift net fishing', 'Drift_net_fishing'], ['Tempoross strategies', 'Tempoross/Strategies'], ['Trawling for marlin', 'Money_making_guide/Deep_sea_trawling_for_marlin'], ['Shark lure', 'Shark_lure'], ['Raw lobster', 'Raw_lobster'], ['Raw shark', 'Raw_shark'], ['Raw anglerfish', 'Raw_anglerfish'], ['Raw dark crab', 'Raw_dark_crab']],
  groupLabel: 'Tool', kindLabel: 'Level', f2p: 1, makeLabel: 'Catch this many',
  methodNote: 'Rates are for your level, or the level a method opens if you are below it. Fish you drop count as 0 gp, and so do Tempoross and aerial rewards. Eel profits are the wiki\'s, not live.',
  places: ['Rivers', 'Port Piscarilius', 'Fishing Guild', 'Coast', 'Fossil Island', 'Tempoross Cove', 'Lake Molch', 'Karamja', 'Mor Ul Rek', 'Zul-Andra', 'Wilderness', 'At sea'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  find: function(n) { var g = this; return g.fish.find(function(f) { return g.items[f[0]][0] === n; }); },
  group: function(n) { var f = this.find(n); return f ? f[4] : /net$/.test(n) ? 'Net' : 'Other'; },
  kind: function(n) { var f = this.find(n), l = f ? f[1] : 1; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function(n) { return this.find(n) ? 'Fish' : /Feather/.test(n) ? 'Arrow' : /potion/i.test(n) ? 'Potion' : 'Parts'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },
  odd: function(o, l) { return o[1] + (o[3] - o[1]) * (Math.max(o[0], l) - o[0]) / (o[2] - o[0]); },
  // The best harpoon the reader has picked that this level can use
  harpoon: function(o, l) { return o.harp === 'crystal' && l >= 71 ? 'crystal' : o.harp !== 'normal' && l >= 61 ? 'dragon' : 'normal'; },
  // Fish an hour for the ones where that is known. Most spots give you a try every 6 ticks, which is 1,000 an hour.
  perHour: function(id, o, l) {
    var g = this, R = g.rates;
    return id === 377 ? 1000 * g.odd(g.odds.lobster, l) : id === 383 ? 1000 * g.odd(g.odds.shark[g.harpoon(o, l)], l) : id === 13439 ? 1000 * g.odd(g.odds.angler, l) : id === 11934 ? 1000 * g.odd(o.elite ? g.odds.elite : g.odds.crab, l) :
      id === 7944 ? g.at(R.monk, l) / 120 : id === 3142 ? g.at(R.kar, l) / 50 : id === 21356 ? g.at(R.sharks, l) * 40 : id === 21293 ? g.at(R.infernal, l) / 95 : id === 13339 ? g.at(R.sacred, l) / 105 : { 32333: 755, 32341: 720, 32349: 650 }[id] || 0;   // trawling, from the wiki's money making guides
  },
  // Fish that share a spot: the spot's XP an hour as if everything you caught was this fish
  shared: function(id, l) { var R = this.rates, t = { 317: R.shrimp, 321: R.shrimp, 327: R.herring, 345: R.herring, 335: R.fly, 331: R.fly, 11328: R.barb, 11330: R.barb, 11332: R.barb }[id]; return t ? this.at(t, l) / this.fish.find(function(f) { return f[0] === id; })[2] : id === 371 || id === 359 ? 200 : 0; },

  recipes: function(o) {
    var g = this, k = o.angler ? 1.025 : 1;
    return g.fish.map(function(f) {
      var lv = Math.max(o.level, f[1]), own = g.perHour(f[0], o, lv), ph = own || g.shared(f[0], lv);
      return { id: f[0], l: f[1], xa: f[2] * k, made: 1, gather: 1, ph: ph, mats: f[3] ? [[f[3], 1]] : [], note: (own ? 'About ' + Math.round(ph).toLocaleString('en-GB') + ' an hour at level ' + lv + '. ' : ph ? 'You catch two or three kinds at this spot. The time counts them all, so getting this many of one kind takes longer. ' : '') + ({ 21356: '40 minnows trade for one raw shark.', 3142: 'You also need karambwanji, which you catch yourself with a small net.', 21293: 'These break into tokkul, lava scale shards and onyx bolt tips.', 13339: 'These cut into Zulrah\'s scales.', 11328: 'Any of feathers, fishing bait, offcuts, roe or caviar work as bait.' }[f[0]] || '') };
    });
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, R = g.rates, out = [], im = o.ironman, k = o.angler ? 1.025 : 1, extra = 1 + (+o.bless) / 100;
    function lv(l) { return Math.max(o.level, l); }
    // A method measured in XP. t: rate table. bait: [id, how much XP one gives]
    function byXp(m, t, bait) { m.x = g.at(t, lv(m.l)) * k; m.xa = 1; m.vague = 1; m.mats = bait ? [[bait[0], 1 / (bait[1] * k)]] : []; m.out = m.out || []; m.own = im; if (!m.mats.length && !m.out.length && m.gfix == null) m.gx = 1e-9; out.push(m); }
    // A method where you keep the fish
    function byFish(m, id, xp, ph, mats) { m.main = m.main || id; m.xa = xp * k; m.x = ph * m.xa; m.mats = mats || []; m.out = [[id, extra]]; m.own = im; m.count = 1; out.push(m); }
    var L = o.level, h = g.harpoon(o, L), R2 = R.harpoon;
    byXp({ n: 'Shrimps and anchovies', main: 317, group: 'Net', p: 'Coast', l: 1, e: 2, f2p: 1, tip: 'Net fishing at Draynor or Al Kharid. Faster from 15.' }, R.shrimp);
    byXp({ n: 'Sardines and herring', main: 345, group: 'Rod', p: 'Coast', l: 5, e: 2, f2p: 1, tip: '' }, R.herring, [313, 25]);
    byXp({ n: 'Trout and salmon', main: 335, group: 'Rod', p: 'Rivers', l: 20, e: 1, f2p: 1, tip: 'Drop the fish. Barbarian Village, Shilo Village or Prifddinas, which is about 10% faster.' }, R.fly, [314, 60]);
    byXp({ n: 'Trout and salmon, 3-tick', main: 331, group: 'Rod', p: 'Rivers', l: 20, e: 3, tick: 1, f2p: 1, tip: 'Use a 3-tick action, such as herb and tar, before each click on the spot.' }, R.fly3, [314, 60]);
    byXp({ n: 'Leaping fish', main: 11330, group: 'Rod', p: 'Rivers', sub: 'barbarian rod', l: 48, e: 1, tip: 'Otto\'s Grotto. Needs 30 Agility and Strength for salmon from 58, and 45 for sturgeon from 70.' }, R.barb, [314, 65]);
    byXp({ n: 'Leaping fish, 3-tick', main: 11332, group: 'Rod', p: 'Rivers', sub: 'barbarian rod', l: 48, e: 3, tick: 1, tip: 'Otto\'s Grotto, cutting or tar-timing between catches. Needs 45 Agility and Strength from 70.' }, R.barb3, [314, 65]);
    byXp({ n: 'Swordfish and tuna, 2-tick', main: 371, group: 'Harpoon', p: 'Port Piscarilius', l: 35, e: 3, tick: 1, tip: 'Or the Fishing Guild on a PvP world, from 68. The hardest method to keep up.' }, h === 'normal' ? R2.normal : R2[h]);
    if (!im) out.push({ n: 'Swordfish and tuna, banked', main: 371, group: 'Harpoon', p: 'Karamja', l: 50, x: 18000 * k, xa: 90 * k, e: 1, f2p: 1, count: 1, vague: 0, mats: [], out: [[371, extra / 2], [359, extra / 2]], tip: 'The wiki only gives a rate for about level 50, so this is low for higher levels.' });
    byFish({ n: 'Lobsters', group: 'Cage and vessel', p: 'Karamja', l: 40, e: 1, f2p: 1, tip: 'Faster to bank at the Fishing Guild from 68.' }, 377, 90, g.perHour(377, o, lv(40)));
    byFish({ n: 'Monkfish', group: 'Net', p: 'Coast', l: 62, e: 1, tip: 'Piscatoris. Needs Swan Song.', need: 321 }, 7944, 120, g.perHour(7944, o, lv(62)));
    byFish({ n: 'Karambwans', group: 'Cage and vessel', p: 'Karamja', l: 65, e: 1, need: 155, tip: 'Take a fish barrel. The rate includes catching your own karambwanji. Needs Tai Bwo Wannai Trio.' }, 3142, 50, g.perHour(3142, o, lv(65)));
    byFish({ n: 'Sharks', group: 'Harpoon', p: 'Fishing Guild', l: 76, e: 1, tip: 'The guild\'s hidden +7 boost isn\'t counted.' }, 383, 110, g.perHour(383, o, lv(76)));
    // One lure: three times the chance, a try every 5.5 ticks on average, a quarter of the XP
    byFish({ n: 'Sharks with one lure', group: 'Harpoon', p: 'Fishing Guild', l: 76, e: 1, tip: 'One lure a catch gives the best return on lures. The guild\'s hidden +7 boost isn\'t counted.' }, 383, 27.5, g.perHour(383, o, lv(76)) * 3 * 6 / 5.5, [[30900, 1]]);
    byFish({ n: 'Anglerfish', group: 'Rod', p: 'Coast', l: 82, e: 1, tip: 'Port Piscarilius, or by boat.' }, 13439, 120, g.perHour(13439, o, lv(82)), [[13431, 1]]);
    byFish({ n: 'Anglerfish with diabolic worms', group: 'Rod', p: 'Coast', l: 82, e: 1, tip: 'Nearly three times the catches, but the worms cost more than the fish.' }, 13439, 79.2, 6000 / 5.5 * g.odd(g.odds.worms, lv(82)), [[30773, 1]]);
    byFish({ n: 'Dark crabs', group: 'Cage and vessel', p: 'Wilderness', l: 85, e: 2, wild: 1, tip: 'Players will attack you. The Elite Wilderness Diary more than doubles your catches.' }, 11934, 130, g.perHour(11934, o, lv(85)), [[11940, 1]]);
    var hv = g.at(R.driftgp, lv(47));
    out.push({ n: 'Drift net fishing', main: 21652, group: 'Activities', p: 'Fossil Island', l: 47, x: g.at(R.drift, lv(47)) * k, xa: g.at(R.drift, lv(47)) / 1150 * k, e: 2, own: im, vague: 1, mats: [[21652, .1], [21555, .5]], out: [], coins: hv / 10, tip: 'Needs 44 Hunter and Bone Voyage. Assumes your Hunter keeps pace. Bank every net\'s loot with Annette.' });
    out[out.length - 1].count = 1;
    var tc = R.temp.crystal, th = h === 'normal' ? R.temp.normal : tc, tf = h === 'dragon' && L >= 70 ? .85 : 1;   // solo games: a dragon harpoon gives 85% of a crystal one's XP
    byXp({ n: 'Tempoross', main: 25582, group: 'Activities', p: 'Tempoross Cove', l: 35, e: 2, temp: 1, tip: 'For the most XP, load the fish raw. Cooking them gives more reward permits and less XP.' }, (L >= 70 ? th : R.temp.normal).map(function(q) { return [q[0], q[1] * (L >= 70 ? tf : 1)]; }));
    byXp({ n: 'Aerial fishing', main: 22820, group: 'Activities', p: 'Lake Molch', l: 43, e: 3, tip: 'Needs 35 Hunter. Cut up what you catch for bait.' }, R.aerial);
    if (o.leech) byXp({ n: 'Leechfin', main: 305, group: 'Net', p: 'Coast', l: 78, e: 3, tip: 'Needs a big fishing net and The Blood Moon Rises. Lots of clicking, but no tick timing.' }, R.leech);
    var mx = g.at(R.minnow, lv(82));
    byXp({ n: 'Minnows', main: 21356, group: 'Net', p: 'Fishing Guild', l: 82, e: 2, need: 76, out: im ? [] : [[383, g.at(R.sharks, lv(82)) * extra / (mx * k)]], tip: 'Trade 40 minnows for a raw shark. Needs the full angler\'s outfit and Fishing Contest.' }, R.minnow);
    byXp({ n: 'Infernal eels', main: 21293, group: 'Rod', p: 'Mor Ul Rek', l: 80, e: 1, gfix: g.at(R.infgp, lv(80)), tip: 'Needs a fire cape, an oily fishing rod and ice gloves.' }, R.infernal, [313, 95]);
    byXp({ n: 'Sacred eels', main: 13339, group: 'Rod', p: 'Zul-Andra', l: 87, e: 1, gfix: g.at(R.sacgp, lv(87)), tip: 'Needs part of Regicide and 72 Cooking. Profit is for 72 Cooking and rises to about 180,000 an hour at 99.' }, R.sacred, [313, 105]);
    if (im) byXp({ n: 'Marlin trawling', main: 32349, group: 'At sea', p: 'At sea', l: 91, e: 2, tip: 'Needs 78 Sailing.' }, [[91, 47714]]);
    else { var q = 47714 * k; out.push({ n: 'Marlin trawling', main: 32349, group: 'At sea', p: 'At sea', l: 91, x: q, xa: 1, vague: 1, e: 2, mats: [[32307, 65 / q], [31979, 8 / q]], out: [[32349, 650 / q], [32341, 75 / q]], tip: 'About 650 marlin an hour with two cotton nets and a good crew. Needs 78 Sailing, and 92 is recommended.' }); }
    return out;
  },

  // XP an hour by level for the main methods
  extra: {
    id: 'rates', title: 'XP an hour as you level', noun: 'methods', intro: 'How each method speeds up, with the harpoon and outfit you picked under Route to 99.',
    head: [['Method'], ['40', 'r'], ['50', 'r'], ['60', 'r'], ['70', 'r'], ['80', 'r'], ['90', 'r'], ['99', 'r']],
    rows: function(o) {
      var g = this, cols = [40, 50, 60, 70, 80, 90, 99].map(function(l) { return g.methods(Object.assign({}, o, { level: l })); });
      return cols[6].slice().sort(function(a, b) { return a.l - b.l; }).filter(function(m) { return m.l >= 20; }).map(function(m) {
        return { id: m.main, n: m.n, l: m.l, no: m.l > o.level, c: cols.map(function(c, i) { var e = c.find(function(x) { return x.n === m.n; }); return [40, 50, 60, 70, 80, 90, 99][i] < m.l ? '' : Math.round(e.x / 100) / 10 + 'k'; }) };
      });
    }
  }
};
