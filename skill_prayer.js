// ============================================================
// skill_prayer.js — ProgressScape
// Prayer guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per bone: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Pay-to-play and
// Free-to-play Prayer training, Ectofuntus, Blessed bone shards), checked December 2026. Item ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Prayer',
  noProfit: 1,     // bones are used up
  topPlace: 1,     // the info box names the place as well as the bone
  example: 536,    // item the calculator opens on: dragon bones
  intro: function(r) {
    var f = r.of('fast'), v = r.of('value'), c = r.of('chaos');
    return 'Prayer costs a lot, and how you use the bones matters as much as which ones you buy. The easier quests get you to level ' + r.quest + '. The fastest safe route offers ' + f.main.join(' and ') + ' at a gilded altar: about ' + f.hours + ' and ' + f.cost + ' gp at today\'s prices. The best value safe route is mostly ' + v.main.join(' and ') + ', which takes ' + v.hours + ' and costs ' + v.cost + '. The Chaos Temple makes bones go twice as far (' + c.hours + ', ' + c.cost + '), but it is in the Wilderness and players will attack you.';
  },
  facts: [['Type', 'Combat'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Cheapest XP now', function(r) { return r.top('c'); }], ['Key levels', '43 protect prayers, 70 Piety, 74 Rigour, 77 Augury']],
  tints: { 'Bones': '#b8ab8a', 'Dragon and rare bones': '#c0563f', 'Ashes': '#8a62b8', 'Ensouled heads': '#3f9b86', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"526":["Bones",47,0,3000],"532":["Big bones",310,0,3000],"534":["Babydragon bones",1171,0,3000],"536":["Dragon bones",3887,0,7500],"559":["Body rune",5,0,18000],"561":["Nature rune",137,0,18000],"565":["Blood rune",289,0,25000],"566":["Soul rune",314,0,25000],"1993":["Jug of wine",4,0,6000],"4251":["Ectophial",0,0,0],"4812":["Zogre bones",920,0,3000],"4830":["Fayrg bones",5205,0,7500],"4832":["Raurg bones",5697,0,7500],"4834":["Ourg bones",47270,0,7500],"6729":["Dagannoth bones",11927,0,7500],"6812":["Wyvern bones",3752,0,7500],"9759":["Prayer cape",0,0,0],"11943":["Lava dragon bones",5940,0,7500],"13116":["Bonecrusher",0,0,0],"13448":["Ensouled goblin head",180,0,3000],"13451":["Ensouled monkey head",1608,0,3000],"13454":["Ensouled imp head",510,0,3000],"13457":["Ensouled minotaur head",217,0,3000],"13460":["Ensouled scorpion head",811,0,3000],"13463":["Ensouled bear head",725,0,3000],"13466":["Ensouled unicorn head",867,0,3000],"13469":["Ensouled dog head",1031,0,3000],"13472":["Ensouled chaos druid head",329,0,3000],"13475":["Ensouled giant head",529,0,3000],"13478":["Ensouled ogre head",846,0,3000],"13481":["Ensouled elf head",1408,0,7500],"13484":["Ensouled troll head",1094,0,7500],"13487":["Ensouled horror head",1683,0,7500],"13490":["Ensouled kalphite head",1299,0,7500],"13493":["Ensouled dagannoth head",1671,0,7500],"13496":["Ensouled bloodveld head",2529,0,3000],"13499":["Ensouled tzhaar head",4242,0,3000],"13502":["Ensouled demon head",3263,0,7500],"13505":["Ensouled aviansie head",3389,0,7500],"13508":["Ensouled abyssal head",3776,0,3000],"13511":["Ensouled dragon head",8515,0,7500],"21166":["Burning amulet(5)",1894,0,10000,"Burning amulet"],"21880":["Wrath rune",324,0,25000],"22124":["Superior dragon bones",20159,0,7500],"22780":["Wyrm bones",2459,0,7500],"22783":["Drake bones",4404,0,7500],"22786":["Hydra bones",7763,0,7500],"25438":["Zealot's helm",0,0,0],"25766":["Fiendish ashes",75,0,3000],"25769":["Vile ashes",123,0,3000],"25772":["Malicious ashes",1025,0,0],"25775":["Abyssal ashes",2057,0,7500],"25778":["Infernal ashes",4301,0,7500],"25781":["Ash sanctifier",0,0,0],"26997":["Ensouled hellhound head",3914,0,0],"28899":["Wyrmling bones",418,0,3000],"28924":["Sunfire splinters",206,0,30000,"Sunfire splinters 1"],"31726":["Strykewyrm bones",2731,0,0],"31729":["Frost dragon bones",6540,0,7500]},
  // [bone id, xp when buried, blessed shards]
  bones: [
    [526,4.5,4],
    [532,15,12],
    [28899,21,21],
    [4812,22.5,18],
    [534,30,24],
    [22780,50,42],
    [31726,60,37],
    [536,72,58],
    [6812,72,58],
    [22783,80,67],
    [4830,84,67],
    [11943,85,68],
    [4832,96,77],
    [31729,100,84],
    [22786,110,93],
    [6729,125,100],
    [4834,140,112],
    [22124,150,121]
  ],
  // [ashes id, xp when scattered]
  ashes: [
    [25766,10],
    [25769,25],
    [25772,65],
    [25775,85],
    [25778,110]
  ],
  // [head id, xp, spell]. Spells are in reanimate below.
  heads: [
    [13448,130,0],
    [13451,182,0],
    [13454,286,0],
    [13457,364,0],
    [13460,454,0],
    [13463,480,0],
    [13466,494,0],
    [13469,520,1],
    [13472,584,1],
    [13475,650,1],
    [13478,716,1],
    [13481,754,1],
    [13484,780,1],
    [13487,832,1],
    [13490,884,2],
    [13493,936,2],
    [13496,1040,2],
    [13499,1104,2],
    [13502,1170,2],
    [26997,1200,2],
    [13505,1234,3],
    [13508,1300,3],
    [13511,1560,3]
  ],
  // [name, Magic level, runes]
  reanimate: [['Basic', 16, [[559, 4], [561, 2]]], ['Adept', 41, [[559, 4], [561, 3], [566, 1]]], ['Expert', 72, [[565, 1], [561, 3], [566, 2]]], ['Master', 90, [[565, 2], [561, 4], [566, 4]]]],
  // Ways to use a bone. x: times the bury xp. rate: bones offered an hour. use: share of offered bones used up. gp: cost to un-note each one.
  ways: {
    gilded: { p: 'Gilded altar', x: 3.5, rate: 2550, use: 1, gp: 5, z: 1, e: 3, tip: 'Needs both burners lit. You can use a host\'s altar in world 330 if you don\'t have 75 Construction.' },
    chaos: { p: 'Chaos Temple', x: 3.5, rate: 2000, use: .5, gp: 50, z: 1, e: 3, tip: 'Level 38 Wilderness. Half your bones aren\'t used up on average. Only take what you can lose.' },
    bowl: { p: 'Libation bowl', rate: 1700, use: 1, gp: 10, z: 1, l: 30, e: 2, tip: 'Bless the bones, chisel them into shards, then offer them with blessed sunfire wine. Needs Children of the Sun.' },
    ecto: { p: 'Ectofuntus', x: 4, rate: 180, use: 1, gp: 0, e: 2, tip: 'You collect the slime and grind the bones yourself.' },
    spell: { p: 'Offering spell', x: 3, rate: 1800, use: 1, gp: 0, e: 2, magic: 92, tip: 'Sinister Offering, three bones a cast. Needs 92 Magic and A Kingdom Divided.' },
    bury: { p: 'Bury or scatter', x: 1, rate: 2900, use: 1, gp: 0, e: 2, tip: '' }
  },
  // [progression entry id, xp, Prayer level needed, 1 = needs high levels in other skills]
  quests: [[6, 1125, 1], [42, 500, 1], [47, 1000, 1], [25, 1000, 1], [43, 1406, 1], [78, 2000, 1], [45, 2400, 1], [127, 8000, 1], [38, 11000, 1], [191, 5000, 1, 1], [493, 10000, 1, 1], [321, 10000, 1, 1], [254, 20000, 1, 1], [111, 3000, 25], [192, 7000, 47, 1], [255, 6000, 50], [318, 38750, 50]],
  earlyQuests: 50,
  minStep: .1,   // hours: shorter stretches stay on the previous item
  // Score for "best value" routes: the lowest cost per XP once an hour of your time is given a price. Ironmen just take the fastest.
  value: function(m, S) { return m.g == null ? m.x : (m.g - S.hour) / m.x; },
  routeNote: 'If a new item would only last a few minutes, the route stays on the last one. Cards other than the fastest only use bones and ashes that trade often enough to buy.',
  // Ways to train. money: skip things that are rarely traded. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest and safe', pic: 22124, iron: 1, s: function(m) { return m.w === 'gilded' ? m.x : null; } },
    { id: 'value', n: 'Best value and safe', money: 1, pic: 536, s: function(m, S) { return m.w === 'chaos' || m.magic ? null : SKILL_GUIDE.value(m, S); } },
    { id: 'chaos', n: 'Chaos Temple (risky)', money: 1, pic: 21166, iron: 1, s: function(m, S) { return m.w === 'chaos' ? SKILL_GUIDE.value(m, S) : null; } },
    { id: 'ash', n: 'Demonic Offering', money: 1, pic: 25778, iron: 1, s: function(m, S) { return m.ash ? SKILL_GUIDE.value(m, S) : null; } },
    { id: 'heads', n: 'Ensouled heads', pic: 13511, iron: 1, s: function(m) { return m.head ? m.x : null; } }
  ],
  combos: [
    ['Magic', 'Offering spells', 'Sinister Offering gives 180 Magic XP a cast and Demonic Offering 175, at up to 600 casts an hour.', []],
    ['Magic', 'Reanimating heads', '32 to 170 Magic XP a head on top of the Prayer XP.', []],
    ['Construction', 'Gilded altar', 'Your own needs 75 Construction, which can be boosted.', [268]],
    ['Firemaking', 'Shade remains', 'Burning remains on pyre logs gives XP in both skills and keys for zealot\'s robes.', [135]],
    ['Slayer', 'Bonecrusher and ash sanctifier', 'These use bones and ashes for you while you fight, for half the usual XP.', []],
    ['Mining', 'Calcified rocks', 'Mining them in Cam Torum gives about 2,200 blessed shards an hour, worth up to 13,200 Prayer XP.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [25438, '5% chance to keep each bone at an altar, or each shard at the libation bowl, with all four pieces', 'Gold chests in the Shades of Mort\'ton catacombs', 135, "Zealot's robes"],
    [4251, 'Free teleport to the Ectofuntus', 'Ghosts Ahoy', 45],
    [21166, 'Teleports to the Lava Maze, a short run from the Chaos Temple', 'Enchanting a topaz amulet, or the Grand Exchange', 0, 'Burning amulet'],
    [13116, 'Buries bones for you as monsters drop them, for half XP', 'Hard Morytania Diary', 412],
    [25781, 'Scatters demonic ashes for you as they drop, for half XP', 'Kourend diary', 0],
    [9759, 'Works as a holy wrench', '99 Prayer', 0]
  ],
  ironman: [
    'Quests alone get you to about 37. Aim for 43 first, for the protection prayers.',
    'Green dragons are the best early source of bones: the Wilderness ones are fastest, and the Myths\' Guild ones are safe.',
    'The Chaos Temple makes your bones go twice as far. Take one inventory at a time.',
    'Hardcore ironmen can use the libation bowl or Ectofuntus, which both beat a gilded altar on XP per bone.',
    'Ironmen can\'t use another player\'s altar, so a gilded altar means 75 Construction.'
  ],
  imNote: 'Hours are for offering only, not collecting the bones.',
  settings: [['hour', 'An hour of my time is worth (gp)', 1000000, { im: 1, num: [0, 50000000] }], ['zeal', "Zealot's robes", false], ['use', 'Use the bones at', 'gilded', { at: 'calc', opts: [['gilded', 'Gilded altar'], ['chaos', 'Chaos Temple'], ['bowl', 'Libation bowl'], ['ecto', 'Ectofuntus'], ['spell', 'Offering spell'], ['bury', 'Buried or scattered']] }]],
  sources: [['Prayer training', 'Pay-to-play_Prayer_training'], ['Free-to-play Prayer training', 'Free-to-play_Prayer_training'], ['Prayer', 'Prayer'], ['Ironman Prayer', 'Ironman_Guide/Prayer'], ['Blessed bone shards', 'Blessed_bone_shards'], ['Ectofuntus', 'Ectofuntus'], ['Ensouled heads', 'Ensouled_head'], ['Sinister Offering', 'Sinister_Offering'], ['Demonic Offering', 'Demonic_Offering']],
  groupLabel: 'Kind', kindLabel: 'XP when buried', f2p: 1, makeLabel: 'Use this many',
  methodNote: 'Costs include un-noting the bones where you use them: 5 gp each for a house, 10 for the libation bowl and 50 for the Chaos Temple. Marrentill for the burners, slime and bonemeal pots aren\'t counted, and neither is anything you lose to other players.',
  places: ['Gilded altar', 'Chaos Temple', 'Libation bowl', 'Ectofuntus', 'Offering spell', 'Reanimation', 'Bury or scatter'],
  kinds: ['Under 50', '50 to 99', '100 or more'],

  group: function(n) { return /^Ensouled/.test(n) ? 'Ensouled heads' : /ashes$/.test(n) ? 'Ashes' : /^(Bones|Big bones|Wyrmling bones|Zogre bones|Babydragon bones|Wyrm bones|Strykewyrm bones)$/.test(n) ? 'Bones' : /bones$/.test(n) ? 'Dragon and rare bones' : 'Other'; },
  kind: function(n) { var g = this, a = g.bones.concat(g.ashes, g.heads).find(function(k) { return g.items[k[0]][0] === n; }), x = a ? a[1] : 0; return x < 50 ? g.kinds[0] : x < 100 ? g.kinds[1] : g.kinds[2]; },
  shape: function(n) { return /bones$/i.test(n) ? 'Bow' : /ashes$/.test(n) ? 'Ore' : /rune$/.test(n) ? 'Ammo' : /wine/i.test(n) ? 'Potion' : 'Other'; },
  // One bone used one way: xp for each offer, xp for each bone used up, and what it takes
  offer: function(b, w, zeal) {
    var k = this.ways[w], x = w === 'bowl' ? b[2] * 6 : b[1] * k.x, mats = [[b[0], 1]];
    if (w === 'bowl') mats.push([1993, b[2] / 400], [28924, b[2] / 200]);
    if (w === 'spell') mats.push([21880, 1 / 3], [565, 1 / 3]);
    return { x: x, xa: x / (k.use * (zeal && k.z ? .95 : 1)), mats: mats };
  },

  recipes: function(o) {
    var g = this, w = g.ways[o.use] ? o.use : 'gilded', k = g.ways[w], out = [];
    g.bones.forEach(function(b) { var f = g.offer(b, w, o.zeal); out.push({ id: b[0], l: Math.max(k.l || 1, b[0] === 22124 ? 70 : 1), xa: f.xa, made: 1, used: 1, extra: k.gp, mats: f.mats, note: w === 'chaos' ? 'This is the average for each bone used up, because half aren\'t.' : w === 'bowl' ? 'Each bone breaks into ' + b[2] + ' shards. A jug of blessed sunfire wine covers 400 shards and takes 2 sunfire splinters.' : k.tip }); });
    g.ashes.forEach(function(a) { var s = w === 'spell'; out.push({ id: a[0], l: 1, xa: a[1] * (s ? 3 : 1), made: 1, used: 1, mats: s ? [[a[0], 1], [21880, 1 / 3], [566, 1 / 3]] : [[a[0], 1]], note: s ? 'Demonic Offering, three a cast. Needs 84 Magic.' : 'Ashes can only be scattered, or used with the offering spell for three times the XP.' }); });
    g.heads.forEach(function(h) { var r = g.reanimate[h[2]]; out.push({ id: h[0], l: 1, xa: h[1], made: 1, used: 1, mats: [[h[0], 1]].concat(r[2]), note: r[0] + ' Reanimation, needs ' + r[1] + ' Magic. You get the Prayer XP when you kill the monster.' }); });
    return out;
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, out = [], im = o.ironman;
    function add(m) { m.group = g.group(g.items[m.main][0]); m.n = g.items[m.main][0] + (m.head ? 's' : ''); m.own = im; m.out = []; m.count = 1; out.push(m); }
    g.bones.forEach(function(b) { Object.keys(g.ways).forEach(function(w) {
      var k = g.ways[w], f = g.offer(b, w, o.zeal);
      add({ main: b[0], p: k.p, w: w, magic: k.magic, l: Math.max(k.l || 1, b[0] === 22124 ? 70 : 1), x: f.x * k.rate, xa: f.xa, extra: k.gp, e: k.e, mats: f.mats, f2p: w === 'bury' && b[1] < 16, tip: im && w === 'gilded' ? 'Needs both burners lit, and your own altar at 75 Construction.' : k.tip });
    }); });
    g.ashes.forEach(function(a) {
      add({ main: a[0], p: 'Bury or scatter', w: 'bury', l: 1, x: 2900 * a[1], xa: a[1], e: 2, mats: [[a[0], 1]], f2p: a[1] < 26, tip: '' });
      add({ main: a[0], p: 'Offering spell', w: 'spell', ash: 1, magic: 84, l: 1, x: 1800 * a[1] * 3, xa: a[1] * 3, e: 2, mats: [[a[0], 1], [21880, 1 / 3], [566, 1 / 3]], tip: 'Demonic Offering, three a cast. Needs 84 Magic and A Kingdom Divided.' });
    });
    g.heads.forEach(function(h) { var r = g.reanimate[h[2]]; add({ main: h[0], p: 'Reanimation', sub: r[1] + ' Magic', head: 1, magic: r[1], l: 1, x: 220 * h[1], xa: h[1], e: 2, mats: [[h[0], 1]].concat(r[2]), tip: 'Needs ' + r[1] + ' Magic. About 220 kills an hour.' }); });
    return out;
  },

  // XP for each bone, by where it is used
  extra: {
    id: 'bones', title: 'XP for each bone', noun: 'bones', intro: 'What one bone is worth in each place. The Chaos Temple column allows for the half that aren\'t used up.',
    head: [['Bone'], ['Bury', 'r'], ['Offering spell', 'r'], ['Gilded altar', 'r'], ['Ectofuntus', 'r'], ['Libation bowl', 'r'], ['Chaos Temple', 'r']],
    rows: function(o) {
      var g = this;
      return g.bones.map(function(b) { var l = b[0] === 22124 ? 70 : 1; return { id: b[0], l: l, no: l > o.level, c: ['bury', 'spell', 'gilded', 'ecto', 'bowl', 'chaos'].map(function(w) { return +g.offer(b, w, o.zeal).xa.toFixed(1); }) }; });
    }
  }
};
