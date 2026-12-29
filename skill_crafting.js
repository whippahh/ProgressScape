// ============================================================
// skill_crafting.js — ProgressScape
// Crafting guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per item: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Pay-to-play Crafting
// training, Ironman Guide/Crafting), checked December 2026. Item ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Crafting',
  example: 1397,   // item the calculator opens on: air battlestaff
  intro: function(r) {
    var c = r.of('cheap');
    return 'Crafting covers leather, gems, glass, jewellery and battlestaves. A long list of quests gets you to level ' + r.quest + '. The fastest route from there takes about ' + r.hours + ' in all and ' + r.of('fast').word + ' ' + r.cost + ' gp at today\'s prices, mostly on ' + r.of('fast').main.join(' and ') + '. The cheapest quick route is mostly ' + c.main.join(' and ') + ': about ' + c.hours + ', and it ' + c.word + ' ' + c.cost + '.';
  },
  facts: [['Type', 'Artisan'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['No supplies needed', 'Dorgesh-Kaan lamps']],
  // Pictures of the thing itself, where the item it gives would be misleading. = means the wiki's picture is already small
  shots: { "Golem crafting": "Golem crafting" },
  tints: { 'Leather and hides': '#b0733f', 'Gems': '#c0563f', 'Glass': '#5fb3c4', 'Battlestaves': '#5b8fd0', 'Jewellery': '#d6a92e', 'Spinning and weaving': '#8fa35a', 'Amethyst': '#8a62b8', 'Activities': '#3f9b86', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"229":["Vial",4,1,13000],"401":["Seaweed",6,1,13000],"567":["Unpowered orb",50,60,10000],"569":["Fire orb",1454,180,11000],"571":["Water orb",1044,180,11000],"573":["Air orb",1852,180,11000],"575":["Earth orb",1096,180,11000],"1059":["Leather gloves",2,3,125],"1061":["Leather boots",42,3,125],"1063":["Leather vambraces",12,10,125],"1065":["Green d'hide vambraces",1553,1500,125],"1095":["Leather chaps",6,12,125],"1099":["Green d'hide chaps",2272,2340,125],"1129":["Leather body",20,12,125],"1131":["Hardleather body",6,102,125],"1135":["Green d'hide body",4300,4680,125],"1167":["Leather cowl",5,14,125],"1169":["Coif",64,120,125],"1391":["Battlestaff",7725,4200,11000],"1393":["Fire battlestaff",8743,9300,18000],"1395":["Water battlestaff",8708,9300,18000],"1397":["Air battlestaff",8806,9300,18000],"1399":["Earth battlestaff",8806,9300,18000],"1601":["Diamond",1570,1200,11000],"1603":["Ruby",730,600,13000],"1605":["Emerald",357,300,13000],"1607":["Sapphire",194,150,13000],"1609":["Opal",145,60,13000],"1611":["Jade",280,90,13000],"1613":["Red topaz",902,120,11000],"1615":["Dragonstone",10646,6000,11000],"1617":["Uncut diamond",2224,120,10000],"1619":["Uncut ruby",992,60,10000],"1621":["Uncut emerald",404,30,10000],"1623":["Uncut sapphire",195,15,10000],"1625":["Uncut opal",64,12,10000],"1627":["Uncut jade",66,18,10000],"1629":["Uncut red topaz",632,24,10000],"1631":["Uncut dragonstone",12552,600,10000],"1635":["Gold ring",110,210,18000],"1637":["Sapphire ring",366,540,10000],"1639":["Emerald ring",542,765,10000],"1641":["Ruby ring",1002,1215,10000],"1643":["Diamond ring",1800,2115,10000],"1645":["Dragonstone ring",10886,10575,10000],"1654":["Gold necklace",140,270,18000],"1656":["Sapphire necklace",386,630,18000],"1658":["Emerald necklace",570,855,18000],"1660":["Ruby necklace",994,1305,18000],"1662":["Diamond necklace",1942,2205,18000],"1664":["Dragon necklace",10944,11025,10000],"1673":["Gold amulet (u)",134,210,18000],"1675":["Sapphire amulet (u)",362,540,10000],"1677":["Emerald amulet (u)",567,765,10000],"1679":["Ruby amulet (u)",998,1215,10000],"1681":["Diamond amulet (u)",1803,2115,10000],"1683":["Dragonstone amulet (u)",10627,10575,10000],"1734":["Thread",6,1,18000],"1741":["Leather",165,1,13000],"1743":["Hard leather",154,1,13000],"1745":["Green dragon leather",1670,30,13000],"1775":["Molten glass",99,1,13000],"1777":["Bow string",128,6,13000],"1779":["Flax",2,3,13000],"1781":["Soda ash",10,1,13000],"1783":["Bucket of sand",8,1,13000],"1919":["Beer glass",22,1,10000],"2355":["Silver bar",119,90,10000],"2357":["Gold bar",96,180,10000],"2487":["Blue d'hide vambraces",2610,1800,125],"2489":["Red d'hide vambraces",1818,2160,70],"2491":["Black d'hide vambraces",1801,2592,70],"2493":["Blue d'hide chaps",2156,2592,125],"2495":["Red d'hide chaps",2725,3108,70],"2497":["Black d'hide chaps",2973,3732,70],"2499":["Blue d'hide body",4834,5616,125],"2501":["Red d'hide body",5732,6738,70],"2503":["Black d'hide body",7098,8088,70],"2505":["Blue dragon leather",2070,42,13000],"2507":["Red dragon leather",2624,54,11000],"2509":["Black dragon leather",3786,66,11000],"4525":["Empty oil lamp",11,15,10000],"4527":["Empty candle lantern",6,6,10000],"4542":["Lantern lens",6,42,10000],"5525":["Tiara",87,60,10000],"5931":["Jute fibre",1158,3,13000],"6667":["Empty fishbowl",57,1,100],"9075":["Astral rune",114,30,25000],"9780":["Crafting cape",0,59400,0],"9781":["Crafting cape(t)",0,59400,0],"10980":["Empty light orb",0,150,0],"11069":["Gold bracelet",218,330,18000],"11072":["Sapphire bracelet",461,690,10000],"11076":["Emerald bracelet",595,915,10000],"11085":["Ruby bracelet",1120,1395,10000],"11092":["Diamond bracelet",1894,2295,10000],"11115":["Dragonstone bracelet",11294,11475,10000],"21081":["Opal ring",610,630,10000],"21084":["Jade ring",314,765,10000],"21087":["Topaz ring",1352,855,10000],"21090":["Opal necklace",681,630,10000],"21093":["Jade necklace",822,765,10000],"21096":["Topaz necklace",666,855,10000],"21099":["Opal amulet (u)",196,540,10000],"21102":["Jade amulet (u)",1106,630,10000],"21105":["Topaz amulet (u)",1352,765,10000],"21117":["Opal bracelet",842,690,10000],"21120":["Jade bracelet",511,780,10000],"21123":["Topaz bracelet",1375,900,10000],"21338":["Amethyst bolt tips",150,96,11000,"Amethyst bolt tips 1"],"21347":["Amethyst",2794,2340,13000],"21350":["Amethyst arrowtips",192,147,10000],"21352":["Amethyst javelin tips",566,912,10000,"Amethyst javelin tips 1"],"21504":["Giant seaweed",44,1,11000],"21652":["Drift net",2884,12,600],"25853":["Amethyst dart tip",352,120,11000],"29920":["Costume needle",0,0,0],"31457":["Hemp",861,18,13000],"31460":["Cotton boll",1238,60,0],"31463":["Linen yarn",16,3,13000],"31466":["Hemp yarn",900,21,13000],"31469":["Cotton yarn",653,72,11000],"31472":["Bolt of linen",498,12,13000],"31475":["Bolt of canvas",1436,60,13000],"31478":["Bolt of cotton",874,240,13000],"34024":["Jeweller's chisel",0,60000,0]},
  // [id, level, xp for one action, materials, group, made, actions an hour (0 = calculator only)]
  makes: [
    [1059,1,13.8,[[1741,1]],"Leather and hides",1,2000],
    [1061,7,16.3,[[1741,1]],"Leather and hides",1,2000],
    [1167,9,18.5,[[1741,1]],"Leather and hides",1,2000],
    [1063,11,22,[[1741,1]],"Leather and hides",1,2000],
    [1129,14,25,[[1741,1]],"Leather and hides",1,2000],
    [1095,18,27,[[1741,1]],"Leather and hides",1,2000],
    [1131,28,35,[[1743,1]],"Leather and hides",1,0],
    [1169,38,37,[[1741,1]],"Leather and hides",1,0],
    [1065,57,62,[[1745,1]],"Leather and hides",1,0],
    [1099,60,124,[[1745,2]],"Leather and hides",1,0],
    [1135,63,186,[[1745,3]],"Leather and hides",1,1705],
    [2487,66,70,[[2505,1]],"Leather and hides",1,0],
    [2493,68,140,[[2505,2]],"Leather and hides",1,0],
    [2499,71,210,[[2505,3]],"Leather and hides",1,1705],
    [2489,73,78,[[2507,1]],"Leather and hides",1,0],
    [2495,75,156,[[2507,2]],"Leather and hides",1,0],
    [2501,77,234,[[2507,3]],"Leather and hides",1,1705],
    [2491,79,86,[[2509,1]],"Leather and hides",1,0],
    [2497,82,172,[[2509,2]],"Leather and hides",1,0],
    [2503,84,258,[[2509,3]],"Leather and hides",1,1705],
    [1609,1,15,[[1625,1]],"Gems",1,0],
    [1611,13,20,[[1627,1]],"Gems",1,0],
    [1613,16,25,[[1629,1]],"Gems",1,0],
    [1607,20,50,[[1623,1]],"Gems",1,2780],
    [1605,27,67.5,[[1621,1]],"Gems",1,2780],
    [1603,34,85,[[1619,1]],"Gems",1,2780],
    [1601,43,107.5,[[1617,1]],"Gems",1,2780],
    [1615,55,137.5,[[1631,1]],"Gems",1,2780],
    [1919,1,17.5,[[1775,1]],"Glass",1,1750],
    [4527,4,19,[[1775,1]],"Glass",1,1750],
    [4525,12,25,[[1775,1]],"Glass",1,1750],
    [229,33,35,[[1775,1]],"Glass",1,1750],
    [6667,42,42.5,[[1775,1]],"Glass",1,1750],
    [567,46,52.5,[[1775,1]],"Glass",1,1750],
    [4542,49,55,[[1775,1]],"Glass",1,1750],
    [10980,87,70,[[1775,1]],"Glass",1,1750],
    [1395,54,100,[[1391,1],[571,1]],"Battlestaves",1,2450],
    [1399,58,112.5,[[1391,1],[575,1]],"Battlestaves",1,2450],
    [1393,62,125,[[1391,1],[569,1]],"Battlestaves",1,2450],
    [1397,66,137.5,[[1391,1],[573,1]],"Battlestaves",1,2450],
    [1635,5,15,[[2357,1]],"Jewellery",1,1600],
    [1654,6,20,[[2357,1]],"Jewellery",1,1600],
    [11069,7,25,[[2357,1]],"Jewellery",1,1600],
    [1673,8,30,[[2357,1]],"Jewellery",1,1600],
    [5525,23,52.5,[[2355,1]],"Jewellery",1,1600],
    [21081,1,10,[[2355,1],[1609,1]],"Jewellery",1,1400],
    [21090,16,35,[[2355,1],[1609,1]],"Jewellery",1,1400],
    [21117,22,45,[[2355,1],[1609,1]],"Jewellery",1,1400],
    [21099,27,55,[[2355,1],[1609,1]],"Jewellery",1,1400],
    [21084,13,32,[[2355,1],[1611,1]],"Jewellery",1,1400],
    [21093,25,54,[[2355,1],[1611,1]],"Jewellery",1,1400],
    [21120,29,60,[[2355,1],[1611,1]],"Jewellery",1,1400],
    [21102,34,70,[[2355,1],[1611,1]],"Jewellery",1,1400],
    [21087,16,35,[[2355,1],[1613,1]],"Jewellery",1,1400],
    [21096,32,70,[[2355,1],[1613,1]],"Jewellery",1,1400],
    [21123,38,75,[[2355,1],[1613,1]],"Jewellery",1,1400],
    [21105,45,80,[[2355,1],[1613,1]],"Jewellery",1,1400],
    [1637,20,40,[[2357,1],[1607,1]],"Jewellery",1,1400],
    [1656,22,55,[[2357,1],[1607,1]],"Jewellery",1,1400],
    [11072,23,60,[[2357,1],[1607,1]],"Jewellery",1,1400],
    [1675,24,65,[[2357,1],[1607,1]],"Jewellery",1,1400],
    [1639,27,55,[[2357,1],[1605,1]],"Jewellery",1,1400],
    [1658,29,60,[[2357,1],[1605,1]],"Jewellery",1,1400],
    [11076,30,65,[[2357,1],[1605,1]],"Jewellery",1,1400],
    [1677,31,70,[[2357,1],[1605,1]],"Jewellery",1,1400],
    [1641,34,70,[[2357,1],[1603,1]],"Jewellery",1,1400],
    [1660,40,75,[[2357,1],[1603,1]],"Jewellery",1,1400],
    [11085,42,80,[[2357,1],[1603,1]],"Jewellery",1,1400],
    [1679,50,85,[[2357,1],[1603,1]],"Jewellery",1,1400],
    [1643,43,85,[[2357,1],[1601,1]],"Jewellery",1,1400],
    [1662,56,90,[[2357,1],[1601,1]],"Jewellery",1,1400],
    [11092,58,95,[[2357,1],[1601,1]],"Jewellery",1,1400],
    [1681,70,100,[[2357,1],[1601,1]],"Jewellery",1,1400],
    [1645,55,100,[[2357,1],[1615,1]],"Jewellery",1,1400],
    [1664,72,105,[[2357,1],[1615,1]],"Jewellery",1,1400],
    [11115,74,110,[[2357,1],[1615,1]],"Jewellery",1,1400],
    [1683,80,150,[[2357,1],[1615,1]],"Jewellery",1,1400],
    [21338,83,60,[[21347,1]],"Amethyst",15,2750],
    [21350,85,60,[[21347,1]],"Amethyst",15,2750],
    [21352,87,60,[[21347,1]],"Amethyst",5,2750],
    [25853,89,60,[[21347,1]],"Amethyst",8,2750],
    [1777,10,15,[[1779,1]],"Spinning and weaving",1,0],
    [21652,26,55,[[5931,2]],"Spinning and weaving",1,1000]
  ],
  // [progression entry id, xp, Crafting level needed]. Other requirements are read from data.js.
  quests: [[3, 150, 1], [26, 200, 1], [34, 500, 1], [134, 600, 1], [4, 600, 1], [15, 750, 1], [71, 1000, 1], [154, 1000, 1], [39, 1406, 1], [196, 1500, 1], [126, 2250, 1], [149, 2812, 1], [81, 5000, 1], [109, 2500, 12], [255, 3000, 16], [44, 3000, 18], [118, 1000, 19], [54, 1000, 20], [133, 1000, 20], [135, 2000, 20], [123, 3875, 20], [52, 5000, 20], [85, 7500, 20], [47, 1000, 24], [136, 2000, 25], [182, 2000, 30], [178, 3500, 30], [180, 4000, 30], [129, 2000, 36], [193, 7000, 45], [150, 5000, 46], [183, 9000, 49], [184, 7000, 50], [339, 50000, 65]],
  earlyQuests: 50,
  minStep: .25,   // hours: shorter stretches stay on the previous item
  routeNote: 'If a new item would only last a few minutes, the route stays on the last one. The profit route skips anything under 50,000 XP an hour once it can.',
  // Ways to train. money: skip things that are rarely traded. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 2503, s: function(m) { return m.x; } },
    { id: 'cheap', n: 'Cheap and quick', money: 1, pic: 1397, s: function(m) { return m.x >= 200000 ? 1e6 + m.c : m.l < 43 && m.x > 10000 ? m.c : null; } },
    { id: 'gold', n: 'Golem crafting from 60', pic: 1607, s: function(m) { return m.golem ? 1e9 : m.l < 60 ? m.x : null; }, iron: 1 },
    { id: 'glass', n: 'Superglass Make', pic: 1775, s: function(m) { return m.sg ? 1e9 + m.sg : m.glass || m.l < 35 && m.x > 0 && !m.golem ? m.x : null; }, iron: 1 },
    { id: 'gp', n: 'Most profit', money: 1, pic: 21652, s: function(m) { return m.x >= 50000 ? 1e9 + m.real : m.real; } }
  ],
  combos: [
    ['Magic', 'Superglass Make', '78 Magic XP a cast on top of the Crafting XP. Needs 77 Magic and', [270]],
    ['Magic', 'Alch battlestaves', 'Battlestaves often alch for more than they sell for. Tick the alch box above the methods table to compare. Alching slows you to about 800 an hour.', []],
    ['Firemaking', 'Dorgesh-Kaan lamps', 'Each lamp gives about 550 XP in both skills, plus 2,500 in each for every 50. Needs 52 Firemaking and', [50]],
    ['Smithing', 'Gold bars', 'The bars left over from Blast Furnace gold make bracelets and amulets.', []],
    ['Farming', 'Giant seaweed', 'Three giant seaweed and 18 sand fill a Superglass Make cast. It grows underwater at Fossil Island.', [99]],
    ['Fletching', 'Amethyst', 'One amethyst cuts into 15 arrowtips, 15 bolt tips, 8 dart tips or 5 javelin tips.', []],
    ['Hunter', 'Bird houses', 'Making each one gives a little Crafting XP as part of your birdhouse runs.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [29920, 'Crafts most things without using thread', 'Death on the Isle, from the costumer on Aldarin', 81],
    [34024, '10% chance to cut two gems at once with XP for both, and 20% better odds on opal, jade and topaz', 'Rare drop from golem crafting (1 in 300). Needs Fallen From Grace', 481],
    [9780, 'Gets you into the Crafting Guild bank', '99 Crafting', 0]
  ],
  ironman: [
    'Do the quests first. The easy ones alone reach level 35.',
    'Buy buckets of sand and soda ash from charter ships, and blow the best glass item you can.',
    'From 61, switch to Superglass Make. Bert gives you 84 buckets of sand a day after The Hand in the Sand.',
    'Battlestaves are worth about 2,300 gp each to alch, so orbs and staves pay for themselves.',
    'From 87, Dorgesh-Kaan lamps need no supplies apart from the light orbs you blow yourself.'
  ],
  imNote: 'Hours are for crafting only, not gathering the materials.',
  settings: [
    ['jewel', "Jeweller's chisel", false], ['alch', 'Alch when it pays more', false, { im: 1, at: 'methods' }]
  ],
  sources: [['Crafting training', 'Pay-to-play_Crafting_training'], ['Crafting', 'Crafting'], ['Ironman Crafting', 'Ironman_Guide/Crafting'], ["Jeweller's chisel", "Jeweller's_chisel"], ['Costume needle', 'Costume_needle'], ['Loom', 'Loom']],
  groupLabel: 'Kind', kindLabel: 'Level', f2p: 1,
  methodNote: 'The most profit route allows for buy limits, by spreading each method\'s profit over the hours you can keep it going. Golem crafting and lamp rates are the wiki\'s, not live. Time spent alching isn\'t counted.',
  places: ['Anywhere with a bank', 'Furnace', 'Fossil Island', 'Wyrmscraig', 'Dorgesh-Kaan'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  look: function() {
    if (this._look) return this._look;
    var g = this, L = this._look = {};
    function put(id, grp, l) { var n = g.items[id][0]; if (!L[n]) L[n] = [grp, l < 40 ? g.kinds[0] : l < 70 ? g.kinds[1] : g.kinds[2]]; }
    g.makes.forEach(function(a) { put(a[0], a[4], a[1]); });
    [31472, 31475, 31478].forEach(function(i, k) { put(i, 'Spinning and weaving', [12, 39, 73][k]); });
    put(1775, 'Glass', 1);
    g.makes.forEach(function(a) { a[3].forEach(function(m) { put(m[0], a[4], a[1]); }); });
    return L;
  },
  group: function(n) { return (this.look()[n] || ['Other'])[0]; },
  kind: function(n) { return (this.look()[n] || [0, ''])[1]; },
  shape: function(n) { var k = this.group(n); return / bar$/.test(n) ? 'Bars' : k === 'Gems' || k === 'Amethyst' || k === 'Jewellery' ? 'Gem' : k === 'Glass' ? 'Ammo' : k === 'Battlestaves' ? 'Weapons' : k === 'Leather and hides' ? 'Armour' : 'Parts'; },

  recipes: function() {
    var g = this, out = g.makes.map(function(a) { return { id: a[0], l: a[1], xa: a[2], made: a[5], mats: a[3], alch: a[4] === 'Battlestaves', note: /^(Opal|Jade|Red topaz)$/.test(g.items[a[0]][0]) ? 'These can crush when you cut them, which this doesn\'t allow for.' : /dragon leather/.test(g.items[a[3][0][0]][0]) ? 'Price is for tanned leather. Thread isn\'t counted.' : '' }; });
    g.weave().forEach(function(w) { out.push({ id: w[0], l: w[1], xa: w[2], made: 1, mats: [[w[3], 2]], note: 'Includes the XP for spinning both yarns first.' }); });
    return out;
  },
  // Spun then woven: [bolt id, level, xp for two yarns and the bolt, plant id]
  weave: function() { return [[31472, 12, 52, 1779], [31475, 39, 195, 31457], [31478, 73, 342, 31460]]; },
  // Actions an hour for calculator items with no training method of their own. [rate, 1 if borrowed from something similar]
  pace: function(c, o) {
    var n = this.items[c.id][0];
    if (/^(Opal|Jade|Red topaz)$/.test(n)) return [2780, 1];
    if (/^(Hardleather body|Coif)$/.test(n)) return [2000, 1];
    if (/d'hide|dragonhide/.test(n) && c.mats[0][1] < 3) return [c.mats[0][1] === 1 ? 1890 : 1790, 1];   // 3 ticks each and a bank, which gives the 1,705 used for bodies
    if (c.id === 1777) return [1350, 1];                              // 3 ticks each, with a short run to the bank
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, out = [], im = o.ironman;
    function many(n) { return n === 'Lantern lens' ? 'Lantern lenses' : /(s|ss)$/.test(n) && !/glass$/.test(n) ? n : /glass$/.test(n) ? n + 'es' : /(staff)$/.test(n) ? n.replace(/ff$/, 'ves') : /body$/.test(n) ? n.replace(/y$/, 'ies') : /y$/.test(n) ? n.replace(/y$/, 'ies') : / \(u\)$/.test(n) ? n.replace(' (u)', 's (u)') : n + 's'; }
    function add(m) { m.group = m.group || g.group(g.items[m.main][0]); m.own = im; out.push(m); }
    g.makes.forEach(function(a) {
      if (!a[6]) return;
      var nm = g.items[a[0]][0], k = a[4]; if (im && !/Glass|Battlestaves/.test(k) && !/^(Gold|Tiara)/.test(nm)) return;
      var rate = k === 'Gems' && o.jewel ? 3055 : a[6], bar = k === 'Jewellery';
      add({ n: many(nm), main: a[0], p: bar ? 'Furnace' : 'Anywhere with a bank', l: a[1], x: rate * a[2], xa: a[2], count: a[5], e: k === 'Leather and hides' ? 2 : k === 'Glass' || bar || k === 'Amethyst' ? 1 : 2, glass: k === 'Glass', alch: k === 'Battlestaves', mats: a[3], out: a[0] === 10980 ? [] : [[a[0], a[5]]],
        tip: a[0] === 10980 ? 'Light orbs can\'t be sold, so this is all cost.' : '' });
    });
    if (!im) g.weave().forEach(function(w) { add({ n: g.items[w[0]][0].replace('Bolt', 'Bolts'), main: w[0], p: 'Fossil Island', l: w[1], x: 540 * w[2], xa: w[2], e: 1, mats: [[w[3], 2]], out: [[w[0], 1]], tip: 'Spin the yarn, then weave it at the loom next to it.' }); });
    if (im) [[61, 4542, 55], [87, 10980, 70]].forEach(function(b) {   // cast, then blow all of it: 28.8 glass a cast, blown at 1,750 an hour
      var xa = 180 + 28.8 * b[2], hours = 1 / 725 + 28.8 / 1750;
      add({ n: many(g.items[b[1]][0]) + ' with Superglass Make', main: b[1], group: 'Glass', p: 'Anywhere with a bank', l: b[0], x: xa / hours, xa: xa, e: 2, sg: b[0], count: 28.8, mats: [[1783, 18], [21504, 3], [9075, 2]], out: [], tip: 'Casting and blowing counted together. Needs 77 Magic and Lunar Diplomacy.' });
    });
    else add({ n: 'Molten glass with Superglass Make', main: 1775, p: 'Anywhere with a bank', l: 61, x: 130500, xa: 180, e: 2, sg: 1, count: 28.8, mats: [[1783, 18], [21504, 3], [9075, 2]], out: [[1775, 28.8]], tip: 'About 725 casts an hour, with around 57,000 Magic XP on top. Needs 77 Magic and Lunar Diplomacy. The glass is sold here, or you can blow it for more XP.' });
    add({ n: 'Golem crafting', main: 1607, group: 'Activities', p: 'Wyrmscraig', l: 60, x: 150000, xa: 1, e: 2, golem: 1, vague: 1, mats: [], out: [], gx: -.06, tip: 'Up to 180,000 an hour when practised; this uses 150,000. Needs Fallen From Grace.' });
    add({ n: 'Dorgesh-Kaan lamps', main: 10980, group: 'Activities', p: 'Dorgesh-Kaan', l: 87, x: 110000, xa: 1, e: 3, vague: 1, mats: [], out: [], tip: 'Between 90,000 and 130,000 an hour, plus nearly as much Firemaking XP. Needs 52 Firemaking and The Lost Tribe.' });
    return out;
  }
};
