// ============================================================
// skill_runecraft.js — ProgressScape
// Runecraft guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per essence: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates and trips: OSRS Wiki (Runecraft training,
// Ironman Guide/Runecraft, Guardians of the Rift, and the mud, blood, death, chaos and aether rune money making guides), checked December 2026.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Runecraft',
  curved: 1,       // bigger pouches and extra runes come with levels, so rates are worked out level by level
  example: 560,   // rune the calculator opens on: death rune
  intro: function(r) {
    var f = r.of('fast'), t = r.of('gotr'), a = r.of('afk'), g = r.of('gp');
    return 'Quests get you to level ' + r.quest + ', which opens Guardians of the Rift. The fastest route is mostly ' + f.main.join(' and ') + ' and takes about ' + f.hours + '. Guardians of the Rift takes ' + t.hours + ', and needs no essence of your own. The low-effort route is slower at ' + a.hours + '. The best-paid route makes about ' + g.cost + ' gp in ' + g.hours + '.';
  },
  facts: [['Type', 'Artisan'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Key levels', '27 Guardians of the Rift, 77 bloods, 85 colossal pouch, 91 double natures']],
  tints: { 'Elemental': '#4f9db5', 'Catalytic': '#8a62b8', 'Combination': '#c0563f', 'Tiaras': '#c98a45', 'Activities': '#4f9d6b', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"554":["Fire rune",6,0,50000],"555":["Water rune",6,0,50000],"556":["Air rune",6,0,50000],"557":["Earth rune",6,0,50000],"558":["Mind rune",3,0,18000],"559":["Body rune",5,0,18000],"560":["Death rune",216,0,25000],"561":["Nature rune",137,0,18000],"562":["Chaos rune",98,0,18000],"563":["Law rune",118,0,18000],"564":["Cosmic rune",112,0,18000],"565":["Blood rune",289,0,25000],"566":["Soul rune",314,0,25000],"1438":["Air talisman",104,0,11000],"1440":["Earth talisman",570,0,11000],"1442":["Fire talisman",2233,0,11000],"1444":["Water talisman",206,0,11000],"4694":["Steam rune",99,0,18000],"4695":["Mist rune",88,0,18000],"4696":["Dust rune",8,0,18000],"4697":["Smoke rune",49,0,18000],"4698":["Mud rune",111,0,18000],"4699":["Lava rune",31,0,18000],"5509":["Essence pouches",0,0,0,"Small pouch"],"5516":["Elemental talisman",2180,0,40],"5521":["Binding necklace",660,0,10000],"5525":["Tiara",83,0,10000],"5527":["Air tiara",12,0,40],"5531":["Water tiara",26,0,40],"5535":["Earth tiara",7,0,40],"5537":["Fire tiara",24,0,40],"7936":["Pure essence",2,0,30000],"7938":["Dark essence fragments",0,0,0],"9075":["Astral rune",121,0,25000],"9765":["Runecraft cape",0,0,0],"12625":["Stamina potion(4)",2555,0,2000],"13513":["Book of Arcane Knowledge",0,0,0],"21880":["Wrath rune",324,0,25000],"24704":["Daeyalt essence",0,0,0],"26784":["Colossal pouch",0,0,0],"26804":["Elemental tiara",337,0,40],"26815":["Ring of the elements",795103,0,0,"Ring of the elements (uncharged)"],"26822":["Abyssal lantern",0,0,0],"26850":["Hat of the Eye",0,0,0],"26878":["Guardian fragments",0,0,0],"28929":["Sunfire rune",103,0,18000],"30771":["Aether catalyst",409,0,25000],"30843":["Aether rune",821,0,25000]},
  // [rune id, level, xp an essence, levels where you start making 2, 3, 4 and so on, kind]
  runes: [
    [556,1,5,[11,22,33,44,55,66,77,88,99],"Elemental"],
    [558,2,5.5,[14,28,42,56,70,84,98],"Elemental"],
    [555,5,6,[19,38,57,76,95],"Elemental"],
    [557,9,6.5,[26,52,78],"Elemental"],
    [554,14,7,[35,70],"Elemental"],
    [559,20,7.5,[46,92],"Elemental"],
    [564,27,8,[59],"Catalytic"],
    [28929,33,9,[49,98],"Catalytic"],
    [562,35,8.5,[74],"Catalytic"],
    [9075,40,8.7,[82],"Catalytic"],
    [561,44,9,[91],"Catalytic"],
    [563,54,9.5,[95],"Catalytic"],
    [560,65,10,[99],"Catalytic"],
    [565,77,10.5,[],"Catalytic"],
    [566,90,29.7,[],"Catalytic"],
    [30843,90,20,[],"Combination"],
    [21880,95,8,[],"Catalytic"],
    [4695,6,8.5,[],"Combination"],
    [4696,10,9,[],"Combination"],
    [4698,13,9.5,[],"Combination"],
    [4697,15,9.5,[],"Combination"],
    [4694,19,10,[],"Combination"],
    [4699,23,10.5,[],"Combination"]
  ],
  // Combination runes: rune id -> [rune you bring, where]
  mix: {"4694":[555,"the Fire Altar with water runes"],"4695":[555,"the Air Altar with water runes"],"4696":[557,"the Air Altar with earth runes"],"4697":[554,"the Air Altar with fire runes"],"4698":[555,"the Earth Altar with water runes"],"4699":[557,"the Fire Altar with earth runes"]},
  // [tiara, talisman, xp, wiki XP an hour]
  tiaras: [[5527,1438,25,36300],[5531,1444,30,43500],[5535,1440,32.5,47100],[5537,1442,35,50800],[26804,5516,40,58000]],
  // [level, essence your pouches hold, inventory slots they take]
  pouches: [[1, 3, 1], [25, 9, 2], [50, 18, 3], [75, 30, 4], [85, 40, 1]],
  // XP an hour by level, from the wiki
  rates: {
    gotr: [[27, 17000], [40, 25000], [49, 25000], [50, 40000], [74, 40000], [75, 50000], [84, 50000], [85, 65000], [98, 65000], [99, 70000]],   // the wiki starts at 40, so 27 to 39 is our estimate
    zmi: [[1, 20423], [9, 20423], [10, 22881], [19, 22881], [20, 24665], [24, 24665], [25, 28797], [29, 28797], [30, 31158], [39, 31158], [40, 32758], [49, 32758], [50, 42077], [59, 42077], [60, 42577], [69, 42577], [70, 45576], [74, 45576], [75, 57270], [79, 57270], [80, 58487], [84, 58487], [85, 72526], [89, 72526], [90, 74716], [98, 74716], [99, 77121]],
    zmixp: [[1, 9.39], [9, 9.39], [10, 10.52], [19, 10.52], [20, 11.34], [29, 11.34], [30, 12.27], [39, 12.27], [40, 12.9], [49, 12.9], [50, 13.47], [59, 13.47], [60, 13.63], [69, 13.63], [70, 14.59], [79, 14.59], [80, 14.9], [89, 14.9], [90, 15.35], [98, 15.35], [99, 15.58]],   // for each essence
    zmigp: [[1, 0], [74, 0], [75, 350000], [99, 400000]]
  },
  // [progression entry id, xp, Runecraft level needed, 1 = needs high levels in other skills]
  quests: [[7,500,1],[87,1000,1],[494,15000,1,1],[270,5000,1,1],[159,6000,1,1],[162,500,1],[160,9210,10],[262,5000,20,1],[178,3500,30,1],[225,8000,35],[481,5000,47,1],[332,5000,50],[363,25000,52],[339,30000,55]],
  earlyQuests: 50,
  minStep: .3,   // hours: shorter stretches stay on the previous method
  routeNote: 'Nothing here counts paying other players to run essence for you. The abyss starts with a short walk through the low-level Wilderness.',
  // Ways to train. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 4699, iron: 1, s: function(m) { return m.run || m.nobuy ? null : m.x; } },
    { id: 'gotr', n: 'Guardians of the Rift from 27', pic: 26878, iron: 1, s: function(m) { return m.gotr ? 1e9 : m.l < 27 && !m.run ? m.x : null; } },
    { id: 'zmi', n: 'Ourania Altar', pic: 7936, iron: 1, s: function(m) { return m.zmi ? 1e9 : null; } },
    { id: 'afk', n: 'Library, then bloods', pic: 13513, iron: 1, s: function(m) { return m.zeah ? 1e9 + m.l : m.lib ? 1e8 : m.l < 20 && !m.run ? m.x : null; } },
    { id: 'gp', n: 'Most profit', money: 1, pic: 565, s: function(m) { return m.run || m.unsure ? null : m.x >= 25000 ? Math.max(1, m.real + 3000) : m.x / 1e6; } }
  ],
  combos: [
    ['Crafting', 'Guardians of the Rift', 'Gives about 6,200 Crafting and 3,200 Mining XP an hour at 85, on top of the Runecraft XP.', [334]],
    ['Mining', 'Daeyalt essence', 'Gives 50% more XP than pure essence. You mine about 4,000 an hour. Needs 60 Mining.', [340]],
    ['Firemaking', 'Abyssal lantern', 'Burn magic logs in it for 10% more runes, blisterwood for 20% more blood runes, or redwood to stop pouches wearing out.', [334]],
    ['Magic', 'Magic Imbue', 'Lets you make combination runes without a talisman. Needs 82 Magic.', [270]],
    ['Agility', 'Shortcuts', '66 for cosmic runes, 74 and 93 for the blood altar in Darkmeyer.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [26850, '60% more runes with the full set. No extra XP. Costs 1,350 abyssal pearls', 'Guardians of the Rift', 334, 'Raiments of the Eye'],
    [5509, 'Small holds 3, medium 6 from 25, large 9 from 50 and giant 12 from 75', 'The abyss', 87],
    [26784, 'Replaces the other four and holds 40 at 85', 'Needle from Guardians of the Rift, 750 pearls', 334],
    [5521, 'Stops combination runes failing. 16 charges', 'Grand Exchange', 0],
    [26822, 'Burn different logs in it for more runes', 'Guardians of the Rift, 1,500 pearls', 334],
    [26815, 'Teleports to the four elemental altars', 'Grand Exchange, or 400 pearls', 334],
    [9765, 'Works as every talisman, and stops pouches wearing out while you fill them', '99 Runecraft', 0]
  ],
  ironman: [
    'Rune Mysteries, Enter the Abyss and Temple of the Eye come first. Temple of the Eye alone gives 9,210 XP.',
    'Stay at Guardians of the Rift until you have the Raiments of the Eye. It gives you runes and needs no essence.',
    'If you need essence, the Scar mine gives about 10,000 an hour.',
    'The Arceuus Library needs nothing at all, but wait until about 20.',
    'Bloods from 77 in Arceuus also need no essence, only 38 Mining and Crafting.'
  ],
  imNote: '',
  settings: [['eye', 'Raiments of the Eye', false], ['zeah', 'Sins of the Father done', true], ['cape', 'Achievement diary cape', false]],
  sources: [['Runecraft training', 'Runecraft_training'], ['Runecraft', 'Runecraft'], ['Ironman Runecraft', 'Ironman_Guide/Runecraft'], ['Guardians of the Rift', 'Guardians_of_the_Rift'], ['Guardians profit', 'Money_making_guide/Guardians_of_the_Rift'], ['Mud runes', 'Money_making_guide/Crafting_mud_runes'], ['Blood runes', 'Money_making_guide/Crafting_blood_runes'], ['Death runes', 'Money_making_guide/Crafting_death_runes_through_the_Abyss'], ['Aether runes', 'Money_making_guide/Crafting_aether_runes']],
  groupLabel: 'Kind', kindLabel: 'Level',
  methodNote: 'Rates are for your level, or the level a method opens if you are below it. Pouch sizes and extra runes per essence are counted at every level. Rates between the wiki\'s own levels are worked out from its trips an hour. The abyssal lantern isn\'t counted: it adds 10% more runes. Ourania profit is the wiki\'s figure, and only given for 75 and up.',
  places: ['Altar', 'Abyss', 'Ourania Altar', 'Temple of the Eye', 'Arceuus', 'Darkmeyer', 'Lunar Isle', "Myths' Guild", 'Karamja'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  find: function(n) { var g = this; return g.runes.find(function(r) { return g.items[r[0]][0] === n; }); },
  group: function(n) { var r = this.find(n); return r ? r[4] : /tiara$/.test(n) ? 'Tiaras' : 'Other'; },
  kind: function(n) { var r = this.find(n), l = r ? r[1] : 1; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function(n) { return /rune$/.test(n) ? 'Rune' : 'Parts'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },
  // Essence in one trip, with some slots used for other things, and runes from one essence, at a level
  hold: function(l, used) { var p = this.pouches.filter(function(p) { return p[0] <= l; }).pop(); return 28 - p[2] - used + p[1]; },
  per: function(id, l) { return 1 + this.runes.find(function(r) { return r[0] === id; })[3].filter(function(x) { return x <= l; }).length; },

  recipes: function(o) {
    var g = this, k = o.eye ? 1.6 : 1;
    return g.runes.map(function(r) {
      var id = r[0], x = g.mix[id], n = g.per(id, Math.max(o.level, r[1]));
      if (id === 566) return { id: id, l: r[1], xa: r[2], made: k, gather: 1, mats: [], note: 'Made in Arceuus from dense essence you mine yourself. The XP is for each rune before the outfit.' };
      return { id: id, l: r[1], xa: r[2], made: n * k, mats: x ? [[7936, 1], [x[0], 1], [5521, 1 / 512]].slice(0, 2) : id === 30843 ? [[7936, 1], [566, 1], [30771, k]] : [[7936, 1]],
        note: x ? 'Made at ' + x[1] + '. You also need binding necklaces, and a talisman or Magic Imbue.' : id === 30843 ? 'Also needs binding necklaces and Magic Imbue.' : id === 28929 ? 'Also needs a fire rune and a sunfire splinter for each essence.' : id === 565 ? 'With pure essence in Darkmeyer. Arceuus blood runes give 23.8 XP each and need no essence.' : r[3].length ? 'You make ' + n + ' an essence at level ' + Math.max(o.level, r[1]) + '. More at ' + r[3].join(', ') + '.' : '' };
    }).filter(function(c) { return c.id !== 28929; }).concat(g.tiaras.map(function(t) { return { id: t[0], l: 1, xa: t[2], made: 1, mats: [[t[1], 1], [5525, 1]] }; }));
  },
  // Actions an hour for calculator items with no training method of their own. [rate, 1 if borrowed from something similar]
  pace: function(c, o) {
    if ([556, 558, 555, 557, 554, 559, 4695, 4696, 4697].indexOf(c.id) < 0) return 0;
    var l = Math.max(o.level, c.l), mix = this.mix[c.id];
    if (c.id === 556) return [11352 * this.hold(l, 0) / this.hold(99, 0), 0];   // 11,352 essence an hour with every pouch on the wiki
    return [mix ? 155 * this.hold(l, 4) : 50 * this.hold(l, 0), 1];             // like lava runes, or 50 trips through the Abyss
  },
  // Training methods: see skill_smithing.js for what each field means. run: pays other players
  methods: function(o) {
    var g = this, R = g.rates, out = [], im = o.ironman, k = o.eye ? 1.6 : 1;
    function lv(l) { return Math.max(o.level, l); }
    // Measured in XP. t: rate table. out and mats are for each point of XP
    function add(m, t) { m.x = g.at(t, lv(m.l)); m.xa = 1; m.vague = 1; m.mats = m.mats || []; m.out = im ? [] : m.out || []; m.own = im; if (!m.mats.length && !m.out.length && !m.coins && m.gfix == null) m.gx = 1e-9; out.push(m); }
    // Trips to an altar. trips an hour, inventory slots used, extra materials and gp for each trip
    function altar(m, id, trips, used, more, gp) {
      var r = g.runes.find(function(z) { return z[0] === id; }), l = lv(m.l), ess = g.hold(l, used), x = g.mix[id];
      m.main = id; m.group = r[4]; m.xa = r[2]; m.x = trips * ess * r[2]; m.count = 1; m.own = im;
      m.mats = [[7936, 1]].concat(x ? [[x[0], 1]] : [], (more || []).map(function(q) { return [q[0], q[1] / ess]; })); m.coins = -(gp || 0) / ess;
      m.out = [[id, g.per(id, l) * k]]; out.push(m); return m;
    }
    add({ n: 'Arceuus Library', main: 13513, group: 'Activities', p: 'Arceuus', l: 1, e: 2, lib: 1, tip: 'Find the books the customers ask for. Each one gives 5 times your level in XP. This is for 125 an hour; the wiki gives 100 to 150.' }, [[1, 625], [99, 61875]]);
    g.tiaras.forEach(function(t) { var n = g.items[t[0]][0]; out.push({ n: n + 's', main: t[0], group: 'Tiaras', p: 'Altar', l: 1, x: t[3], xa: t[2], e: 2, count: 1, own: im, mats: [[t[1], 1], [5525, 1]], out: [[t[0], 1]], tip: 'Use a talisman and tiara on the altar.' }); });
    add({ n: 'Ourania Altar', main: 7936, group: 'Activities', p: 'Ourania Altar', l: 1, e: 3, zmi: 1, gfix: g.at(R.zmigp, lv(1)), tip: 'Gives a mix of runes and about 1.7 times the XP. Needs Lunar Diplomacy and 71 Magic for the teleport.' }, R.zmi);
    // Daeyalt: 1.5 times the XP, with the time to mine it at 4,000 an hour added in
    var zx = g.at(R.zmixp, lv(1)) * 1.5, za = g.at(R.zmi, lv(1)) * 1.5;
    if (o.zeah) out.push({ n: 'Ourania Altar, daeyalt essence', main: 24704, group: 'Activities', p: 'Ourania Altar', l: 1, e: 3, need: 340, x: 1 / (1 / za + 1 / (4000 * zx)), xa: 1, vague: 1, own: im, mats: [], out: [], gx: 1e-9, unsure: 1, tip: 'Includes the time to mine the essence at 4,000 an hour. At the altar alone it is ' + Math.round(za / 1000) + ',000 XP an hour. Needs 60 Mining.' });
    var sc = g.at(R.gotr, lv(27)) / 65000, gl = lv(27);
    add({ n: 'Guardians of the Rift', main: 26878, group: 'Activities', p: 'Temple of the Eye', l: 27, e: 2, gotr: 1, need: 160,
      out: [[4698, 2419, 13], [4694, 1814, 19], [565, 604, 77], [560, 604, 65], [561, 667, 44], [563, 604, 54], [562, 253, 35], [564, 60, 27], [26815, .162, 1]].filter(function(q) { return gl >= q[2]; }).map(function(q) { return [q[0], q[1] / 65000]; }),
      tip: 'Best from 77, when you can make blood runes. Profit is scaled from the wiki\'s figures at 85. Spend pearls on the Raiments of the Eye first.' }, R.gotr);
    // Combination runes: trips an hour come from the wiki's XP an hour. A necklace lasts 8 trips with pouches
    altar({ n: 'Mud runes', p: 'Altar', l: 13, e: 3, tip: 'Take water runes to the Earth Altar. Needs 82 Magic for Magic Imbue, or a talisman each trip.' }, 4698, lv(13) < 50 ? 172 : 164, 4, [[9075, 2], [5521, .125]], 138);
    altar({ n: 'Steam runes', p: 'Altar', l: 19, e: 3, tip: 'Take water runes to the Fire Altar. Needs 82 Magic for Magic Imbue, or a talisman each trip.' }, 4694, lv(19) < 50 ? 160 : 153, 4, [[9075, 2], [5521, .125]], 138);
    altar({ n: 'Lava runes', p: 'Altar', l: 23, e: 3, tip: 'Take earth runes to the Fire Altar. Needs 82 Magic for Magic Imbue, or a talisman each trip.' }, 4699, lv(23) < 50 ? 160 : 153, 4, [[9075, 2], [5521, .125]], 138);
    add({ n: 'Lava runes with paid runners', main: 4699, group: 'Combination', p: 'Altar', l: 23, e: 3, run: 1, unsure: 1, gfix: -13500000, tip: 'Four players bring you essence while you stand at the altar. They usually charge 12 to 15 million gp an hour.' }, [[23, 280000]]);
    altar({ n: 'Cosmic runes', p: 'Altar', l: 27, e: 2, tip: 'Doubles at 59. The pace assumes 66 Agility for the shortcuts. Needs Lost City.' }, 564, 60, 0);
    altar({ n: 'Chaos runes', p: 'Abyss', l: 35, e: 3, stam: 7.5, tip: 'Doubles at 74.' }, 562, 50, 0);
    altar({ n: 'Astral runes', p: 'Lunar Isle', l: 40, e: 2, stam: 4, tip: 'Doubles at 82. Needs Lunar Diplomacy.' }, 9075, 90, 0);
    altar({ n: 'Nature runes', p: o.cape ? 'Karamja' : 'Abyss', l: 44, e: o.cape ? 2 : 3, stam: 4, tip: 'Doubles at 91. ' + (o.cape ? 'Teleports with the achievement diary cape, for 120 trips an hour.' : 'About 55 trips an hour. The achievement diary cape makes it 120.') }, 561, o.cape ? 120 : 55, 3);
    altar({ n: 'Law runes', p: 'Abyss', l: 54, e: 3, stam: 4, tip: 'Doubles at 95. Needs Troll Stronghold.' }, 563, 50, 0);
    altar({ n: 'Death runes', p: 'Abyss', l: 65, e: 3, stam: 4, tip: 'Doubles at 99. Needs Mourning\'s End Part II.' }, 560, 50, 0);
    out.push({ n: 'Blood runes, Arceuus', main: 565, group: 'Catalytic', p: 'Arceuus', l: 77, e: 1, zeah: 1, x: 36000, xa: 23.8, count: 1, own: im, mats: [], out: [[565, k]], tip: 'You mine and chisel the essence yourself. Also about 5,800 Crafting and 4,200 Mining XP an hour. Needs 38 in both. The pace assumes 73 Agility.' });
    if (o.zeah) altar({ n: 'Blood runes, Darkmeyer', p: 'Darkmeyer', l: 77, e: 2, need: 340, stam: 4, tip: 'About 70 trips an hour with the 74 Agility shortcut. A blood essence adds half as many runes again, and isn\'t counted.' }, 565, 70, 1);
    out.push({ n: 'Soul runes, Arceuus', main: 566, group: 'Catalytic', p: 'Arceuus', l: 90, e: 1, zeah: 1, x: 44000, xa: 29.7, count: 1, own: im, mats: [], out: [[566, k]], tip: 'The same as Arceuus blood runes, but better XP.' });
    // 1.6 catalysts an essence with the outfit: one for each rune made
    var ae = lv(90) >= 99 ? 5100 : 4950;
    out.push({ n: 'Aether runes', main: 30843, group: 'Combination', p: 'Altar', l: 90, e: 3, x: ae * 20, xa: 20, count: 1, own: im, mats: [[7936, 1], [566, 1], [30771, k], [5521, 14.06 / 4650], [9075, 150 / 4650]], out: [[30843, k]], tip: 'Take soul runes and aether catalysts to the Cosmic Altar. Needs 82 Magic, a colossal pouch and about 4 million gp of stock an hour.' });
    altar({ n: 'Wrath runes', p: "Myths' Guild", l: 95, e: 2, need: 352, stam: 4, tip: 'Teleport with a mythical cape and bring dragonfire protection. Needs Dragon Slayer II.' }, 21880, 80, 1);
    return out;
  },

  // XP an hour by level for the main methods, then bird houses
  extra: [{
    id: 'rates', title: 'XP an hour as you level', noun: 'methods', intro: 'How each method speeds up as your pouches grow.',
    head: [['Method'], ['40', 'r'], ['50', 'r'], ['60', 'r'], ['70', 'r'], ['80', 'r'], ['90', 'r'], ['99', 'r']],
    rows: function(o) {
      var g = this, at = [40, 50, 60, 70, 80, 90, 99], cols = at.map(function(l) { return g.methods(Object.assign({}, o, { level: l })); });
      return cols[6].slice().sort(function(a, b) { return a.l - b.l; }).filter(function(m) { return m.l >= 15; }).map(function(m) {
        return { id: m.main, n: m.n, l: m.l, no: m.l > o.level, c: cols.map(function(c, i) { var e = c.find(function(x) { return x.n === m.n; }); return at[i] < m.l ? '' : Math.round(e.x / 100) / 10 + 'k'; }) };
      });
    }
  }, {
    id: 'runs', title: 'Runes from one essence', noun: 'runes', intro: 'You start making extra runes at these levels. The value is one essence at your level, before the cost of the essence.',
    head: [['Rune'], ['XP each', 'r'], ['At your level', 'r'], ['Worth', 'r'], ['Next extra rune', 'r']],
    rows: function(o) {
      var g = this, k = o.eye ? 1.6 : 1;
      return g.runes.filter(function(r) { return r[3].length; }).map(function(r) {
        var l = Math.max(o.level, r[1]), n = g.per(r[0], l), next = r[3].find(function(x) { return x > l; });
        return { id: r[0], n: g.items[r[0]][0], l: r[1], no: r[1] > o.level, c: [r[2], (Math.round(n * k * 10) / 10), Math.round(n * k * o.price(r[0]) * .98).toLocaleString('en-GB') + ' gp', next ? 'Level ' + next : 'Done'] };
      });
    }
  }]
};
