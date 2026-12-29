// ============================================================
// skill_herblore.js — ProgressScape
// Herblore guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// Levels, XP, recipes and hourly rates: OSRS Wiki (Herblore, Herblore training, Mastering Mixology,
// Ironman Guide/Herblore), checked December 2026. Item ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Herblore',
  example: 2434,   // item the calculator opens on: prayer potion
  intro: function(r) {
var c = r.of('cheap');
    return 'Herblore is making potions, and it is one of the most expensive skills to max. The fastest route to 99 takes about ' + r.hours + ' and loses ' + r.cost + ' gp at today\'s prices. The cheapest potions right now are mostly ' + c.main.join(', then ') + '. That takes ' + c.hours + ' and ' + c.word + ' ' + c.cost + '. You need Druidic Ritual to start.';
  },
  facts: [['Type', 'Artisan'], ['Members only', 'Yes'], ['Unlocked by', 'Druidic Ritual'], ['Most XP per herb', 'Mastering Mixology'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }]],
  tints: { 'Combat': '#c0563f', 'Prayer and restore': '#4fb3a5', 'Energy': '#c98fc4', 'Poison and fire': '#8a62b8', 'Brews': '#d8b440', 'Skilling': '#5b8fd0', 'Herbs and tar': '#6a9a4b', 'Mixology': '#d07f35', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"91":["Guam potion (unf)",586,1,10000],"93":["Marrentill potion (unf)",288,3,10000],"95":["Tarromin potion (unf)",430,6,10000],"97":["Harralander potion (unf)",527,12,10000],"99":["Ranarr potion (unf)",5354,15,10000],"101":["Irit potion (unf)",1389,24,10000],"103":["Avantoe potion (unf)",2102,28,10000],"105":["Kwuarm potion (unf)",2410,32,10000],"107":["Cadantine potion (unf)",2278,39,10000],"109":["Dwarf weed potion (unf)",1507,42,10000],"111":["Torstol potion (unf)",3658,15,10000],"113":["Strength potion(4)",109,8,2000],"187":["Weapon poison",82,86,2000],"199":["Grimy guam leaf",245,7,13000],"201":["Grimy marrentill",142,8,13000],"203":["Grimy tarromin",298,9,13000],"205":["Grimy harralander",189,9,13000],"207":["Grimy ranarr weed",4806,18,11000],"209":["Grimy irit leaf",1004,10,13000],"211":["Grimy avantoe",1748,10,13000],"213":["Grimy kwuarm",1987,12,13000],"215":["Grimy cadantine",1824,13,11000],"217":["Grimy dwarf weed",1100,14,11000],"219":["Grimy torstol",3214,15,11000],"221":["Eye of newt",4,1,13000],"223":["Red spiders' eggs",136,4,13000],"225":["Limpwurt root",202,4,13000],"227":["Vial of water",6,1,13000],"231":["Snape grass",620,6,13000],"233":["Pestle and mortar",248,2,40],"235":["Unicorn horn dust",1830,12,13000],"239":["White berries",745,6,13000],"241":["Dragon scale dust",62,31,13000],"245":["Wine of Zamorak",1188,1,11000],"247":["Jangerberries",446,1,13000],"249":["Guam leaf",274,1,13000],"251":["Marrentill",234,3,13000],"253":["Tarromin",466,6,13000],"255":["Harralander",306,12,13000],"257":["Ranarr weed",4940,15,11000],"259":["Irit leaf",1096,24,13000],"261":["Avantoe",1913,28,13000],"263":["Kwuarm",2120,32,13000],"265":["Cadantine",1992,39,11000],"267":["Dwarf weed",1232,42,11000],"269":["Torstol",3396,45,11000],"592":["Ashes",36,1,13000],"1526":["Snake weed",0,3,0],"1909":["Greenman's ale",292,1,2000],"1939":["Swamp tar",4,1,13000],"1975":["Chocolate dust",46,1,13000],"2152":["Toad's legs",216,1,13000],"2428":["Attack potion(4)",19,9,2000],"2430":["Restore potion(4)",32,66,2000],"2432":["Defence potion(4)",536,90,2000],"2434":["Prayer potion(4)",7822,114,2000],"2436":["Super attack(4)",1516,135,2000],"2438":["Fishing potion(4)",21,150,2000],"2440":["Super strength(4)",2947,165,2000],"2442":["Super defence(4)",3083,198,2000],"2444":["Ranging potion(4)",2010,216,2000],"2446":["Antipoison(4)",1092,216,2000],"2448":["Superantipoison(4)",1738,216,2000],"2450":["Zamorak brew(4)",516,120,2000],"2452":["Antifire potion(4)",695,198,2000],"2481":["Lantadyme",1231,40,11000],"2483":["Lantadyme potion (unf)",1495,40,10000],"2485":["Grimy lantadyme",1142,13,11000],"2970":["Mort myre fungus",208,1,13000],"2998":["Toadflax",1963,28,13000],"3000":["Snapdragon",6350,35,11000],"3002":["Toadflax potion (unf)",2179,28,10000],"3004":["Snapdragon potion (unf)",6698,35,10000],"3008":["Energy potion(4)",106,87,2000],"3016":["Super energy(4)",2424,180,2000],"3024":["Super restore(4)",8118,180,2000],"3032":["Agility potion(4)",129,120,2000],"3040":["Magic potion(4)",86,180,2000],"3049":["Grimy toadflax",1804,11,13000],"3051":["Grimy snapdragon",6112,12,11000],"3138":["Potato cactus",57,1,11000],"3408":["Serum 207 (4)",58,8,2000],"5952":["Antidote++(4)",9117,216,4000],"6470":["Compost potion(4)",7,72,50],"6685":["Saradomin brew(4)",5136,120,2000],"6693":["Crushed nest",3420,120,11000],"9736":["Goat horn dust",144,7,13000],"9739":["Combat potion(4)",131,129,2000],"9774":["Herblore cape",0,59400,0],"9998":["Hunter potion(4)",180,9,2000],"10111":["Kebbit teeth dust",228,96,10000],"10142":["Guam tar",10,1,7000],"10143":["Marrentill tar",4,1,7000],"10144":["Tarromin tar",2,1,7000],"10145":["Harralander tar",4,1,11000],"10925":["Sanfew serum(4)",16324,180,2000],"10937":["Nail beast nails",948,180,11000],"11951":["Extended antifire(4)",311,264,2000],"11994":["Lava scale shard",127,12,11000,"Lava scale shard 1"],"12625":["Stamina potion(4)",2336,240,2000],"12640":["Amylase crystal",244,12,11000,"Amylase crystal 1"],"12695":["Super combat potion(4)",11044,150,2000],"12905":["Anti-venom(4)",9496,264,2000],"12913":["Anti-venom+(4)",12700,266,2000],"12934":["Zulrah's scales",117,12,30000,"Zulrah's scales 1"],"13226":["Herb sack",0,0,0],"19662":["Botanical pie",727,18,10000],"21163":["Amulet of chemistry",1492,630,15000],"21622":["Volcanic ash",111,120,13000],"21975":["Crushed superior dragon bones",20400,30,11000],"21978":["Super antifire potion(4)",19326,480,2000],"22209":["Extended super antifire(4)",18795,480,2000],"22443":["Cadantine blood potion (unf)",9856,99,10000],"22446":["Vial of blood",7488,60,13000],"22449":["Battlemage potion(4)",13621,216,2000],"22461":["Bastion potion(4)",14545,216,2000],"26340":["Ancient brew(4)",3128,120,2000],"26368":["Nihil dust",3278,300,11000],"27202":["Menaphite remedy(4)",1912,66,2000],"27272":["Lily of the Sands",2076,120,13000],"27616":["Ancient essence",12,16,300000,"Ancient essence 1"],"27629":["Forgotten brew(4)",3078,120,2000],"28837":["Irit tar",22,1,11000],"29784":["Araxyte venom sac",943,300,11000],"29824":["Extended anti-venom+(4)",16871,266,2000],"29976":["Prescription goggles",0,0,0,"Prescription goggles (focused)"],"29990":["Alchemist's amulet",0,0,0,"Alchemist's amulet (charged)"],"29993":["Aldarium",32822,60,13000],"29996":["Reagent pouch",0,0,0],"30094":["Grimy huasca",7425,15,0],"30097":["Huasca",7232,45,0],"30100":["Huasca potion (unf)",7776,15,10000],"30125":["Prayer regeneration potion(4)",49014,180,2000],"30137":["Goading potion(4)",39289,180,2000],"31484":["Pillar coral",2170,62,13000],"31487":["Umbral coral",2965,93,11000],"31602":["Super fishing potion(4)",1937,150,0],"31626":["Super hunter potion(4)",557,150,0],"31638":["Extended stamina potion(4)",6984,150,0],"31650":["Armadyl brew(4)",1106,150,2000],"31665":["Pillar potion (unf)",1242,15,0],"31668":["Umbral potion (unf)",3295,15,0],"31708":["Crab paste",114,180,13000],"31710":["Rainbow crab paste",1384,180,13000],"32357":["Haddock eye",394,1,0],"32362":["Marlin scales",1241,30,11000]},
  // Herbs: [clean id, grimy id, unfinished potion id, level to clean, xp to clean]
  herbs: [
    [249,199,91,3,2.5],
    [251,201,93,5,3.8],
    [253,203,95,11,5],
    [255,205,97,20,6.3],
    [257,207,99,25,7.5],
    [2998,3049,3002,30,8],
    [259,209,101,40,8.8],
    [261,211,103,48,10],
    [263,213,105,54,11.3],
    [30097,30094,30100,58,11.8],
    [3000,3051,3004,59,11.8],
    [265,215,107,65,12.5],
    [2481,2485,2483,67,13.1],
    [267,217,109,70,13.8],
    [269,219,111,75,15]
  ],
  // Herb potions, 3 doses each: [4-dose id, level, xp, unfinished potion id, raw herb id, secondary id, group, potions per hour]
  potions: [
    [2428,3,25,91,199,221,"Combat",2500],
    [2446,5,37.5,93,201,235,"Poison and fire",2500],
    [113,12,50,95,203,225,"Combat",2500],
    [3408,15,50,95,203,592,"Skilling",2330],
    [6470,22,60,97,205,21622,"Skilling",2500],
    [2430,22,62.5,97,205,223,"Prayer and restore",2500],
    [3008,26,67.5,97,205,1975,"Energy",2500],
    [2432,30,75,99,207,239,"Combat",2500],
    [3032,34,80,3002,3049,2152,"Skilling",2500],
    [9739,36,84,97,205,9736,"Combat",2500],
    [2434,38,87.5,99,207,231,"Prayer and restore",2500],
    [2436,45,100,101,209,221,"Combat",2500],
    [2448,48,106.3,101,209,235,"Poison and fire",2500],
    [2438,50,112.5,103,211,231,"Skilling",2500],
    [3016,52,117.5,103,211,2970,"Energy",2500],
    [9998,53,120,103,211,10111,"Skilling",2500],
    [30137,54,132,97,205,29993,"Combat",2500],
    [2440,55,125,105,213,225,"Combat",2500],
    [30125,58,132,30100,30094,29993,"Prayer and restore",2500],
    [31602,62,140.5,31665,31484,32357,"Skilling",2500],
    [3024,63,142.5,3004,3051,223,"Prayer and restore",2500],
    [2442,66,150,107,215,239,"Combat",2500],
    [31626,67,154,31665,31484,31708,"Skilling",2500],
    [2452,69,157.5,2483,2485,241,"Poison and fire",2500],
    [2444,72,162.5,109,217,245,"Combat",2500],
    [3040,76,172.5,2483,2485,3138,"Combat",2500],
    [2450,78,175,111,219,247,"Brews",2500],
    [22461,80,155,22443,215,245,"Combat",2500],
    [22449,80,155,22443,215,3138,"Combat",2500],
    [6685,81,180,3002,3049,6693,"Brews",2500],
    [26340,85,190,109,217,26368,"Brews",2750],
    [27202,88,200,109,217,27272,"Combat",2500],
    [31650,89,205,31668,31487,31710,"Brews",2750]
  ],
  // Potions made from finished 4-dose potions: [4-dose id, level, xp, ingredients, group, potions per hour (0 = not listed as a method), can be 1-ticked]
  upgrades: [
    [10925,65,160,[[3024,1],[235,1],[1526,1],[10937,1]],"Prayer and restore",0,0],
    [12625,77,102,[[3016,1],[12640,4]],"Energy",2750,1],
    [11951,84,110,[[2452,1],[11994,4]],"Poison and fire",2750,1],
    [31638,85,110,[[12625,1],[32362,4]],"Energy",2750,0],
    [12905,87,120,[[5952,1],[12934,20]],"Poison and fire",2750,1],
    [12695,90,150,[[2436,1],[2440,1],[2442,1],[269,1]],"Combat",2166,0],
    [27629,91,145,[[26340,1],[27616,80]],"Brews",1833,0],
    [21978,92,130,[[2452,1],[21975,1]],"Poison and fire",2500,0],
    [12913,94,125,[[12905,1],[269,1]],"Poison and fire",2500,0],
    [29824,94,80,[[12913,1],[29784,4]],"Poison and fire",1833,0],
    [22209,98,160,[[21978,1],[11994,4]],"Poison and fire",2750,1]
  ],
  // Herb tar, 15 at a time with 15 swamp tar: [tar id, level, xp, clean herb id]
  tars: [
    [10142,19,30,249],
    [10143,31,42.5,251],
    [10144,39,55,253],
    [10145,44,72.5,255],
    [28837,55,85,259]
  ],
  // [progression entry id, xp, Herblore level needed]. Other requirements are read from data.js.
  quests: [[24, 250, 1], [25, 1000, 1], [122, 775, 3], [125, 2000, 8], [84, 2000, 10], [135, 2000, 15], [491, 2500, 16], [197, 1325, 25], [187, 10000, 31], [185, 11000, 31], [492, 2000, 32], [232, 8000, 48], [337, 15000, 52], [257, 3500, 57], [364, 75000, 65], [373, 40000, 70]],
  earlyQuests: 50,   // quests below this level are counted by default
  minStep: .25,   // hours: shorter stretches stay on the previous potion
  routeNote: 'If a new potion would only last a few minutes, the route stays on the last one.',
  gap: 'Do Druidic Ritual first. You can\'t train Herblore without it.',
  // Ways to train. money: skip things that are hard to sell. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 12625, s: function(m) { return m.x; } },
    { id: 'cheap', money: 1, n: 'Cheapest potions', pic: 2434, s: function(m) { return m.pot ? m.c : null; } },
    { id: 'gp', money: 1, n: 'Most profit', pic: 207, s: function(m) { return m.real; } },
    { id: 'use', n: 'Potions you\'ll use', pic: 3024, s: function(m) { return [2428, 2430, 3008, 2434, 3024, 6685].indexOf(m.main) >= 0 ? m.l : null; }, iron: 1 },
    { id: 'mix', n: 'Mixology from 81', pic: 29990, s: function(m) { return m.main === 29990 ? 1e9 : m.pot ? m.x : null; }, iron: 1 }
  ],
  combos: [
    ['Farming', 'Herb runs', 'Where most ironmen get their herbs, and steady money for mains. Use ultracompost, and get 85 Farming for hard contracts.', []],
    ['Magic', 'Degrime', 'Cleans 27 herbs a cast at 70 Magic, for about 47,000 to 50,000 Magic XP an hour. Needs', [235]],
    ['Thieving', 'Brews between artefacts', 'Ancient brews can be mixed on the run between houses in Port Piscarilius. Needs 85 Herblore.', []],
    ['Agility', 'Brews in the Hallowed Sepulchre', 'Ancient and forgotten brews can be mixed while you run it, without slowing you down much.', []],
    ['Hunter', 'Herbiboar', 'Gives herbs and a little Herblore XP. Needs 80 Hunter and 31 Herblore.', []],
    ['Slayer', 'Herb and seed drops', 'Nechryael and dagannoths are good sources of herb seeds.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [21163, '5% chance of a 4-dose potion instead of 3. Five charges', 'Grand Exchange, or enchant a jade amulet', 0],
    [29990, '15% chance of a 4-dose potion. Recharge with amulets of chemistry, ten charges each', 'Mastering Mixology shop', 333],
    [29976, '10% chance to keep the secondary, on most potions', 'Mastering Mixology shop', 333],
    [29996, 'Holds 26 of each secondary', 'Mastering Mixology shop', 333],
    [13226, 'Holds grimy herbs, handy on herb runs', 'Slayer or Tithe Farm shop', 92],
    [1909, '+1 Herblore boost', 'Grand Exchange', 0],
    [19662, '+4 Herblore boost', 'Grand Exchange, or bake it', 0],
    [9774, '+1 boost. Makes unfinished potions from grimy herbs without cleaning them', '99 Herblore', 0]
  ],
  ironman: [
    'Put lamps and books of knowledge into Herblore. Nothing else is as slow to train.',
    'Do the early quests before mixing anything. Druidic Ritual, Recruitment Drive and Jungle Potion alone take you to 13.',
    'Keep 10 workers on herbs in Managing Miscellania.',
    'Pickpocket Master Farmers for seeds. You stop failing at 94 Thieving with the hard Ardougne Diary.',
    'Mastering Mixology gives far more XP per herb than potions and needs no secondaries. It opens at 60, and every recipe is unlocked at 81.',
    'After the hard Desert Diary, Zahur in Nardah turns herbs and vials into unfinished potions for 200 gp each.'
  ],
  imNote: 'Hours are for mixing only. Gathering the herbs takes far longer.',
  settings: [
    ['amulet', 'Amulet', 'chem', { opts: [['none', 'None'], ['chem', 'Amulet of chemistry'], ['alch', "Alchemist's amulet"]] }],
    ['goggles', 'Prescription goggles', false], ['tick', '1-tick the stackables', false],
    ['raw', 'Start from grimy herbs', false, { at: 'calc' }]
  ],
  sources: [['Herblore', 'Herblore'], ['Herblore training', 'Herblore_training'], ['Mastering Mixology', 'Mastering_Mixology'], ['Ironman Herblore', 'Ironman_Guide/Herblore'], ['Extended stamina potion', 'Extended_stamina_potion'], ['A New Leaf', 'A_New_Leaf']],
  groupLabel: 'For', kindLabel: 'Herb',
  methodNote: 'The most profit route allows for buy limits, by spreading each method\'s profit over the hours you can keep it going. Potions are priced as 4-dose, decanted for free by Bob Barter. Mixology\'s profit is the wiki\'s own estimate, not live.',
  places: ['Mixing', 'Cleaning', 'Mastering Mixology'],
  kinds: ['Guam', 'Marrentill', 'Tarromin', 'Harralander', 'Ranarr', 'Toadflax', 'Irit', 'Avantoe', 'Kwuarm', 'Huasca', 'Snapdragon', 'Cadantine', 'Lantadyme', 'Dwarf weed', 'Torstol', 'Coral', 'No herb'],

  // What a thing is, for the filters and colours
  look: function() {
    if (this._look) return this._look;
    var g = this, L = this._look = {};
    function herb(id) { var n = g.items[id][0]; return /coral/i.test(n) ? 'Coral' : g.kinds.find(function(k) { return n.toLowerCase().indexOf(k.toLowerCase()) >= 0; }) || 'No herb'; }
    g.herbs.forEach(function(h) { h.slice(0, 3).forEach(function(i) { L[g.items[i][0]] = ['Herbs and tar', herb(h[1])]; }); });
    g.potions.forEach(function(p) { L[g.items[p[0]][0]] = [p[6], herb(p[4])]; });
    g.upgrades.forEach(function(u) { L[g.items[u[0]][0]] = [u[4], u[3].some(function(k) { return k[0] === 269; }) ? 'Torstol' : 'No herb']; });
    g.tars.forEach(function(t) { L[g.items[t[0]][0]] = ['Herbs and tar', herb(t[3])]; });
    L[g.items[187][0]] = ['Poison and fire', 'Kwuarm'];
    return L;
  },
  group: function(n) { return (this.look()[n] || ['Other'])[0]; },
  kind: function(n) { return (this.look()[n] || [0, 'No herb'])[1]; },
  shape: function(n) { return /\(4\)|\(unf\)|Vial|poison$/.test(n) ? 'Potion' : /^Grimy|tar$/.test(n) || this.herbs.some(function(h) { return this.items[h[0]][0] === n; }, this) ? 'Leaf' : 'Ore'; },
  short: function(id) { return this.items[id][0].replace(/ ?\(4\)$/, ''); },
  // Doses you average from a 3-dose recipe, and what the amulet's charges cost
  amu: function(o) { var p = o.price(21163); return o.ironman ? [3, 0] : o.amulet === 'alch' ? [3.15, .15 * p / 10] : o.amulet === 'chem' ? [3.05, .05 * p / 5] : [3, 0]; },
  // Grimy herb and vial in place of an unfinished potion
  fromRaw: function(p) { var v = p[3] === 22443 ? 22446 : 227; return [[p[4], 1], [v, 1]]; },
  cleanXp: function(p) { var h = this.herbs.find(function(k) { return k[1] === p[4]; }); return h ? h[4] : 0; },

  recipes: function(o) {
    var g = this, out = [], a = g.amu(o), save = o.goggles ? .9 : 1, raw = o.raw || o.ironman;
    g.potions.forEach(function(p) {
      out.push({ id: p[0], n: g.short(p[0]), l: p[1], xa: p[2] + (raw ? g.cleanXp(p) : 0), made: 1, sells: a[0] / 4, extra: a[1], mats: (raw ? g.fromRaw(p) : [[p[3], 1]]).concat([[p[5], save]]),
        note: (raw && g.cleanXp(p) ? 'Includes ' + g.cleanXp(p) + ' XP for cleaning each herb. ' : '') + (o.ironman ? '' : 'Averages ' + a[0] + ' doses a potion, sold as 4-dose.') });
    });
    out.push({ id: 187, l: 60, xa: 137.5 + (raw ? 11.3 : 0), made: 1, mats: (raw ? [[213, 1], [227, 1]] : [[105, 1]]).concat([[241, save]]) });
    g.upgrades.forEach(function(u) { out.push({ id: u[0], n: g.short(u[0]), l: u[1], xa: u[2], made: 1, mats: u[3], note: 'Made from finished 4-dose potions, so you get 4 doses back.' }); });
    g.herbs.forEach(function(h) { out.push({ id: h[0], l: h[3], xa: h[4], made: 1, mats: [[h[1], 1]] }); });
    g.tars.forEach(function(t) { out.push({ id: t[0], l: t[1], xa: t[2], made: 15, mats: [[t[3], 1], [1939, 15]] }); });
    return out;
  },
  // Actions an hour for calculator items with no training method of their own. [rate, 1 if borrowed from something similar]
  pace: function(c, o) {
    var g = this, p = g.potions.find(function(x) { return x[0] === c.id; });
    // From grimy herbs: clean at 5,000 an hour and make the unfinished potions at 4,000 an hour first
    if (p && (o.raw || o.ironman) && g.cleanXp(p)) return [1 / (1 / p[7] + 1 / 5000 + 1 / 4000), 0, 'with cleaning and mixing the herbs'];
    return c.id === 10925 ? [2166, 1] : c.id === 187 ? [o.raw || o.ironman ? 1 / (1 / 2500 + 1 / 5000 + 1 / 4000) : 2500, 1] : 0;
  },
  // Training methods: see skill_smithing.js for what each field means. pot: a potion. vague: no item count to show.
  methods: function(o) {
    var g = this, out = [], im = o.ironman, a = g.amu(o), save = o.goggles ? .9 : 1;
    function many(n) { return /(potion|brew)$/.test(n) ? n + 's' : /remedy$/.test(n) ? 'Menaphite remedies' : n + ' potions'; }
    function add(m) { m.group = m.group || g.group(g.items[m.main][0]); m.own = im; m.count = m.count || 1; out.push(m); }
    g.potions.forEach(function(p) {
      var xa = p[2] + (im ? g.cleanXp(p) : 0);
      add({ n: many(g.short(p[0])), main: p[0], p: 'Mixing', l: p[1], x: p[7] * xa, xa: xa, e: 2, pot: 1, extra: a[1], mats: (im ? g.fromRaw(p) : [[p[3], 1]]).concat([[p[5], save]]), out: [[p[0], a[0] / 4]] });
    });
    g.upgrades.forEach(function(u) {
      if (!u[5]) return;
      var fast = o.tick && u[6], rate = fast ? 4583 : u[5];
      add({ n: many(g.short(u[0])), main: u[0], p: 'Mixing', l: u[1], x: rate * u[2], xa: u[2], e: fast ? 3 : u[3].length > 2 ? 2 : 1, pot: 1, mats: u[3], out: [[u[0], 1]], tip: fast ? 'Rate assumes you 1-tick them by holding the space bar with "All" selected.' : u[6] ? 'Can be 1-ticked for much faster XP. Turn that on above.' : '' });
    });
    g.herbs.forEach(function(h) { add({ n: g.items[h[0]][0] + ', cleaned', main: h[1], p: 'Cleaning', l: h[3], x: 5000 * h[4], xa: h[4], e: 3, mats: [[h[1], 1]], out: [[h[0], 1]], tip: 'Counts 5,000 herbs an hour by hand, a pace you can keep up. Clicking flat out does about 10,000, and letting them clean automatically about 3,000.' }); });
    g.tars.forEach(function(t) { add({ n: g.items[t[0]][0], main: t[0], p: 'Mixing', l: t[1], x: 61000 / 30 * t[2], xa: t[2], e: 2, count: 15, mats: [[t[3], 1], [1939, 15]], out: [[t[0], 15]] }); });
    add({ n: 'Mastering Mixology', main: 29990, group: 'Mixology', p: 'Mastering Mixology', l: 81, x: 70000, xa: 1, e: 2, mats: [], out: [], vague: 1, gfix: 1171976, tip: 'Playing actively at Aldarin with every recipe unlocked. Opens at 60, but it is slower until 81. Needs Children of the Sun.' });
    return out;
  }
};
