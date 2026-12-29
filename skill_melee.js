// ============================================================
// skill_melee.js — ProgressScape
// Attack, Strength and Defence guide data (Hitpoints comes along with all three). Drawn by skill_guide.js.
// Crab and free-to-play rates are worked out here from the game's damage formulas (OSRS Wiki: Maximum melee hit, Damage per second).
// Weapon and monster stats: the wiki's own numbers. Nightmare Zone, nagua, monkey, Scurrius and gargoyle rates: OSRS Wiki
// (Pay-to-play melee training, Nightmare Zone strategies, two money making guides), checked December 2026.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Melee', icon: 'Attack_style_icon',
  curved: 1,       // damage grows with your level, so rates are worked out level by level
  example: 900507,   // monster the calculator opens on: ammonite crab
  intro: function(r) {
    var f = r.of('fast'), c = r.of('crab'), n = r.of('nmz'), g = r.of('gp');
    return 'Pick the skill you want to train below, and everything on the page follows it. Quests get you to level ' + r.quest + ' first. The fastest route is mostly ' + f.main.join(' and ') + ' and takes about ' + f.hours + '. The Gemstone Crab needs almost no clicking and takes ' + c.hours + '. The Nightmare Zone from 60 takes ' + n.hours + '. Killing gargoyles from 80 makes ' + g.cost + ' gp in ' + g.hours + '.';
  },
  facts: [['Type', 'Combat'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Order to train', 'All three evenly until you can use your best weapon and armour. Then Strength, Attack, Defence'], ['Hitpoints', 'You get a third of your melee XP as Hitpoints XP. Three 99s gives you 99 Hitpoints']],
  // Pictures of the thing itself, where the item it gives would be misleading. = means the wiki's picture is already small
  shots: { "Cow": "Cow (1)", "Cows": "Cow (1)", "Giant frog": "Giant frog", "Giant frogs": "Giant frog", "Flesh Crawler": "Flesh Crawler", "Flesh crawlers": "Flesh Crawler", "Scurrius": "Scurrius", "Sulphur naguas": "Sulphur Nagua", "Gargoyles": "Gargoyle", "Maniacal monkeys with Hallowfell": "Maniacal monkey" },
  tints: { 'Crabs': '#c98a45', 'Nightmare Zone': '#8a62b8', 'Monsters': '#c0563f', 'Free to play': '#4f9d6b', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"1321":["Bronze scimitar",100,0,125],"1323":["Iron scimitar",120,0,125],"1325":["Steel scimitar",74,0,125],"1327":["Black scimitar",1635,0,125],"1329":["Mithril scimitar",399,0,125],"1331":["Adamant scimitar",1314,0,125],"1333":["Rune scimitar",15073,0,70],"1725":["Amulet of strength",1341,0,125],"3105":["Climbing boots",732,0,200],"4151":["Abyssal whip",737994,0,70],"4587":["Dragon scimitar",59803,0,70],"6528":["Tzhaar-ket-om",135280,0,70],"6570":["Fire cape",0,0,0],"6585":["Amulet of fury",2206552,0,8],"7462":["Barrows gloves",0,0,0],"10551":["Fighter torso",0,0,0],"11773":["Berserker ring (i)",0,0,0],"11840":["Dragon boots",181240,0,70],"11889":["Zamorakian hasta",798443,0,8],"12695":["Super combat potion(4)",10786,0,2000],"12954":["Dragon defender",0,0,0],"13263":["Abyssal bludgeon",9230815,0,8],"13265":["Abyssal dagger",866887,0,8],"19553":["Amulet of torture",16901190,0,8],"20727":["Leaf-bladed battleaxe",58167,0,70],"21742":["Granite hammer",6768109,0,8],"22324":["Ghrazi rapier",17299668,0,8],"23528":["Sarachnis cudgel",71534,0,70],"24417":["Inquisitor's mace",137785268,0,8],"26219":["Osmumten's fang",12855718,0,8],"28338":["Soulreaper axe",301547394,0,5],"28810":["Zombie axe",1003556,0,0],"28997":["Dual macuahuitl",3048111,0,15],"29084":["Sulphur blades",19298,0,15],"29796":["Noxious halberd",30508401,0,8],"29889":["Glacial temotli",50138,0,15],"34027":["Hallowfell",2030451,0,100],"900501":["Cow",0,0,0,"Cowhide"],"900502":["Barbarian",0,0,0,"Beer"],"900503":["Giant frog",0,0,0,"Big bones"],"900504":["Flesh Crawler",0,0,0,"Iron ore"],"900505":["Giant spider",0,0,0,"Spider on stick"],"900506":["Sand Crab",0,0,0,"Sand Crab"],"900507":["Ammonite Crab",0,0,0,"Ammonite Crab"],"900508":["Gemstone Crab",0,0,0,"Gemstone Crab"],"900510":["Nightmare Zone",0,0,0,"Dream potion"],"900511":["Sulphur Nagua",0,0,0,"Sulphur blades"],"900512":["Maniacal monkey",0,0,0,"Hallowfell"],"900513":["Scurrius",0,0,0,"Scurrius' spine"],"900514":["Gargoyle",0,0,0,"Granite maul"]},
  // [weapon, Attack level, Strength level, speed in ticks, strength bonus, accuracy bonus, 1 = two-handed, 1 = can't train Strength alone, 2 = a second hit that needs the first to land, 3 = only Defence alone]
  weapons: [
    [1321,1,1,4,6,7,0,0],
    [1323,1,1,4,9,10,0,0],
    [1325,5,1,4,14,15,0,0],
    [1327,10,1,4,14,19,0,0],
    [1329,20,1,4,20,21,0,0],
    [1331,30,1,4,28,29,0,0],
    [1333,40,1,4,44,45,0,0],
    [21742,50,50,4,56,57,0,0],
    [29084,55,1,4,64,72,1,0],
    [29889,55,1,4,64,72,1,0],
    [4587,60,1,4,66,67,0,0],
    [20727,65,1,5,92,72,0,0],
    [28810,65,1,5,107,105,0,0],
    [23528,65,1,4,70,70,0,0],
    [4151,70,1,4,82,82,0,1],
    [13265,70,1,4,75,75,0,0],
    [11889,70,1,4,75,85,0,3],
    [13263,70,70,4,85,102,1,0],
    [28997,70,75,4,81,121,1,2],
    [34027,75,1,6,110,117,1,0],
    [22324,80,1,4,93,100,0,0],
    [24417,80,1,4,96,102,0,0],
    [29796,80,1,5,142,132,1,0],
    [28338,80,80,5,125,134,1,0],
    [26219,82,1,5,103,105,0,0]
  ],
  // [id, level, hitpoints (0 = never dies), Defence, defence bonus, share of the time you're hitting, 1 = free to play]
  monsters: [
    [900501,1,8,1,-21,0.6,1],
    [900502,10,24,10,3,0.6,1],
    [900503,20,23,6,0,0.65,1],
    [900504,40,25,10,15,0.8,1],
    [900505,60,50,31,10,0.85,1],
    [900506,1,60,1,0,0.88,0],
    [900507,1,100,1,0,0.92,0],
    [900508,1,0,1,0,0.95,0]
  ],
  // What armour, jewellery and an off-hand add, by the lowest of your levels: [level, strength, accuracy, how much of that is the off-hand]
  kit: {
    f2p: [[1, 10, 0, 0, 0]],                                        // amulet of strength
    low: [[1, 12, 0, 0, 0], [40, 23, 26, 5, 19], [60, 24, 31, 6, 24]],   // plus climbing boots, combat bracelet and a defender
    mid: [[1, 12, 0, 0, 0], [40, 36, 31, 5, 19], [60, 51, 37, 6, 24]],   // plus barrows gloves, fighter torso, Neitiznot helm, dragon boots, fire cape and berserker ring (i)
    top: [[1, 12, 0, 0, 0], [40, 36, 31, 5, 19], [60, 51, 37, 6, 24], [80, 77, 76, 8, 29]]   // plus Torva, infernal cape, amulet of rancour, ferocious gloves and ultor ring
  },
  // XP an hour by Strength level, from the wiki
  rates: {
    nmz: [[50, 50000], [75, 80000], [99, 102000]],   // the wiki gives 50,000 to 80,000 at 50 to 75, then 800 to 1,000 more a level, up to about 105,000
    nagua: [[55, 68000], [60, 75000], [75, 130000]], monkey: [[75, 200000], [99, 300000]], scur: [[50, 65000], [70, 100000]]
  },
  // Quest XP for each skill: [progression entry id, xp, level needed, 1 = needs high levels in other skills]
  questsBy: {"Attack":[[16,13750,1],[17,11450,1],[28,12175,1],[40,18400,1],[112,4825,1],[36,3000,1],[68,2000,1],[78,1000,1],[141,3000,1],[134,600,1],[136,2000,1],[155,2500,1,1],[149,2812,1,1],[197,3075,1,1],[296,20000,1,1]],"Strength":[[16,13750,1],[148,18650,1],[83,6625,1],[200,22000,1],[139,4000,1],[116,4662.5,1],[134,600,1],[136,2000,1],[155,2500,1,1],[149,2812,1,1],[197,3075,1,1],[208,10000,1,1],[265,30000,60,1],[296,20000,1,1]],"Defence":[[38,15300,1],[148,18650,1],[44,2000,1],[86,500,1],[134,600,1],[136,2000,1],[225,2000,1,1],[149,2812,1,1],[197,3075,1,1],[234,12000,1,1],[177,5000,30,1],[272,33000,65,1],[296,20000,65,1]]},
  earlyQuests: 50,
  minStep: .3,   // hours: shorter stretches stay on the previous method
  routeNote: 'Rates use your own Attack and Strength if your name is loaded. If not, the other skill is taken as keeping pace up to 75. This is for one skill at a time.',
  // Ways to train. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 900512, iron: 1, s: function(m) { return m.x; } },
    { id: 'crab', n: 'Gemstone Crab', pic: 900508, iron: 1, s: function(m) { return m.main === 900508 ? 1 : null; } },
    { id: 'nmz', n: 'Nightmare Zone from 60', pic: 900510, iron: 1, s: function(m) { return m.nmz ? 1e9 : m.l < 60 && m.e < 3 ? m.x : null; } },
    { id: 'gp', n: 'Gargoyles from 80', money: 1, pic: 900514, iron: 1, s: function(m) { return m.gar ? 1e9 : m.l < 80 && m.e < 3 ? m.x : null; } },
    { id: 'f2p', n: 'Free to play', pic: 1333, iron: 1, only: [112, 148],   // Vampyre Slayer and Dragon Slayer I, the two free quests
      s: function(m) { return m.f2p ? m.x : null; } }
  ],
  combos: [
    ['Slayer', 'Slayer tasks', 'Most players get their last melee levels from Slayer, because it makes gp and unlocks bosses. A Slayer helmet adds about 17% to accuracy and damage on task.', []],
    ['Hitpoints', 'Every melee skill', 'You get 1.33 Hitpoints XP for every point of damage. You start at 10, and never train it on its own.', []],
    ['Prayer', 'Piety', 'Adds 20% Attack, 23% Strength and 25% Defence. Needs 70 Prayer, 70 Defence and', [272, 296]],
    ['Ranged', 'Chinchompas on long fuse', 'Gives Defence XP faster than melee does at high levels.', []],
    ['Magic', 'Burst and barrage on defensive', 'Also gives Defence XP faster than melee at high levels.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [12695, 'Adds 5 plus 15% to Attack, Strength and Defence. Counted in the rates below', 'Grand Exchange, or 90 Herblore', 0, 'Super combat potion'],
    [7462, '+12 strength, the best gloves until 80 Attack and Defence', 'Recipe for Disaster', 261],
    [10551, '+4 strength body with no cost', 'Barbarian Assault', 147],
    [12954, '+6 strength off-hand', "Warriors' Guild", 205],
    [6570, '+4 strength cape', 'Fight Caves', 279],
    [11773, '+8 strength ring once imbued', 'Dagannoth Rex, then imbue it', 0],
    [6528, 'The two-handed obsidian weapon. The obsidian set and berserker necklace boost obsidian weapons in the Nightmare Zone', 'TzHaar', 0]
  ],
  ironman: [
    'Waterfall Quest has no requirements and gives 13,750 Attack and 13,750 Strength XP. Do Witch\'s House first for Hitpoints.',
    'Tree Gnome Village, Fight Arena and The Grand Tree take Attack most of the way to 45.',
    'The Gemstone Crab only needs Children of the Sun, and gives a few gems.',
    'Get a dragon defender and fighter torso at 60. Both are untradeable, so they cost mains the same effort.',
    'Sulphur naguas from 55 drop their own best weapons, the sulphur blades and glacial temotli.'
  ],
  imNote: '',
  settings: [
    ['sk', 'Skill to train', 'Strength', { opts: [['Attack', 'Attack'], ['Strength', 'Strength'], ['Defence', 'Defence']] }],
    ['cap', 'Most to spend on a weapon', '5000000', { opts: [['100000', '100k'], ['1000000', '1M'], ['5000000', '5M'], ['50000000', '50M'], ['1e12', 'Any price']] }],
    ['kit', 'Armour and jewellery', 'mid', { opts: [['low', 'Cheap'], ['mid', 'Good'], ['top', 'Best']] }],
    ['pot', 'Super combat potions', true], ['moons', 'Perilous Moons started', true], ['mm2', 'Monkey Madness II started', true]
  ],
  sources: [['Melee training', 'Pay-to-play_melee_training'], ['Free-to-play melee training', 'Free-to-play_melee_training'], ['Attack', 'Attack'], ['Strength', 'Strength'], ['Defence', 'Defence'], ['Hitpoints', 'Hitpoints'], ['Maximum melee hit', 'Maximum_melee_hit'], ['Damage per second', 'Damage_per_second/Melee'], ['Gemstone Crab', 'Gemstone_Crab'], ['Nightmare Zone', 'Nightmare_Zone/Strategies'], ['Sulphur Naguas', 'Money_making_guide/Killing_sulphur_naguas'], ['Gargoyles', 'Money_making_guide/Killing_gargoyles'], ['Hallowfell', 'Hallowfell']],
  groupLabel: 'Kind', kindLabel: 'Level', f2p: 1, makeLabel: 'Kill this many',
  methodNote: 'XP is for the skill you picked. Crab and free-to-play rates come from the damage formulas, using the best weapon you can wield for your budget. How much of the time you are hitting is our estimate. Naguas, monkeys, Scurrius and the Nightmare Zone use the wiki\'s rates. Nagua and gargoyle profits are the wiki\'s figures, not live.',
  places: ['Lumbridge', 'Stronghold of Security', 'Varrock', 'Zeah', 'Fossil Island', 'Varlamore', 'Yanille', 'Ape Atoll', 'Slayer Tower'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  mon: function(n) { var g = this; return g.monsters.find(function(m) { return g.items[m[0]][0] === n; }); },
  group: function(n) { var m = this.mon(n); return m ? m[6] ? 'Free to play' : 'Crabs' : n === 'Nightmare Zone' ? n : 'Monsters'; },
  kind: function(n) { var m = this.mon(n), l = m ? m[1] : 70; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function() { return 'Weapons'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },
  // Your level in a skill: the one being trained, your own if we know it, or keeping pace up to 75
  lv: function(o, skill, l) { return skill === o.sk ? l : o.lvl(skill.toLowerCase()) || Math.min(l, 75); },
  // One weapon against one monster, from the wiki's formulas. Returns the biggest hit and XP an hour
  hit: function(o, w, m, l, f2p) {
    var g = this, A = g.lv(o, 'Attack', l), T = g.lv(o, 'Strength', l), base = Math.min(A, T, g.lv(o, 'Defence', l));
    var k = g.kit[f2p ? 'f2p' : o.kit].filter(function(r) { return r[0] <= base; }).pop(), pot = o.pot && !f2p;
    // A super combat potion wears off by a level a minute, so this counts it 3 levels down on average
    var a = A + (pot ? Math.floor(A * .15) + 2 : 0) + (o.sk === 'Attack' ? 3 : 0) + 8, t = T + (pot ? Math.floor(T * .15) + 2 : 0) + (o.sk === 'Strength' ? 3 : 0) + 8;
    var max = Math.floor((t * (k[1] - (w[6] ? k[3] : 0) + w[4] + 64) + 320) / 640), roll = a * (k[2] - (w[6] ? k[4] : 0) + w[5] + 64), def = (m[3] + 9) * (m[4] + 64);
    var p = roll > def ? 1 - (def + 2) / (2 * (roll + 1)) : roll / (2 * (def + 1));
    // Two hits a swing: each does up to half, and the second only comes if the first lands
    var mean = w[7] === 2 ? p * max / 4 + p * p * max / 4 : p * max / 2;
    // Damage past a monster's last hitpoint is wasted: about a third of a big hit each kill
    var x = mean / (w[3] * .6) * 3600 * m[5] * (m[2] ? 4 * m[2] / (m[2] + max / 3) : 3.5);
    return { max: max, x: x };
  },
  trains: function(w, sk) { return !(w[7] === 1 && sk === 'Strength' || w[7] === 3 && sk !== 'Defence'); },
  best: function(o, m, l, f2p) {
    var g = this, A = g.lv(o, 'Attack', l), T = g.lv(o, 'Strength', l), top = null;
    g.weapons.forEach(function(w) {
      if (w[1] > A || w[2] > T || !g.trains(w, o.sk) || (f2p && w[0] > 1400) || (!o.ironman && !f2p && o.price(w[0]) > +o.cap)) return;
      var h = g.hit(o, w, m, l, f2p); if (!top || h.x > top.x) top = { x: h.x, max: h.max, w: w };
    });
    return top;
  },
  recipes: function(o) {
    var g = this;
    return g.monsters.filter(function(m) { return m[2]; }).map(function(m) {
      var l = Math.max(o.level, m[1]), b = g.best(o, m, l, m[6]);
      return { id: m[0], l: m[1], xa: m[2] * 4, made: 1, gather: 1, ph: b.x / (m[2] * 4), mats: [], note: 'About ' + Math.round(b.x / (m[2] * 4)) + ' kills an hour at level ' + l + ' with ' + (/^[aeiou]/i.test(g.items[b.w[0]][0]) ? 'an ' : 'a ') + g.items[b.w[0]][0].toLowerCase() + '. Your biggest hit would be ' + b.max + '. You also get ' + Math.round(m[2] * 4 / 3) + ' Hitpoints XP a kill.' };
    });
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, R = g.rates, out = [], im = o.ironman, L = o.level;
    function lv(l) { return Math.max(L, l); }
    function add(m, x) { m.x = x; m.xa = 1; m.vague = 1; m.mats = m.mats || []; m.out = []; m.own = im && m.mats.length; if (!m.mats.length && m.gfix == null) m.gx = 1e-9; out.push(m); }
    function mob(i, p, e, tip, f2p) {
      var m = g.monsters[i], l = lv(m[1]), b = g.best(o, m, l, f2p), pot = o.pot && !f2p;
      add({ n: { 0: 'Cows', 1: 'Barbarians', 2: 'Giant frogs', 3: 'Flesh crawlers', 4: 'Giant spiders', 5: 'Sand crabs', 6: 'Ammonite crabs', 7: 'Gemstone Crab' }[i], main: m[0], group: f2p ? 'Free to play' : 'Crabs', p: p, sub: g.items[b.w[0]][0].toLowerCase(), l: m[1], e: e, f2p: f2p,
        mats: pot ? [[12695, 2.5 / b.x]] : [], tip: tip }, b.x);   // ten doses of super combat an hour
    }
    var str = function(l) { return g.lv(o, 'Strength', lv(l)); };
    mob(0, 'Lumbridge', 2, 'Kill cows until you can handle barbarians.', 1);
    mob(1, 'Varrock', 2, 'Barbarian Village. Bring some food.', 1);
    mob(2, 'Lumbridge', 2, 'Lumbridge Swamp. They always drop big bones for Prayer.', 1);
    mob(3, 'Stronghold of Security', 1, 'They always attack you and only hit for 1.', 1);
    mob(4, 'Stronghold of Security', 2, 'They always attack you. They hit hard, so bring food and armour.', 1);
    mob(5, 'Zeah', 1, 'Walk away and come back every 10 minutes so they attack you again.');
    mob(6, 'Fossil Island', 1, 'Needs Bone Voyage. Walk away and come back every 10 minutes.');
    mob(7, 'Varlamore', 1, 'Follow it to its next spot every 10 minutes. It gives 12.5% less XP a hit, but you never stop hitting. Needs Children of the Sun.');
    add({ n: 'Scurrius', main: 900513, group: 'Monsters', p: 'Varrock', l: 50, e: 3, tip: 'Fight the group version alone with a bone mace, which he drops 1 in 33. Needs 43 Prayer. The rate below 70 is our estimate.' }, g.at(R.scur, str(50)));
    // Your own Attack has to be high enough for the weapon, unless Attack is what you're training
    function att(n) { return o.sk === 'Attack' || !o.lvl('attack') || o.lvl('attack') >= n; }
    if (o.moons && att(55)) add({ n: 'Sulphur naguas', main: 900511, group: 'Monsters', p: 'Varlamore', l: 55, e: 2, gfix: 182423 * g.at(R.nagua, str(55)) / 121800, tip: 'Use sulphur blades or a glacial temotli from 55, then dual macuahuitl from 75 Strength. The top rate needs a full Blood Moon set and Piety. Needs 48 Slayer and 43 Prayer.' }, g.at(R.nagua, str(55)));
    add({ n: 'Nightmare Zone', main: 900510, group: 'Nightmare Zone', p: 'Yanille', l: 60, e: 1, nmz: 1, tip: 'Use absorption potions on a normal rumble. You only need to click every 20 minutes. Needs five boss quests done. The entry fee isn\'t counted.' }, g.at(R.nmz, str(60)));
    if (o.mm2 && att(75)) add({ n: 'Maniacal monkeys with Hallowfell', main: 900512, group: 'Monsters', p: 'Ape Atoll', l: 75, e: 2, tip: 'Hits three monkeys at once. Needs 75 Attack for the Hallowfell, about 2M gp, and 43 Prayer. The top rate needs strong gear and special attacks.' }, g.at(R.monkey, str(75)));
    add({ n: 'Gargoyles', main: 900514, group: 'Monsters', p: 'Slayer Tower', l: 80, e: 2, gar: 1, gfix: 872983, tip: 'About 230 kills an hour with a granite hammer. Needs 75 Slayer and a rock hammer. Alch what they drop.' }, 96600);
    return out;
  },

  extra: [{
    id: 'weapons', title: 'Weapons compared', noun: 'weapons', intro: 'Every weapon on the Gemstone Crab at your levels, with the armour you picked above. A dash means the weapon can\'t train your skill on its own, like a whip for Strength.',
    head: [['Weapon'], ['Price', 'r'], ['Biggest hit', 'r'], ['XP an hour', 'r'], ['Strength needed', 'r']],
    rows: function(o) {
      var g = this, m = g.monsters[7];
      return g.weapons.map(function(w) {
        var l = Math.max(o.level, o.sk === 'Attack' ? w[1] : 1, o.sk === 'Strength' ? w[2] : 1), h = g.hit(o, w, m, l), no = !g.trains(w, o.sk);
        return { id: w[0], l: w[1], no: w[1] > g.lv(o, 'Attack', o.level) || w[2] > g.lv(o, 'Strength', o.level), c: [o.price(w[0]) >= 1e6 ? (o.price(w[0]) / 1e6).toFixed(1) + 'M' : Math.round(o.price(w[0])).toLocaleString('en-GB'), h.max, no ? '–' : Math.round(h.x).toLocaleString('en-GB'), w[2] > 1 ? w[2] : 'None'] };
      });
    }
  }, {
    id: 'rates', title: 'XP an hour as you level', noun: 'methods', intro: 'How each method speeds up as the skill you picked goes up.',
    head: [['Method'], ['40', 'r'], ['50', 'r'], ['60', 'r'], ['70', 'r'], ['80', 'r'], ['90', 'r'], ['99', 'r']],
    rows: function(o) {
      var g = this, at = [40, 50, 60, 70, 80, 90, 99], cols = at.map(function(l) { return g.methods(Object.assign({}, o, { level: l })); });
      return cols[6].slice().sort(function(a, b) { return a.l - b.l; }).filter(function(m) { return m.l >= 15; }).map(function(m) {
        return { id: m.main, n: m.n, l: m.l, no: m.l > o.level, c: cols.map(function(c, i) { var e = c.find(function(x) { return x.n === m.n; }); return at[i] < m.l ? '' : Math.round(e.x / 100) / 10 + 'k'; }) };
      });
    }
  }]
};
