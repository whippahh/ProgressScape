// ============================================================
// skill_magic.js — ProgressScape
// Magic guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per cast: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Runes, casts and hourly rates: OSRS Wiki (Magic training, the three
// spellbook pages, Enchant Crossbow Bolt, Mage Training Arena, Ironman Guide/Magic), checked December 2026.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Magic',
  curved: 1,       // damage and spells grow with your level, so rates are worked out level by level
  example: 900705,   // spell the calculator opens on
  intro: function(r) {
    var f = r.of('fast'), v = r.of('val'), g = r.of('gp'), a = r.of('afk');
    return 'Quests get you to level ' + r.quest + '. The fastest route is mostly ' + f.main.join(' and ') + ' and takes about ' + f.hours + (r.o.ironman ? '. The low-effort route takes ' + a.hours + '.' : ', and ' + (f.word === 'loses' ? 'costs ' : 'makes ') + f.cost + ' gp. The best value route takes ' + v.hours + ' and ' + (v.word === 'loses' ? 'costs ' : 'makes ') + v.cost + '. The low-effort route takes ' + a.hours + '. At today\'s prices the best-paid route makes ' + g.cost + ' in ' + g.hours + '.');
  },
  facts: [['Type', 'Combat'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Best alch now', function(r) { var o = r.o, b = SKILL_GUIDE.alch(o, 1, 1200); return SKILL_GUIDE.items[b[0]][0]; }], ['Key levels', '55 High Level Alchemy, 70 Ice Burst, 78 Tan Leather, 94 Ice Barrage']],
  tints: { 'Combat': '#c0563f', 'Alchemy': '#c98a45', 'Enchanting': '#8a62b8', 'Bolts': '#4a7fb0', 'Orbs': '#4f9db5', 'Lunar spells': '#7a8fb5', 'Teleports': '#4f9d6b', 'Activities': '#a8743c', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"66":["Yew longbow (u)",245,384,10000],"413":["Oyster pearls",564,840,11000],"440":["Iron ore",60,0,13000],"442":["Silver ore",55,0,13000],"444":["Gold ore",127,0,30000],"558":["Mind rune",3,0,18000],"560":["Death rune",216,0,25000],"561":["Nature rune",137,0,18000],"562":["Chaos rune",98,0,18000],"563":["Law rune",118,0,18000],"564":["Cosmic rune",112,0,18000],"565":["Blood rune",289,0,25000],"566":["Soul rune",314,0,25000],"567":["Unpowered orb",52,0,10000],"569":["Fire orb",1579,0,11000],"571":["Water orb",902,0,11000],"573":["Air orb",1813,0,11000],"575":["Earth orb",1055,0,11000],"851":["Maple longbow",261,384,18000],"855":["Yew longbow",557,768,18000],"857":["Yew shortbow",314,480,18000],"859":["Magic longbow",1211,1536,18000],"861":["Magic shortbow",763,960,18000],"1387":["Staff of fire",817,0,125],"1393":["Fire battlestaff",8870,9300,18000],"1395":["Water battlestaff",8766,9300,18000],"1397":["Air battlestaff",8802,9300,18000],"1399":["Earth battlestaff",8767,9300,18000],"1401":["Mystic fire staff",25029,25500,18000],"1403":["Mystic water staff",24991,25500,18000],"1405":["Mystic air staff",25133,25500,18000],"1407":["Mystic earth staff",24897,25500,18000],"1521":["Oak logs",31,0,15000],"1637":["Sapphire ring",392,540,10000],"1639":["Emerald ring",587,765,10000],"1641":["Ruby ring",1007,1215,10000],"1643":["Diamond ring",1896,2115,10000],"1645":["Dragonstone ring",10729,0,10000],"1656":["Sapphire necklace",405,630,18000],"1658":["Emerald necklace",620,855,18000],"1660":["Ruby necklace",1063,1305,18000],"1662":["Diamond necklace",1953,2205,18000],"1664":["Dragon necklace",10783,11025,10000],"1675":["Sapphire amulet (u)",380,540,10000],"1677":["Emerald amulet (u)",579,765,10000],"1679":["Ruby amulet (u)",1086,1215,10000],"1681":["Diamond amulet (u)",1862,2115,10000],"1683":["Dragonstone amulet (u)",10101,10575,10000],"1694":["Sapphire amulet",693,0,10000],"1696":["Emerald amulet",688,765,10000],"1698":["Ruby amulet",1046,1215,10000],"1700":["Diamond amulet",1991,2115,10000],"1702":["Dragonstone amulet",11068,0,10000],"1704":["Amulet of glory",11949,0,10000],"1725":["Amulet of strength",1341,0,125],"1727":["Amulet of magic",536,0,125],"1729":["Amulet of defence",855,0,125],"1731":["Amulet of power",2323,0,125],"1745":["Green dragon leather",1741,0,13000],"1747":["Black dragonhide",3643,0,11000],"1749":["Red dragonhide",2205,0,11000],"1751":["Blue dragonhide",1653,0,13000],"1753":["Green dragonhide",1358,0,13000],"1775":["Molten glass",99,0,13000],"1777":["Bow string",133,0,13000],"1779":["Flax",3,0,13000],"1783":["Bucket of sand",10,0,13000],"2351":["Iron bar",114,0,10000],"2355":["Silver bar",105,0,10000],"2357":["Gold bar",104,0,10000],"2505":["Blue dragon leather",2056,0,13000],"2507":["Red dragon leather",2696,0,11000],"2509":["Black dragon leather",4136,0,11000],"2550":["Ring of recoil",777,0,15000],"2552":["Ring of dueling(8)",852,0,15000],"2568":["Ring of forging",1032,1215,10000],"2570":["Ring of life",1587,2115,10000],"2572":["Ring of wealth",11180,0,10000,"Ring of wealth (uncharged)"],"3853":["Games necklace(8)",795,0,10000],"4675":["Ancient staff",61941,0,70],"5521":["Binding necklace",660,855,10000],"6332":["Mahogany logs",59,0,11000],"6333":["Teak logs",73,0,13000],"6562":["Mud battlestaff",23776,0,8],"8778":["Oak plank",486,0,13000],"8780":["Teak plank",919,0,13000],"8782":["Mahogany plank",1953,0,13000],"9075":["Astral rune",121,0,25000],"9240":["Sapphire bolts (e)",25,0,11000,"Sapphire bolts (e) 1"],"9241":["Emerald bolts (e)",12,0,11000,"Emerald bolts (e) 5"],"9242":["Ruby bolts (e)",187,0,11000,"Ruby bolts (e) 1"],"9243":["Diamond bolts (e)",110,0,11000,"Diamond bolts (e) 1"],"9244":["Dragonstone bolts (e)",363,637,11000,"Dragonstone bolts (e) 1"],"9245":["Onyx bolts (e)",8526,9000,11000,"Onyx bolts (e) 1"],"9337":["Sapphire bolts",40,0,11000,"Sapphire bolts 1"],"9338":["Emerald bolts",79,0,11000,"Emerald bolts 1"],"9339":["Ruby bolts",219,0,11000,"Ruby bolts 1"],"9340":["Diamond bolts",269,0,11000,"Diamond bolts 1"],"9341":["Dragonstone bolts",420,580,11000,"Dragonstone bolts 1"],"9342":["Onyx bolts",8163,0,11000,"Onyx bolts 1"],"9431":["Runite limbs",9477,9600,10000],"11069":["Gold bracelet",222,330,18000],"11072":["Sapphire bracelet",437,690,10000],"11074":["Bracelet of clay",438,759,10000],"11076":["Emerald bracelet",606,915,10000],"11079":["Castle wars bracelet(3)",814,1005,10000,"Castle wars bracelet"],"11085":["Ruby bracelet",1145,1395,10000],"11088":["Inoculation bracelet",1190,1536,10000],"11090":["Phoenix necklace",2000,2430,10000],"11092":["Diamond bracelet",1912,2295,10000],"11095":["Abyssal bracelet(5)",2082,2520,10000,"Abyssal bracelet"],"11113":["Skills necklace",11851,12120,10000,"Skills necklace (uncharged)"],"11115":["Dragonstone bracelet",11088,11475,10000],"11118":["Combat bracelet(4)",12077,12624,10000,"Combat bracelet"],"11126":["Combat bracelet",12065,12624,10000,"Combat bracelet (uncharged)"],"11905":["Trident of the Seas (full)",949928,0,8],"11972":["Combat bracelet(6)",12210,12624,10000,"Combat bracelet"],"11978":["Amulet of glory(6)",10089,10575,10000],"12791":["Rune pouch",0,0,0],"19580":["Rune javelin tips",454,810,10000,"Rune javelin tips 1"],"19582":["Dragon javelin tips",841,1170,10000,"Dragon javelin tips 1"],"20716":["Tome of Fire (empty)",1232274,0,15],"20849":["Dragon thrownaxe",370,450,11000],"21006":["Kodai wand",48907926,0,8],"21108":["Opal amulet",346,540,10000],"21129":["Ring of returning(5)",642,765,10000,"Ring of returning"],"21352":["Amethyst javelin tips",582,912,10000,"Amethyst javelin tips 1"],"21504":["Giant seaweed",40,0,11000],"21817":["Bracelet of ethereum (uncharged)",42486,43200,10000],"21940":["Sapphire dragon bolts (e)",2338,0,11000,"Sapphire dragon bolts (e) 1"],"21942":["Emerald dragon bolts (e)",1665,0,11000,"Emerald dragon bolts (e) 1"],"21944":["Ruby dragon bolts (e)",2488,0,11000,"Ruby dragon bolts (e) 1"],"21946":["Diamond dragon bolts (e)",2492,0,11000,"Diamond dragon bolts (e) 1"],"21948":["Dragonstone dragon bolts (e)",2193,0,11000,"Dragonstone dragon bolts (e) 1"],"21950":["Onyx dragon bolts (e)",9460,0,11000,"Onyx dragon bolts (e) 1"],"21963":["Sapphire dragon bolts",2235,0,11000,"Sapphire dragon bolts 1"],"21965":["Emerald dragon bolts",1941,0,11000,"Emerald dragon bolts 1"],"21967":["Ruby dragon bolts",2376,0,11000,"Ruby dragon bolts 1"],"21969":["Diamond dragon bolts",2472,0,11000,"Diamond dragon bolts 1"],"21971":["Dragonstone dragon bolts",2509,0,11000,"Dragonstone dragon bolts 1"],"21973":["Onyx dragon bolts",9900,0,11000,"Onyx dragon bolts 1"],"22263":["Magic shield",512,768,18000],"31914":["Rune cannonball",692,840,11000],"31916":["Dragon cannonball",980,1080,11000],"31942":["Rune incendiary cannonball",1456,1680,11000],"31970":["Teak repair kit",422,600,13000],"31973":["Mahogany repair kit",1169,1500,13000],"31976":["Camphor repair kit",1677,2100,13000],"31979":["Ironwood repair kit",1968,2400,13000],"900701":["Wind Strike",0,0,0],"900702":["Fire Strike",0,0,0],"900703":["Fire Bolt",0,0,0],"900704":["Low Level Alchemy",0,0,0],"900705":["High Level Alchemy",0,0,0],"900706":["Superheat Item",0,0,0],"900707":["Camelot Teleport",0,0,0],"900708":["Tele-alching",0,0,0,"Camelot Teleport"],"900709":["Stun-alching",0,0,0,"Stun"],"900710":["Smoke Burst",0,0,0],"900711":["Ice Burst",0,0,0],"900712":["Ice Barrage",0,0,0],"900713":["Cure Me",0,0,0],"900714":["Lvl-1 Enchant",0,0,0],"900715":["Lvl-2 Enchant",0,0,0],"900716":["Lvl-3 Enchant",0,0,0],"900717":["Lvl-4 Enchant",0,0,0],"900718":["Lvl-5 Enchant",0,0,0],"900719":["Enchanting Chamber",0,0,0,"Lvl-6 Enchant"],"900720":["Arceuus Library",0,0,0,"Book of Arcane Knowledge"],"900721":["Tan Leather",0,0,0],"900722":["Spin Flax",0,0,0],"900723":["Superglass Make",0,0,0],"900724":["String Jewellery",0,0,0],"900725":["Plank Make",0,0,0]},
  // Items the alching list checks against live prices
  alchs: [21817,1407,11126,11118,1395,1399,2570,1403,1397,11978,1683,9245,1401,11095,31979,1393,11090,31976,11972,11115,11092,1405,19580,11088,31973,21352,19582,859,11074,11076,413,9244,11113,22263,1681,11072,1662,11085,1660,1664,1658,1656,31942,1643,855,1641,861,5521,21108,11079,1677,2568,1639,31970,1698,857,1675,9341,1637,31914,66,1679,1700,851,9431,21129,11069,31916,20849,1696],
  // [spell id, level, xp, pairs of [plain, enchanted] jewellery]
  enchants: [[900714,7,17.5,[[1637,2550],[1656,3853],[1694,1727],[11072,11074]]],[900715,27,37,[[1639,2552],[1658,5521],[1696,1729],[11076,11079]]],[900716,49,59,[[1641,2568],[11085,11088],[1698,1725]]],[900717,57,67,[[1643,2570],[1662,11090],[1700,1731],[11092,11095]]],[900718,68,78,[[1645,2572],[1702,1704],[11115,11126]]]],
  // [bolt, level, xp, runes a cast besides elemental ones, pairs of [plain, enchanted]]. Ten bolts a cast
  bolts: [
    ["Sapphire",7,17.5,[[564,1],[558,1]],[[9337,9240],[21963,21940]]],
    ["Emerald",27,37,[[564,1],[561,1]],[[9338,9241],[21965,21942]]],
    ["Ruby",49,59,[[564,1],[565,1]],[[9339,9242],[21967,21944]]],
    ["Diamond",57,67,[[564,1],[563,2]],[[9340,9243],[21969,21946]]],
    ["Dragonstone",68,78,[[564,1],[566,1]],[[9341,9244],[21971,21948]]],
    ["Onyx",87,97,[[564,1],[560,1]],[[9342,9245],[21973,21950]]]
  ],
  // [orb, level, xp, wiki XP an hour, orb id, 1 = in the Wilderness]
  orbs: [["Water",56,66,33300,571],["Earth",60,70,36500,575,1],["Fire",63,73,38000,569],["Air",66,76,40000,573,1]],
  strung: [[1675,1694],[1677,1696],[1679,1698],[1681,1700],[1683,1702]],
  planks: [[1521,8778,175],[6333,8780,350],[6332,8782,1050]],   // [log, plank, fee a plank]
  hides: [[1753,1745],[1751,2505],[1749,2507],[1747,2509]],
  ores: [[444,2357],[440,2351],[442,2355]],
  // XP an hour by level. The wiki gives the top rate for each spell; how it falls at lower levels is our estimate
  rates: { smoke: [[62, 200000], [70, 230000]], burst: [[70, 250000], [94, 310000]], burst2: [[70, 200000], [94, 250000]], barr: [[94, 380000], [99, 400000]], barr2: [[94, 300000], [99, 320000]] },
  // [progression entry id, xp, Magic level needed, 1 = needs high levels in other skills]
  quests: [[10,325,1],[9,875,1],[68,1000,1],[40,2150,1],[116,4662,1],[195,2500,1,1],[104,15250,15],[127,1000,33],[109,1500,33],[184,7000,39],[159,12000,46],[213,20000,50],[272,5000,45,1],[265,5000,1,1],[270,5000,65,1],[338,10000,65,1],[321,15000,66,1]],
  earlyQuests: 51,
  minStep: .3,   // hours: shorter stretches stay on the previous method
  routeNote: 'Elemental runes aren\'t counted, because a staff or tome gives them for free. The fastest route allows for buy limits, so it leaves out bolt enchanting, which you can only do about 1,100 times every 4 hours.',
  // Gold for each XP, with your time priced in. Without prices (Ironman), simply the XP rate
  value: function(m, S) { return m.g == null ? m.x : (Math.min(m.g, m.real) - S.hour) / m.x; },
  // Ways to train. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 900712, iron: 1, s: function(m) { return m.wild || m.bolt ? null : m.x * m.h / 4; } },
    { id: 'val', n: 'Best value', money: 1, pic: 900705, s: function(m, S) { return m.wild || m.bolt ? null : SKILL_GUIDE.value(m, S); } },
    { id: 'afk', n: 'Low effort', pic: 900725, iron: 1, s: function(m) { return m.wild || m.bolt ? null : m.e === 1 ? 1e6 + m.x : m.l < 21 ? m.x : null; } },
    { id: 'lib', n: 'Arceuus Library', pic: 900720, iron: 1, s: function(m) { return m.main === 900720 ? 1 : null; } },
    { id: 'gp', n: 'Most profit', money: 1, pic: 2509, s: function(m) { return m.wild || m.bolt ? null : m.x >= 25000 ? Math.max(1, m.real + 3000) : m.x / 1e6; } }
  ],
  combos: [
    ['Slayer', 'Bursting tasks', 'Dust devils, nechryaels, jellies and smoke devils all stack up. It trains both skills quickly and about breaks even.', [213]],
    ['Agility', 'Alching on rooftops', 'You can cast High Level Alchemy between obstacles without losing time.', []],
    ['Crafting', 'Superglass Make', 'Makes molten glass from 77. The Crafting guide counts it too.', [270]],
    ['Construction', 'Plank Make', 'Makes planks for less than the sawmill charges, from 86.', [338]],
    ['Smithing', 'Superheat Item', 'Smelts bars anywhere. Gold bars also give Smithing XP.', []],
    ['Defence', 'Defensive casting', 'Splits combat XP between Magic and Defence.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [1387, 'Endless fire runes, which is all that alching needs besides nature runes', 'Grand Exchange', 0],
    [6562, 'Endless water and earth runes. Covers stunning, String Jewellery and dragonstone enchanting', 'Grand Exchange', 0],
    [4675, 'Needed to autocast bursts and barrages', 'Desert Treasure I', 213, 'Ancient staff'],
    [20716, '50% more damage with fire spells when it is filled with burnt pages', 'Wintertodt', 0, 'Tome of fire'],
    [21006, 'Endless water runes, and a 15% chance to save the other runes', 'Grand Exchange', 0],
    [12791, 'Holds three kinds of rune in one slot', 'Slayer, or 1,200 points', 0]
  ],
  ironman: [
    'Witch\'s Potion, Imp Catcher, The Grand Tree, Watchtower and The Giant Dwarf give 20,100 XP, enough for level 34.',
    'The Arceuus Library needs no runes and gives more the higher you are. It is 15 times your level for each book.',
    'Do the Mage Training Arena from 33 for Bones to Peaches and Infinity gear.',
    'Alch gold bars, battlestaves and drops while you do Slayer.',
    'From 68 a mud battlestaff makes the Enchanting Chamber nearly free.'
  ],
  imNote: '',
  settings: [['hour', 'An hour of my time is worth (gp)', 1000000, { im: 1, num: [0, 50000000] }], ['lunar', 'Dream Mentor done', true], ['mm2', 'Monkey Madness II started', true], ['frem', 'Hard Fremennik Diary done', false]],
  sources: [['Magic training', 'Magic_training'], ['Magic', 'Magic'], ['Ironman Magic', 'Ironman_Guide/Magic'], ['Standard spellbook', 'Standard_spellbook'], ['Lunar spellbook', 'Lunar_spellbook'], ['Ancient Magicks', 'Ancient_Magicks'], ['Enchanting bolts', 'Enchant_Crossbow_Bolt'], ['Mage Training Arena', 'Mage_Training_Arena']],
  groupLabel: 'Kind', kindLabel: 'Level', makeLabel: 'Cast this many times',
  methodNote: 'Each row uses whichever item pays best at live prices, allowing for buy limits. Runes a staff can give you aren\'t counted. Burst and barrage rates are for maniacal monkeys. Library rates assume 125 books an hour.',
  places: ['Bank', 'Varlamore', 'Arceuus', 'Ape Atoll', 'Obelisk', 'Araxytes', 'Al Kharid', 'Wilderness'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  sp: {"Wind Strike":1,"Fire Strike":13,"Fire Bolt":35,"Low Level Alchemy":21,"High Level Alchemy":55,"Superheat Item":43,"Camelot Teleport":45,"Tele-alching":55,"Stun-alching":80,"Smoke Burst":62,"Ice Burst":70,"Ice Barrage":94,"Cure Me":71,"Lvl-1 Enchant":7,"Lvl-2 Enchant":27,"Lvl-3 Enchant":49,"Lvl-4 Enchant":57,"Lvl-5 Enchant":68,"Enchanting Chamber":87,"Arceuus Library":1,"Tan Leather":78,"Spin Flax":76,"Superglass Make":77,"String Jewellery":80,"Plank Make":86},
  group: function(n) {
    return /Strike|Bolt$|Burst|Barrage/.test(n) ? 'Combat' : /lch/.test(n) ? 'Alchemy' : /Enchant/.test(n) ? 'Enchanting' : /bolts/.test(n) ? 'Bolts' : /orb$/.test(n) ? 'Orbs' : /Teleport/.test(n) ? 'Teleports' : /Library/.test(n) ? 'Activities' : /^(Cure Me|Tan|Spin|Superglass|String|Plank)/.test(n) ? 'Lunar spells' : /Superheat/.test(n) ? 'Alchemy' : 'Other';
  },
  lvn: function(n) { var b = this.bolts.find(function(x) { return n.indexOf(x[0]) === 0; }), r = this.orbs.find(function(x) { return n.indexOf(x[0]) === 0; }); return this.sp[n] || (/bolts/.test(n) && b ? b[1] : /orb$/.test(n) && r ? r[1] : 1); },
  kind: function(n) { var l = this.lvn(n); return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function(n) { return /rune$/.test(n) ? 'Rune' : /bolts/.test(n) ? 'Arrow' : /battlestaff|staff$/.test(n) ? 'Weapons' : 'Parts'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },
  // Of several choices, the one that pays best once buy limits are allowed for. f(choice) = [gp a cast, item bought, how many a cast]
  pay: function(o, list, casts, f) {
    var g = this, best = null, bs = -Infinity;
    list.forEach(function(c) {
      var r = f(c), lim = g.items[r[1]][3] || 1e9, share = o.ironman ? 1 : Math.min(1, lim / (4 * casts * r[2])), ok = o.ironman || o.vol(r[1]) >= 4 * casts * r[2] * share;
      var s = r[0] > 0 ? r[0] * share : r[0] / Math.max(share, .01); if (ok && s > bs) { bs = s; best = c; }
    });
    return best || list[0];
  },
  net: function(o, id) { var p = o.price(id); return p - Math.min(5000000, Math.floor(p * .02)); },
  // The best thing to alch. part: 1 for High Level Alchemy, 2/3 for Low. Returns [item, coins]
  alch: function(o, part, casts) {
    var g = this, id = g.pay(o, g.alchs, casts, function(i) { return [Math.floor(g.items[i][2] * part) - o.price(i), i, 1]; });
    return [id, Math.floor(g.items[id][2] * part)];
  },
  recipes: function(o) {
    var g = this, id = { ls: 900702 };
    function use(n, i, l, xa, mats, note) { return { id: i, n: n, l: l, xa: xa, made: 1, used: 1, mats: mats, note: note || '' }; }
    var list = [use('Fire Strike', 900702, 13, 11.5, [[558, 1]], 'Plus 2 XP for each point of damage.'), use('Fire Bolt', 900703, 35, 22.5, [[562, 1]], 'Plus 2 XP for each point of damage.'),
      use('Low Level Alchemy', 900704, 21, 31, [[561, 1]], 'This is the runes only. See What to alch now for the items.'), use('High Level Alchemy', 900705, 55, 65, [[561, 1]], 'This is the runes only. See What to alch now for the items.'),
      use('Camelot Teleport', 900707, 45, 55.5, [[563, 1]]), use('Smoke Burst', 900710, 62, 36, [[562, 4], [560, 2]], 'Plus 2 XP for each point of damage, to every target.'), use('Ice Burst', 900711, 70, 40, [[562, 4], [560, 2]], 'Plus 2 XP for each point of damage, to every target.'),
      use('Cure Me', 900713, 71, 69, [[9075, 2], [564, 2], [563, 1]]), use('Ice Barrage', 900712, 94, 52, [[560, 4], [565, 2]], 'Plus 2 XP for each point of damage, to every target.')];
    g.enchants.forEach(function(e) { e[3].forEach(function(p) { list.push({ id: p[1], l: e[1], xa: e[2], made: 1, mats: [[p[0], 1], [564, 1]] }); }); });
    g.bolts.forEach(function(b) { b[4].forEach(function(p) { list.push({ id: p[1], l: b[1], xa: b[2], made: 10, mats: [[p[0], 10]].concat(b[3]), note: 'Ten bolts a cast.' }); }); });
    g.orbs.forEach(function(r) { list.push({ id: r[4], l: r[1], xa: r[2], made: 1, mats: [[567, 1], [564, 3]] }); });
    g.hides.forEach(function(p) { list.push({ id: p[1], l: 78, xa: 81, made: 5, mats: [[p[0], 5], [9075, 2], [561, 1]], note: 'Five hides a cast.' }); });
    list.push({ id: 1777, l: 76, xa: 75, made: 5, mats: [[1779, 5], [9075, 1], [561, 2]], note: 'Five flax a cast.' }, { id: 1775, l: 77, xa: 78, made: 28.8, mats: [[21504, 3], [1783, 18], [9075, 2]], note: 'About 28.8 molten glass a cast, if you pick up what falls on the floor.' });
    g.strung.forEach(function(p) { list.push({ id: p[1], l: 80, xa: 83, made: 1, mats: [[p[0], 1], [9075, 2]] }); });
    g.planks.forEach(function(p) { list.push({ id: p[1], l: 86, xa: 90, made: 1, mats: [[p[0], 1], [9075, 2], [561, 1]], note: 'The spell also charges ' + p[2].toLocaleString('en-GB') + ' coins a plank, which isn\'t in the cost shown.' }); });
    return list;
  },
  // Actions an hour for calculator items with no training method of their own. [rate, 1 if borrowed from something similar]
  pace: function(c, o) {
    function has(l, k) { return l.some(function(x) { return (k ? x[k] : [x]).some(function(p) { return p[1] === c.id; }); }); }
    if (/^9007(02|03)$/.test(c.id)) return [1200, 0];
    if (/^9007(10|11|12)$/.test(c.id)) return [1150, 0];
    return has(this.enchants, 3) ? [1600, 0] : has(this.bolts, 4) ? [5500, 0] : has(this.hides) ? [1630, 0] : has(this.strung) ? [1687, 0] : has(this.planks) ? [1844, 0, 'casting by hand'] : c.id === 1777 ? [1035, 0] : c.id === 1775 ? [600, 0] : 0;
  },
  // Training methods: see skill_smithing.js for what each field means. bolt: held back by buy limits
  methods: function(o) {
    var g = this, R = g.rates, out = [], im = o.ironman, nat = o.price(561);
    function lv(l) { return Math.max(o.level, l); }
    function name(i) { return g.items[i][0].toLowerCase(); }
    // Counted in casts: xp a cast, casts an hour
    function cast(n, id, l, xa, casts, e, m) { m.n = n; m.main = id; m.group = m.group || g.group(g.items[id][0]); m.p = m.p || 'Bank'; m.l = l; m.xa = xa; m.x = xa * casts; m.e = e; m.count = 1; m.own = im; m.mats = m.mats || []; m.out = m.out || []; out.push(m); }
    // Monsters: the wiki gives XP an hour, damage included
    function fight(n, id, l, x, casts, e, mats, p, tip) { cast(n, id, l, x / casts, casts, e, { group: 'Combat', p: p, mats: mats, tip: tip }); }
    var hi = g.alch(o, 1, 1200), lo = g.alch(o, 2 / 3, 1935);
    out.push({ n: 'Arceuus Library', main: 900720, group: 'Activities', p: 'Arceuus', l: 1, e: 2, x: 1875 * lv(1), xa: 1, vague: 1, mats: [], out: [], gx: 1e-9, tip: 'Find the books the customers ask for. RuneLite\'s Kourend Library plugin makes it much quicker.' });
    fight('Fire Strike casts', 900702, 13, 17500, 1200, 1, [[558, 1]], 'Varlamore', 'On the Gemstone Crab with a staff of fire. Splashing gives 13,800 and only needs a click every 20 minutes.');
    fight('Fire Bolt casts', 900703, 35, 35000, 1200, 1, [[562, 1]], 'Varlamore', 'On the Gemstone Crab with a staff of fire.');
    g.enchants.forEach(function(e) {
      var p = g.pay(o, e[3], 1600, function(q) { return [g.net(o, q[1]) - o.price(q[0]), q[0], 1]; });
      cast(g.items[e[0]][0] + ' casts', e[0], e[1], e[2], 1600, 1, { mats: [[p[0], 1], [564, 1]], out: [[p[1], 1]], tip: 'Best now: ' + name(p[0]) + ' into ' + name(p[1]) + '.' });
    });
    g.bolts.forEach(function(b) {
      var p = g.pay(o, b[4], 5500, function(q) { return [10 * (g.net(o, q[1]) - o.price(q[0])), q[0], 10]; });
      cast(b[0] + ' bolt enchants', p[1], b[1], b[2], 5500, 2, { group: 'Bolts', bolt: 1, mats: [[p[0], 10]].concat(b[3]), out: [[p[1], 10]], tip: 'Best now: ' + name(p[1]) + '. Very fast, but you can only buy 11,000 bolts every 4 hours.' });
    });
    cast('Low Level Alchemy casts', 900704, 21, 31, 1935, 1, { coins: lo[1], mats: [[lo[0], 1], [561, 1]], tip: 'Best now: ' + name(lo[0]) + '.' });
    var ore = g.pay(o, g.ores, 1792, function(q) { return [g.net(o, q[1]) - o.price(q[0]), q[0], 1]; });
    cast('Superheat Item casts', 900706, 43, 53, 1792, 2, { mats: [[ore[0], 1], [561, 1]], out: [[ore[1], 1]], tip: 'Best now: ' + name(ore[0]) + '. Gold needs 40 Smithing, silver 20 and iron 15.' });
    cast('Teleports to Camelot', 900707, 45, 55.5, 1441, 1, { mats: [[563, 1]], p: 'Bank', tip: 'Cast it over and over.' });
    cast('High Level Alchemy casts', 900705, 55, 65, 1200, 1, { coins: hi[1], mats: [[hi[0], 1], [561, 1]], tip: 'Best now: ' + name(hi[0]) + '. See the full list below.' });
    cast('Teleport and alch casts', 900708, 55, 120.5, 1200, 2, { coins: hi[1], mats: [[hi[0], 1], [561, 1], [563, 1]], tip: 'Alch, then teleport to Camelot. Needs Twilight\'s Promise.' });
    g.orbs.forEach(function(r) { cast(r[0] + ' orbs', r[4], r[1], r[2], r[3] / r[2], 2, { group: 'Orbs', p: r[5] ? 'Wilderness' : 'Obelisk', wild: r[5], mats: [[567, 1], [564, 3]], out: [[r[4], 1]], tip: r[5] ? 'The obelisk is in the Wilderness, so only bring what you can lose.' : '' }); });
    if (o.mm2) {
      fight('Smoke Burst casts', 900710, 62, g.at(R.smoke, lv(62)), 1150, 3, [[562, 4], [560, 2]], 'Ape Atoll', 'Stack maniacal monkeys in Kruk\'s Dungeon. Needs Desert Treasure I and 43 Prayer. This rate is our estimate.');
      fight('Stacked Ice Burst casts', 900711, 70, g.at(R.burst, lv(70)), 1150, 3, [[562, 4], [560, 2]], 'Ape Atoll', 'Keep restacking the monkeys. They drop prayer potions.');
      fight('Relaxed Ice Burst casts', 900711, 70, g.at(R.burst2, lv(70)), 1150, 2, [[562, 4], [560, 2]], 'Ape Atoll', 'The same monkeys, without restacking them.');
      fight('Stacked Ice Barrage casts', 900712, 94, g.at(R.barr, lv(94)), 1150, 3, [[560, 4], [565, 2]], 'Ape Atoll', 'Keep restacking the monkeys. They drop prayer potions.');
      fight('Relaxed Ice Barrage casts', 900712, 94, g.at(R.barr2, lv(94)), 1150, 2, [[560, 4], [565, 2]], 'Ape Atoll', 'The same monkeys, without restacking them.');
      out.slice(-5).forEach(function(m) { m.need = 213; });
    }
    cast('Cure Me casts', 900713, 71, 69, 6000, 3, { p: 'Araxytes', mats: [[9075, 2], [564, 2], [563, 1]], tip: 'Araxytes keep poisoning you, so you can keep casting. Needs Lunar Diplomacy.' });
    if (o.lunar) {
      cast('Spin Flax casts', 900722, 76, 75, 1035, 1, { mats: [[1779, 5], [9075, 1], [561, 2]], out: [[1777, 5]], tip: 'Five flax a cast.' });
      cast('Superglass Make casts', 900723, 77, 78, 600, 2, { mats: [[21504, 3], [1783, 18], [9075, 2]], out: [[1775, 28.8]], tip: '3 giant seaweed and 18 buckets of sand a cast. Pick up the glass that lands on the floor.' });
      if (o.frem) { var h = g.pay(o, g.hides, 1630, function(q) { return [5 * (g.net(o, q[1]) - o.price(q[0])), q[0], 5]; }); cast('Tan Leather casts', 900721, 78, 81, 1630, 2, { mats: [[h[0], 5], [9075, 2], [561, 1]], out: [[h[1], 5]], tip: 'Best now: ' + name(h[0]) + '. Five hides a cast.' }); }
      var s = g.pay(o, g.strung, 1687, function(q) { return [g.net(o, q[1]) - o.price(q[0]), q[0], 1]; });
      cast('String Jewellery casts', 900724, 80, 83, 1687, 1, { mats: [[s[0], 1], [9075, 2]], out: [[s[1], 1]], tip: 'Best now: ' + name(s[1]) + 's. Needs a mud battlestaff.' });
      [['Plank Make casts, by hand', 1844, 2], ['Plank Make casts, automatic', 1000, 1]].forEach(function(k) {
        var p = g.pay(o, g.planks, k[1], function(q) { return [g.net(o, q[1]) - o.price(q[0]) - q[2], q[0], 1]; });
        cast(k[0], 900725, 86, 90, k[1], k[2], { coins: -p[2], mats: [[p[0], 1], [9075, 2], [561, 1]], out: [[p[1], 1]], tip: 'Best now: ' + name(p[1]) + 's.' });
      });
    }
    cast('Stun and alch casts', 900709, 80, 155, 1187, 2, { coins: hi[1], mats: [[hi[0], 1], [561, 1], [566, 1]], tip: 'Stun a monster, then alch while you wait. Needs a mud battlestaff and heavy armour, so the stun always misses.' });
    out.push({ n: 'Enchanting Chamber', main: 900719, group: 'Activities', p: 'Al Kharid', l: 87, e: 2, x: 130000, xa: 1, vague: 1, own: im, mats: [[564, 1300 / 130000]], out: [], tip: 'In the Mage Training Arena, with Lvl-6 Enchant and a lava battlestaff. Up to 194,000 an hour if you focus.' });
    return out;
  },

  extra: [{
    id: 'alch', title: 'What to alch now', noun: 'items', intro: 'The best of 70 items at live prices, sorted by what you can really make in 4 hours of buying and alching. A nature rune is already taken off.',
    head: [['Item'], ['Buy for', 'r'], ['Alchs for', 'r'], ['Profit each', 'r'], ['Buy limit', 'r'], ['Profit in 4 hours', 'r']],
    rows: function(o) {
      var g = this, nat = o.price(561);
      return g.alchs.map(function(i) { var t = g.items[i], n = Math.min(t[3], 4800, o.vol(i) / 6), p = t[2] - o.price(i) - nat; return [i, p, p * n]; }).sort(function(a, b) { return b[2] - a[2]; }).slice(0, 25).map(function(r) {
        var t = g.items[r[0]], f = function(n) { return Math.round(n).toLocaleString('en-GB').replace('-', '−'); };
        return { id: r[0], no: o.level < 55, c: [f(o.price(r[0])), f(t[2]), f(r[1]), f(t[3]), f(r[2])] };
      });
    }
  }]
};
