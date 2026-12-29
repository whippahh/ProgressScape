// ============================================================
// skill_thieving.js — ProgressScape
// Thieving guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per action: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Thieving training, Stealing artefacts,
// Pyramid Plunder, Knight of Ardougne, and the elf, vyre, Master Farmer and cave goblin wire money making guides), checked December 2026.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Thieving',
  curved: 1,       // you fail less as you level, so rates are worked out level by level
  example: 900218,   // target the calculator opens on: Knight of Ardougne
  intro: function(r) {
    var f = r.of('fast'), k = r.of('knight'), a = r.of('afk'), g = r.of('gp');
    return 'Quests do a lot of the early work: the easier ones get you to level ' + r.quest + '. The fastest route is mostly ' + f.main.join(' and ') + ' and takes about ' + f.hours + '. Knights of Ardougne from 55 are simpler and take ' + k.hours + '. Stealing valuables is the easiest to half-watch, at ' + a.hours + '. The best-paid route makes about ' + g.cost + ' gp in ' + g.hours + '.';
  },
  facts: [['Type', 'Support'], ['Members only', 'Yes'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Key levels', '45 blackjacking, 55 knights, 82 vyres, 91 Pyramid Plunder']],
  // Pictures of the thing itself, where the item it gives would be misleading. = means the wiki's picture is already small
  shots: { "Man or woman": "=Man chathead", "Master Farmer": "=Master Farmer chathead", "Master Farmers": "=Master Farmer chathead", "Guard": "=Guard chathead", "Knight of Ardougne": "=Knight of Ardougne chathead", "Knights of Ardougne": "=Knight of Ardougne chathead", "Menaphite Thug": "=Menaphite Thug chathead", "Blackjacking": "=Menaphite Thug chathead", "Gnome": "=Gnome chathead", "Elf": "=Lindir chathead", "Elves": "=Lindir chathead", "TzHaar-Hur": "=TzHaar-Hur chathead", "Rogue": "Rogue", "Paladin": "Paladin", "Hero": "Hero", "Warrior": "Al Kharid warrior", "Vegetable stall": "Veg stall", "Bakery stall": "Baker's stall (Ardougne)", "Bakery stalls": "Baker's stall (Ardougne)", "Silk stall": "Silk stall", "Silver stall": "Silver stall", "Fur stall": "Fur stall", "Fish stall": "Fish stall", "Spice stall": "Spice stall", "Gem stall": "Gem stall", "Cannonball stall": "Cannonball stall", "Port Roberts stalls": "Cannonball stall", "Stone chest": "Stone chest", "Sorceress's Garden, summer": "=Summer sq'irk" },
  tints: { 'Pickpocketing': '#a8743c', 'Stalls': '#4f9d6b', 'Chests': '#c98a45', 'Activities': '#8a62b8', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"995":["Coins",0,0,0,"Coins 1"],"1523":["Lockpick",266,0,250],"1631":["Uncut dragonstone",12904,0,10000],"5295":["Ranarr seed",22224,0,200,"Ranarr seed 1"],"5554":["Rogue mask",0,0,0],"9044":["Pharaoh's sceptre",0,0,0,"Pharaoh's sceptre (3)"],"9777":["Thieving cape",0,0,0],"10075":["Gloves of silence",2046,0,8000],"10981":["Cave goblin wire",3693,0,11000],"21143":["Dodgy necklace",1129,0,10000],"23959":["Enhanced crystal teleport seed",2929252,0,100],"24777":["Blood shard",8103570,0,8],"900201":["Man or woman",0,0,0,"Coin pouch (man & woman)"],"900202":["Vegetable stall",0,0,0,"Cabbage"],"900203":["Bakery stall",0,0,0,"Cake"],"900204":["Farmer",0,0,0,"Coin pouch (farmer)"],"900205":["H.A.M. member",0,0,0,"Coin pouch (H.A.M. member)"],"900206":["Silk stall",0,0,0,"Silk"],"900207":["Fruit stall",0,0,0,"Strange fruit"],"900208":["Warrior",0,0,0,"Coin pouch (warrior)"],"900209":["Rogue",0,0,0,"Coin pouch (rogue)"],"900210":["Fur stall",0,0,0,"Grey wolf fur"],"900211":["Cave goblin",0,0,0,"Coin pouch (cave goblin)"],"900212":["Master Farmer",0,0,0,"Coin pouch (farmer)"],"900213":["Guard",0,0,0,"Coin pouch (guard)"],"900214":["Fish stall",0,0,0,"Raw salmon"],"900215":["Bearded bandit",0,0,0,"Coin pouch (bearded Pollnivnian bandit)"],"900216":["Wealthy citizen",0,0,0,"Coin pouch (Wealthy citizen)"],"900217":["Silver stall",0,0,0,"Silver ore"],"900218":["Knight of Ardougne",0,0,0,"Coin pouch (knight of Ardougne)"],"900219":["Bandit",0,0,0,"Coin pouch (Pollnivnian bandit)"],"900220":["Stone chest",0,0,0,"Lockpick"],"900221":["Spice stall",0,0,0,"Spice"],"900222":["Menaphite Thug",0,0,0,"Coin pouch (Menaphite thug)"],"900223":["Paladin",0,0,0,"Coin pouch (paladin)"],"900224":["Gnome",0,0,0,"Coin pouch (gnome)"],"900225":["Gem stall",0,0,0,"Uncut diamond"],"900226":["Dorgesh-Kaan rich chest",0,0,0,"Lockpick"],"900227":["Hero",0,0,0,"Coin pouch (hero)"],"900228":["Vyre",0,0,0,"Coin pouch (vyre)"],"900229":["Ore stall",0,0,0,"Runite ore"],"900230":["Rogues' Castle chest",0,0,0,"Uncut dragonstone"],"900231":["Elf",0,0,0,"Coin pouch (elf)"],"900232":["Cannonball stall",0,0,0,"Steel cannonball"],"900233":["TzHaar-Hur",0,0,0,"Coin pouch (hero)"],"900250":["Stolen artefact",0,0,0,"Stolen circlet"],"900251":["Valuables",0,0,0,"Valuables 1"]},
  // [id, level, xp, p = pickpocket, s = stall, c = chest]
  targets: [
    [900201,1,8,"p"],
    [900202,2,10,"s"],
    [900203,5,16,"s"],
    [900204,10,14.5,"p"],
    [900205,15,22.2,"p"],
    [900206,20,24,"s"],
    [900207,25,28.5,"s"],
    [900208,25,26,"p"],
    [900209,32,36.5,"p"],
    [900210,35,45,"s"],
    [900211,36,40,"p"],
    [900212,38,43,"p"],
    [900213,40,46.8,"p"],
    [900214,42,42,"s"],
    [900215,45,65,"p"],
    [900216,50,96,"p"],
    [900217,50,205,"s"],
    [900218,55,84.3,"p"],
    [900219,55,84.3,"p"],
    [900220,64,280,"c"],
    [900221,65,92,"s"],
    [900222,65,137.5,"p"],
    [900223,70,131.8,"p"],
    [900224,75,133.5,"p"],
    [900225,75,408,"s"],
    [900226,78,650,"c"],
    [900227,80,163.3,"p"],
    [900228,82,306.9,"p"],
    [900229,82,350,"s"],
    [900230,84,701.7,"c"],
    [900231,85,353.3,"p"],
    [900232,87,223,"s"],
    [900233,90,103.4,"p"]
  ],
  // XP an hour by level, from the wiki
  rates: {
    cox: [[1, 30000], [45, 50000]], bakery: [[5, 19200]], fruit: [[25, 42750]], villa: [[36, 45000], [60, 80000]],
    black: [[45, 86000], [50, 90000], [54, 93000], [55, 121000], [60, 126000], [64, 130000], [65, 209000], [70, 218000], [75, 226000], [80, 233000], [85, 241000], [90, 248000], [95, 255000], [99, 261000]],
    art: [[49, 150000], [55, 163000], [60, 174000], [65, 186000], [70, 197000], [75, 208000], [80, 219000], [85, 230000], [90, 241000], [95, 252000], [99, 261000]],
    val: [[50, 72000], [60, 80000], [70, 93000], [80, 95000], [90, 100000], [99, 105000]],
    knight: [[55, 86000], [60, 98000], [65, 109000], [70, 124000], [75, 141000], [80, 159000], [85, 182000], [90, 209000], [95, 240000]],
    pp: [[71, 125000], [80, 125000], [81, 190000], [90, 190000], [91, 270000]],
    port: [[20, 6015], [34, 6015], [35, 40501], [41, 40501], [42, 54736], [49, 54736], [50, 83809], [64, 83809], [65, 120300], [74, 120300], [75, 148370], [81, 148370], [82, 205312], [86, 205312], [87, 255437]],
    farmer: [[38, 27474], [50, 34609], [60, 42001], [70, 51231], [72, 59187], [80, 75293], [90, 98285], [94, 129000]],
    farmergp: [[38, 86495], [50, 217915], [60, 264457], [70, 322570], [72, 372664], [80, 474072], [90, 618842], [94, 812231]],
    vyre: [[82, 140900], [99, 221000]], vyregp: [[82, 1808215], [99, 2707846]],   // 459 and 722 pickpockets an hour
    elf: [[85, 141700], [99, 197848]], elfgp: [[85, 2886672], [99, 3912785]]   // 401 and 560 pickpockets an hour
  },
  // [progression entry id, xp, Thieving level needed, 1 = needs high levels in other skills]
  quests: [[53,4500,1],[79,4500,1],[157,7000,1],[33,1250,1],[31,1500,1],[28,2175,1],[34,500,1],[207,3000,1],[149,2812,1],[109,1500,14],[183,1000,17],[93,2000,20],[486,2500,20],[35,1775,21],[140,6000,22],[51,2000,23],[54,1000,25],[120,1000,25],[206,6000,25],[178,3500,30],[80,15000,30],[81,10000,34],[127,1000,37],[257,2500,40,1],[232,8000,45,1],[266,8000,48,1],[209,40000,50],[345,50000,55],[265,5000,56],[337,25000,58],[352,50000,60],[357,40000,62],[361,50000,64],[363,55000,66],[364,80000,72]],
  earlyQuests: 50,
  minStep: .2,   // hours: shorter stretches stay on the previous method
  routeNote: 'Only the Rogues\' Castle route goes into the Wilderness.',
  // Ways to train. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 9044, iron: 1, s: function(m) { return m.wild ? null : m.x; } },
    { id: 'knight', n: 'Knights of Ardougne from 55', pic: 900218, iron: 1, s: function(m) { return m.knight ? 1e9 : m.l < 55 ? m.x : null; } },
    { id: 'afk', n: 'Valuables from 50', pic: 900251, iron: 1, s: function(m) { return m.val ? 1e9 : m.l < 50 ? m.x : null; } },
    { id: 'gp', n: 'Most profit', money: 1, pic: 24777, s: function(m) { return m.wild ? null : m.x >= 25000 ? Math.max(1, m.real + 3000) : m.x / 1e6; } },
    { id: 'wild', n: "Rogues' Castle from 84", pic: 1631, iron: 1, s: function(m) { return m.rogue ? 1e9 : m.l < 84 && !m.wild ? m.x : null; } }
  ],
  combos: [
    ['Agility', 'Underwater Agility and Thieving', 'Trains both skills at once on Fossil Island. Usually worth it from 85 Thieving.', [99]],
    ['Agility', 'Hallowed Sepulchre', 'Looting coffins on the way gives gp and some Thieving XP. Needs 66 Thieving for the best floors.', [340]],
    ['Farming', 'Master Farmers', 'Ranarr, snapdragon and snape grass seeds. Higher Farming gives better seeds, up to 85.', []],
    ['Firemaking', 'Stealing artefacts', 'You can burn logs, blow glass or mix potions while running between houses.', []],
    ['Crafting', 'TzHaar-Hur', 'At 99, pickpocketing them gives gems to cut, for up to 60,000 Crafting XP an hour on top.', [279]],
    ['Herblore', 'Sorceress\'s Garden', 'Summer sq\'irks give up to 150,000 XP an hour from 65 and trade for juice that boosts Thieving by 3.', [326]]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [5554, 'Doubles every pickpocket\'s loot with the full set. No extra XP', "Rogues' Den, 50 Thieving and 50 Agility", 323, 'Rogue equipment'],
    [21143, '25% chance not to be stunned or hurt when you fail. 10 charges', 'Grand Exchange', 0],
    [10075, '5% better pickpocketing. They wear out after 62 fails', 'Grand Exchange, or made with 64 Crafting', 0],
    [995, '10% better pickpocketing in Ardougne', 'Medium Ardougne Diary', 240, 'Ardougne Diary, medium'],
    [995, '10% better pickpocketing everywhere', 'Hard Ardougne Diary', 398, 'Ardougne Diary, hard'],
    [9777, '+1 Thieving, and better pickpocketing', '99 Thieving', 0]
  ],
  ironman: [
    'Hazeel Cult and Fight Arena have no requirements and take you to 18 between them.',
    'Steal silk at 20 and sell it to the silk merchant for 60 gp each.',
    'Hosidius fruit stalls to 45, then blackjack for starting cash.',
    'Get rogue equipment at 50 before you pickpocket for money.',
    'Vyres from 82 for blood shards, and Master Farmers from 94 for herb seeds.'
  ],
  imNote: '',
  settings: [['rogue', 'Rogue equipment', false], ['port', 'Port Roberts unlocked', true]],
  sources: [['Thieving training', 'Thieving_training'], ['Thieving', 'Thieving'], ['Ironman Thieving', 'Ironman_Guide/Thieving'], ['Stealing artefacts', 'Stealing_artefacts'], ['Pyramid Plunder', 'Pyramid_Plunder'], ['Knight of Ardougne', 'Knight_of_Ardougne'], ['Pickpocketing elves', 'Money_making_guide/Pickpocketing_elves'], ['Pickpocketing vyres', 'Money_making_guide/Pickpocketing_vyres'], ['Pickpocketing Master Farmers', 'Money_making_guide/Pickpocketing_master_farmers'], ['Stealing cave goblin wire', 'Money_making_guide/Stealing_cave_goblin_wire']],
  groupLabel: 'Kind', kindLabel: 'Level', makeLabel: 'Steal this many',
  methodNote: 'Rates are for your level, or the level a method opens if you are below it. Profit for elves, vyres, Master Farmers and Rogues\' Castle is the wiki\'s, not live, and assumes rogue equipment for the first three. Stall, chest and Pyramid Plunder loot counts as 0 gp where the wiki gives no figure. Food isn\'t counted.',
  places: ['Ardougne', 'Al Kharid', 'Pollnivneach', 'Hosidius', 'Varlamore', 'Port Piscarilius', 'Sophanem', 'Dorgesh-Kaan', 'Darkmeyer', 'Prifddinas', 'Port Roberts', 'Wilderness', 'Chambers of Xeric'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  find: function(n) { var g = this; return g.targets.find(function(t) { return g.items[t[0]][0] === n; }); },
  group: function(n) { var t = this.find(n); return t ? { p: 'Pickpocketing', s: 'Stalls', c: 'Chests' }[t[3]] : 'Other'; },
  kind: function(n) { var t = this.find(n), l = t ? t[1] : 1; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function() { return 'Other'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },

  recipes: function(o) {
    var g = this, R = g.rates, rate = {};
    rate[900218] = R.knight; rate[900212] = R.farmer; rate[900228] = R.vyre; rate[900231] = R.elf;
    // One rate table each: blackjacking changes target at 55 and 65
    rate[900203] = R.bakery; rate[900207] = R.fruit; rate[900222] = R.black; rate[900215] = [[45, 86000], [50, 90000], [54, 93000]]; rate[900219] = [[55, 121000], [60, 126000], [64, 130000]]; rate[900226] = [[78, 220000]]; rate[900230] = [[84, 285000]];
    return g.targets.map(function(t) {
      var lv = Math.max(o.level, t[1]), ph = rate[t[0]] ? g.at(rate[t[0]], lv) / t[2] : 0;
      return { id: t[0], l: t[1], xa: t[2], made: 1, gather: 1, ph: ph, mats: [], note: ph ? 'About ' + Math.round(ph).toLocaleString('en-GB') + ' an hour at level ' + lv + '.' : '' };
    });
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, R = g.rates, out = [], im = o.ironman, two = o.rogue ? 2 : 1;
    function lv(l) { return Math.max(o.level, l); }
    // Measured in XP. t: rate table. out and mats are for each point of XP
    function add(m, t) { m.x = g.at(t, lv(m.l)); m.xa = 1; m.vague = 1; m.mats = m.mats || []; m.out = im ? [] : m.out || []; m.own = im; if (!m.mats.length && !m.out.length && !m.coins && m.gfix == null) m.gx = 1e-9; out.push(m); }
    add({ n: 'Chambers of Xeric chests', main: 1523, group: 'Chests', p: 'Chambers of Xeric', l: 1, e: 2, tip: 'Pick the chests in the Thieving room. Bring a lockpick.' }, R.cox);
    add({ n: 'Bakery stalls', main: 900203, group: 'Stalls', p: 'Ardougne', l: 5, e: 2, tip: '' }, R.bakery);
    if (o.port) add({ n: 'Port Roberts stalls', main: 900232, group: 'Stalls', p: 'Port Roberts', l: 20, e: 3, tip: 'Needs 50 Sailing. Steal from the best two stalls you can, timed around the guards.' }, R.port);
    add({ n: 'Fruit stalls', main: 900207, group: 'Stalls', p: 'Hosidius', l: 25, e: 2, tip: 'Swap between the two stalls in the house by the magic trees.' }, R.fruit);
    add({ n: 'Aldarin villa chests', main: 1523, group: 'Chests', p: 'Varlamore', l: 36, e: 2, tip: 'Bring lockpicks and stamina potions.' }, R.villa);
    add({ n: 'Master Farmers', main: 900212, group: 'Pickpocketing', p: 'Varlamore', l: 38, e: 2, gfix: g.at(R.farmergp, lv(38)), tip: 'Never fails from 94 with the hard Ardougne Diary. Rates assume the diary from 72.' }, R.farmer);
    if (!im) add({ n: 'Cave goblin wire', main: 10981, group: 'Activities', p: 'Dorgesh-Kaan', l: 44, e: 1, out: [[10981, 420 / 9240]], tip: 'About 420 an hour. Needs Death to the Dorgeshuun. Almost no XP.' }, [[44, 9240]]);
    // About 2.5M coins over 45 to 91 on the wiki, which is .43 a point of XP
    add({ n: 'Blackjacking', main: 900222, group: 'Pickpocketing', p: 'Pollnivneach', l: 45, e: 3, need: 80, coins: im ? 0 : .43 * two, tip: 'Bearded bandits, then bandits at 55 and Menaphite Thugs at 65. Heal with jugs of wine. Needs The Feud.' }, R.black);
    add({ n: 'Stealing artefacts', main: 900250, group: 'Activities', p: 'Port Piscarilius', l: 49, e: 3, gfix: im ? null : 41250, tip: 'About 55 an hour, using a teleport back after each one. Needs a lockpick.' }, R.art);
    add({ n: 'Valuables', main: 900251, group: 'Activities', p: 'Varlamore', l: 50, e: 1, val: 1, gfix: im ? null : 110000, tip: 'Search the houses in Civitas illa Fortis and sell what you find to Oriana. Needs Children of the Sun.' }, R.val);
    add({ n: 'Knights of Ardougne', main: 900218, group: 'Pickpocketing', p: 'Ardougne', l: 55, e: 2, knight: 1, coins: im ? 0 : 50 / 84.3 * two, tip: 'Never fails from 95 with the medium Ardougne Diary. Bring food and dodgy necklaces before that.' }, R.knight);
    add({ n: 'Pyramid Plunder', main: 9044, group: 'Activities', p: 'Sophanem', l: 71, e: 3, tip: 'Rooms open every 10 levels from 21, but it only gets good from 71. Needs Icthlarin\'s Little Helper started.' }, R.pp);
    add({ n: "Sorceress's Garden, summer", main: 900207, group: 'Activities', p: 'Al Kharid', l: 65, e: 3, tip: 'The wiki\'s realistic rate.' }, [[65, 140000]]);
    add({ n: 'Dorgesh-Kaan rich chests', main: 900226, group: 'Chests', p: 'Dorgesh-Kaan', l: 78, e: 3, tip: 'Without banking. Needs Death to the Dorgeshuun and a lockpick.' }, [[78, 220000]]);
    if (!im) add({ n: 'Dorgesh-Kaan rich chests, banking', main: 900226, group: 'Chests', p: 'Dorgesh-Kaan', l: 78, e: 3, gfix: 300000, tip: 'Needs Death to the Dorgeshuun and a lockpick.' }, [[78, 190000]]);
    add({ n: 'Vyres', main: 900228, group: 'Pickpocketing', p: 'Darkmeyer', l: 82, e: 2, gfix: im ? null : g.at(R.vyregp, lv(82)), tip: 'Most of the profit is rare blood shards. Needs Sins of the Father, rogue equipment and the hard Ardougne Diary.' }, R.vyre);
    add({ n: "Rogues' Castle chests", main: 900230, group: 'Chests', p: 'Wilderness', l: 84, e: 3, wild: 1, rogue: 1, gfix: im ? null : 2450000, tip: 'Players will attack you. The rate allows for the odd death and no banking.' }, [[84, 285000]]);
    add({ n: 'Elves', main: 900231, group: 'Pickpocketing', p: 'Prifddinas', l: 85, e: 2, gfix: im ? null : g.at(R.elfgp, lv(85)), tip: 'Most of the profit is rare teleport seeds. Needs Song of the Elves, rogue equipment and the hard Ardougne Diary.' }, R.elf);
    return out;
  },

  // XP an hour by level for the main methods
  extra: {
    id: 'rates', title: 'XP an hour as you level', noun: 'methods', intro: 'How each method speeds up with your level.',
    head: [['Method'], ['40', 'r'], ['50', 'r'], ['60', 'r'], ['70', 'r'], ['80', 'r'], ['90', 'r'], ['99', 'r']],
    rows: function(o) {
      var g = this, at = [40, 50, 60, 70, 80, 90, 99], cols = at.map(function(l) { return g.methods(Object.assign({}, o, { level: l })); });
      return cols[6].slice().sort(function(a, b) { return a.l - b.l; }).filter(function(m) { return m.l >= 15; }).map(function(m) {
        return { id: m.main, n: m.n, l: m.l, no: m.l > o.level, c: cols.map(function(c, i) { var e = c.find(function(x) { return x.n === m.n; }); return at[i] < m.l ? '' : Math.round(e.x / 100) / 10 + 'k'; }) };
      });
    }
  }
};
