// ============================================================
// skill_mining.js — ProgressScape
// Mining guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per ore: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Mining training, Motherlode Mine,
// Blast Mine, Nickel ore, and the amethyst, runite, infernal shale and Zalcano money making guides), checked December 2026.
// Item ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Mining',
  curved: 1,       // you gather more as you level, so rates are worked out level by level
  example: 21347,  // item the calculator opens on: amethyst
  intro: function(r) {
    var f = r.of('fast'), e = r.of('easy'), a = r.of('mlm'), g = r.of('gp');
    return 'Do the quests first: they get you to level ' + r.quest + '. The fastest route is mostly ' + f.main.join(' and ') + ' and takes about ' + f.hours + ', with constant clicking. Without any tick timing it takes ' + e.hours + '. Motherlode Mine is the usual low-effort choice and takes ' + a.hours + '. The best-paid route takes ' + g.hours + ' and ' + g.word + ' ' + g.cost + ' gp at today\'s prices.';
  },
  facts: [['Type', 'Gathering'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Key levels', '45 granite, 60 Mining Guild iron, 70 Volcanic Mine, 92 amethyst']],
  // Pictures of the thing itself, where the item it gives would be misleading. = means the wiki's picture is already small
  shots: { "Motherlode Mine": "=Pay-dirt" },
  tints: { 'Ores': '#8a5a44', 'Dropped for XP': '#c0563f', 'Activities': '#8a62b8', 'Gems and crystals': '#4f9db5', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"434":["Clay",53,0,13000],"436":["Copper ore",25,0,13000],"438":["Tin ore",25,0,13000],"440":["Iron ore",60,0,13000],"442":["Silver ore",55,0,13000],"444":["Gold ore",127,0,30000],"447":["Mithril ore",126,0,13000],"449":["Adamantite ore",614,0,4500],"451":["Runite ore",10135,0,4500],"453":["Coal",145,0,13000],"1436":["Rune essence",13,0,20000],"1617":["Uncut diamond",2306,0,10000],"1619":["Uncut ruby",1017,0,10000],"1621":["Uncut emerald",433,0,10000],"1623":["Uncut sapphire",211,0,10000],"1625":["Uncut opal",50,0,10000],"1627":["Uncut jade",68,0,10000],"1629":["Uncut red topaz",694,0,10000],"3211":["Limestone",292,0,13000],"6983":["Granite (5kg)",1293,0,100],"7936":["Pure essence",2,0,30000],"9792":["Mining cape",0,0,0],"11920":["Dragon pickaxe",576775,0,40],"12012":["Golden nugget",0,0,0],"12013":["Prospector helmet",0,0,0],"13107":["Varrock armour 4",0,0,0],"13243":["Infernal pickaxe",0,0,0],"13573":["Dynamite",112,0,13000],"21347":["Amethyst",2825,0,13000],"21392":["Expert mining gloves",0,0,0],"21622":["Volcanic ash",100,0,13000],"23680":["Crystal pickaxe",0,0,0],"23908":["Zalcano shard",110503,0,50],"25527":["Stardust",0,0,0,"Stardust 1"],"25541":["Celestial ring",0,0,0],"29088":["Calcified deposit",0,0,0],"30846":["Infernal shale",0,0,0],"30848":["Crushed infernal shale",1566,0,25000,"Crushed infernal shale 1"],"31716":["Lead ore",360,0,0],"31719":["Nickel ore",1532,0,0],"31722":["Rubium splinters",95,0,30000]},
  // [ore id, level, xp]
  ores: [
    [1436,1,5],
    [434,1,5],
    [436,1,17.5],
    [438,1,17.5],
    [3211,10,26.5],
    [440,15,35],
    [442,20,40],
    [21622,22,10],
    [31716,25,40.5],
    [453,30,50],
    [7936,30,5],
    [444,40,65],
    [447,55,80],
    [449,70,95],
    [31719,74,80.5],
    [451,85,125],
    [21347,92,240]
  ],
  // XP an hour by level. Lines marked "estimate" fill in where the wiki gives no figure.
  rates: {
    copper: [[1, 5000], [15, 12000]],   // estimate
    iron: [[15, 20000], [41, 45000], [59, 55000], [60, 70000], [99, 80000]],   // 15 is an estimate
    granite3: [[45, 87000], [55, 95000], [65, 103000], [75, 109000], [85, 114000], [95, 119000], [99, 126000]],
    granite: [[45, 43500], [99, 63000]],   // 99 is the wiki's. 45 is an estimate
    gems3: [[40, 89000], [60, 97000], [80, 105000], [99, 110000]], gems: [[40, 40000], [99, 75000]],
    calc3: [[41, 33000], [50, 40000], [60, 50000], [70, 64000], [80, 74000], [90, 84000], [99, 94000]],   // 41 is an estimate
    calc: [[41, 20000], [50, 23500], [60, 27000], [70, 34000], [80, 39000], [90, 44000], [99, 49000]],   // 41 is an estimate
    rubium: [[48, 39000], [99, 64000]],
    lead: [[60, 70000], [99, 95000]],   // the wiki says up to 90,000 to 100,000. 60 is an estimate
    stars: { rune: [[60, 23500], [70, 24600], [80, 25900], [90, 27000], [99, 28200]], dragon: [[60, 24900], [70, 26100], [80, 27500], [90, 28600], [99, 29800]], crystal: [[70, 26800], [80, 28300], [90, 29500], [99, 30800]] },
    volcanic: { rune: [[70, 64200], [99, 79300]], dragon: [[70, 68000], [99, 84000]], crystal: [[70, 72000], [99, 94000]] },   // crystal at 70 is an estimate
    mlm: [[30, 13000], [40, 26000], [50, 33000], [61, 45000], [70, 48000], [80, 52000], [90, 59000], [99, 64000]],
    mlmgp: [[30, 28441], [40, 32815], [50, 47674], [61, 61455], [70, 82449], [80, 106969], [90, 249110], [99, 368182]],
    blast: [[70, 55000], [75, 70500], [99, 94000]], blastgp: [[70, 310000], [99, 800000]],
    nickel: [[74, 22000], [90, 25000], [99, 28000]],   // 74 is an estimate
    amethyst: [[92, 19200], [99, 24000]],
    shale3: [[78, 67000], [99, 80000]]
  },
  // What a gem rock gives, out of 128
  gemOdds: [[1625, 60], [1627, 30], [1629, 15], [1623, 9], [1621, 5], [1619, 5], [1617, 4]],
  // [progression entry id, xp, Mining level needed, 1 = needs high levels in other skills]
  quests: [[84, 15300, 1], [19, 1300, 1], [29, 2425, 1], [164, 500, 1], [109, 2500, 1], [330, 1200, 1], [111, 3000, 1], [50, 3000, 17], [177, 5000, 40], [184, 7000, 45], [197, 2575, 50], [481, 5000, 53], [266, 8000, 55], [357, 40000, 64], [352, 60000, 68], [373, 40000, 70], [360, 50000, 72]],
  earlyQuests: 50,
  minStep: .3,   // hours: shorter stretches stay on the previous method
  routeNote: 'The profit route skips anything under 25,000 XP an hour once it can, and infernal shale rocks, because the wiki hasn\'t confirmed how much you get an hour.',
  // Ways to train. money: skip things that are rarely traded. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 6983, iron: 1, s: function(m) { return m.x; } },
    { id: 'easy', n: 'No tick timing', pic: 31716, iron: 1, s: function(m) { return m.tick ? null : m.x; } },
    { id: 'mlm', n: 'Motherlode Mine from 30', pic: 12012, iron: 1, s: function(m) { return m.mlm ? 1e9 : m.l < 30 && !m.tick ? m.x : null; } },
    { id: 'calc', n: 'Calcified rocks from 41', pic: 29088, iron: 1, s: function(m) { return m.calc ? 1e9 : m.l < 41 && !m.tick && !m.mlm ? m.x : null; } },
    { id: 'gp', n: 'Most profit', money: 1, pic: 31719, s: function(m) { return m.tick || m.unsure ? null : m.x >= 25000 ? Math.max(1, m.real + 3000) : m.x / 1e6; } }
  ],
  combos: [
    ['Prayer', 'Calcified rocks', 'About 3,000 blessed bone shards an hour at 99, worth up to 18,000 Prayer XP at the libation bowl.', [262]],
    ['Smithing', 'Infernal pickaxe', 'Smelts a third of your ore as you mine for some Smithing XP. Making one needs 85 Smithing.', []],
    ['Smithing', 'Mining Guild iron', 'Ironmen can bank the ore here for Blast Furnace steel.', []],
    ['Firemaking', 'Blast Mine', 'Lighting dynamite gives about 16,500 Firemaking XP an hour.', [220]],
    ['Crafting', 'Gem rocks', 'Keep the gems to cut. Opals, jades and topaz can crush.', [327]],
    ['Smithing', 'Zalcano', 'Also gives small amounts of Smithing and Runecraft XP.', [375]]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [12013, '2.5% more Mining XP with all four pieces', '180 golden nuggets from Motherlode Mine', 102, 'Prospector kit'],
    [25541, 'Hidden +4 Mining. While charged, also gives a 10% chance of a second ore', '2,000 stardust from shooting stars', 101, 'Celestial ring'],
    [13107, '10% chance of a second ore. Each tier covers better ores', 'Varrock diaries', 429, 'Varrock armour'],
    [21392, 'Rocks last longer before they run out. Needs 70', 'Mining Guild', 0],
    [11920, 'Mines faster than rune 1 time in 6. The special attack boosts Mining by 3. Needs 61', 'Grand Exchange', 0],
    [23680, 'Mines faster than rune 1 time in 4. Needs 71', 'Song of the Elves', 373],
    [9792, '+1 Mining and a 5% chance of a second ore, up to adamantite', '99 Mining', 0]
  ],
  ironman: [
    'Do The Dig Site early: it gives 15,300 XP on its own.',
    'Motherlode Mine from 30 pays for the prospector kit, coal bag and gem bag. It is much better from about 57.',
    'Mine iron in the Mining Guild from 60 and bank it for steel.',
    'Shooting stars are the easiest way to a celestial ring.',
    'Amethyst from 92 is a steady source of dart tips and arrowtips.'
  ],
  imNote: '',
  settings: [['pick', 'Pickaxe', 'dragon', { opts: [['rune', 'Rune'], ['dragon', 'Dragon, from 61'], ['crystal', 'Crystal, from 71']] }], ['kit', 'Prospector kit', false], ['lead', 'Lead rocks unlocked', true], ['zal', 'Zalcano unlocked', true]],
  sources: [['Mining training', 'Pay-to-play_Mining_training'], ['Free-to-play Mining training', 'Free-to-play_Mining_training'], ['Mining', 'Mining'], ['Ironman Mining', 'Ironman_Guide/Mining'], ['Motherlode Mine', 'Motherlode_Mine'], ['Blast Mine', 'Blast_Mine'], ['Gem rocks', 'Gem_rocks'], ['Nickel ore', 'Nickel_ore'], ['Infernal shale rocks', 'Infernal_shale_rocks'], ['Mining amethyst', 'Money_making_guide/Mining_amethyst'], ['Mining runite ore', 'Money_making_guide/Mining_runite_ore'], ['Killing Zalcano', 'Money_making_guide/Killing_Zalcano']],
  groupLabel: 'Kind', kindLabel: 'Level', f2p: 1, makeLabel: 'Mine this many',
  methodNote: 'Rates are for your level, or the level a method opens if you are below it. Ore you drop counts as 0 gp. Profit for Motherlode Mine, Blast Mine and Zalcano is the wiki\'s figure, not live.',
  places: ['Anywhere', 'Mining Guild', 'Desert quarry', 'Shilo Village', 'Cam Torum', 'Motherlode Mine', 'Blast Mine', 'Fossil Island', 'Prifddinas', 'Chasm of Fire', 'By boat'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  find: function(n) { var g = this; return g.ores.find(function(f) { return g.items[f[0]][0] === n; }); },
  group: function(n) { return /^(Amethyst|Uncut)/.test(n) ? 'Gems and crystals' : this.find(n) ? 'Ores' : 'Other'; },
  kind: function(n) { var f = this.find(n), l = f ? f[1] : 1; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function(n) { return /^(Amethyst|Uncut)/.test(n) ? 'Gem' : 'Ore'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },
  pickaxe: function(o, l) { return o.pick === 'crystal' && l >= 71 ? 'crystal' : o.pick !== 'rune' && l >= 61 ? 'dragon' : 'rune'; },
  perHour: function(id, l) {
    var R = this.rates;
    return id === 436 || id === 438 ? this.at(R.copper, l) / 17.5 : id === 440 ? this.at(R.iron, l) / 35 : id === 31716 && l >= 60 ? this.at(R.lead, l) / 40.5 : id === 31719 ? this.at(R.nickel, l) / 80.5 : id === 451 ? 65 : id === 21347 ? this.at(R.amethyst, l) / 240 : { 453: 230, 444: 210, 449: 160, 21622: 2000 }[id] || 0;   // the last four are from the wiki's money making guides
  },

  recipes: function(o) {
    var g = this, k = o.kit ? 1.025 : 1;
    return g.ores.map(function(f) {
      var lv = Math.max(o.level, f[1]), ph = g.perHour(f[0], lv);
      return { id: f[0], l: f[1], xa: f[2] * k, made: 1, gather: 1, ph: ph, mats: [], note: ph ? 'About ' + Math.round(ph).toLocaleString('en-GB') + ' an hour at level ' + lv + '.' + (f[0] === 440 || f[0] === 31716 ? ' That is for dropping it. Banking is slower.' : f[0] === 451 ? ' That is hopping worlds at a relaxed pace.' : f[0] === 453 ? ' That is the free-to-play rate. Members with a coal bag are quicker.' : '') : 'No hourly rate was found for this one.' };
    });
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, R = g.rates, out = [], im = o.ironman, k = o.kit ? 1.025 : 1, pk = g.pickaxe(o, o.level);
    function lv(l) { return Math.max(o.level, l); }
    // Measured in XP. t: rate table. out and mats are for each point of XP
    function byXp(m, t) { m.x = g.at(t, lv(m.l)) * k; m.xa = 1; m.vague = 1; m.mats = m.mats || []; m.out = im ? [] : (m.out || []).map(function(q) { return [q[0], q[1] / k]; }); m.own = im; if (!m.mats.length && !m.out.length && m.gfix == null) m.gx = 1e-9; out.push(m); }
    // Ore you keep
    function ore(m, id, xp, ph) { m.main = id; m.group = m.group || 'Ores'; m.xa = xp * k; m.x = ph * m.xa; m.mats = []; m.out = [[id, 1]]; m.own = im; m.count = 1; out.push(m); }
    var gems = g.gemOdds.map(function(q) { return [q[0], q[1] / 128 / 65]; });
    byXp({ n: 'Copper and tin', main: 436, group: 'Ores', p: 'Anywhere', l: 1, e: 2, f2p: 1, tip: 'Lumbridge Swamp or south-east Varrock.' }, R.copper);
    byXp({ n: 'Iron, dropped', main: 440, group: 'Dropped for XP', p: o.level >= 60 ? 'Mining Guild' : 'Anywhere', l: 15, e: 3, f2p: 1, tip: 'Stand between three rocks and drop as you go. Use the Mining Guild from 60.' }, R.iron);
    byXp({ n: 'Motherlode Mine', main: 12012, group: 'Activities', p: 'Motherlode Mine', l: 30, e: 1, mlm: 1, gfix: g.at(R.mlmgp, lv(30)), tip: 'Unlock the upper level at 57 for 100 nuggets.' }, R.mlm);
    byXp({ n: 'Gem rocks', main: 1629, group: 'Gems and crystals', p: 'Shilo Village', l: 40, e: 3, out: gems, tip: 'Needs the medium Karamja Diary for the underground rocks. Wear a charged glory.' }, R.gems);
    byXp({ n: 'Gem rocks, 3-tick', main: 1629, group: 'Gems and crystals', p: 'Shilo Village', l: 40, e: 3, tick: 1, out: gems, tip: 'Needs the medium Karamja Diary for the underground rocks. Wear a charged glory.' }, R.gems3);
    byXp({ n: 'Calcified rocks', main: 29088, group: 'Dropped for XP', p: 'Cam Torum', l: 41, e: 1, calc: 1, tip: 'Needs Perilous Moons started. Gives blessed bone shards for Prayer.' }, R.calc);
    byXp({ n: 'Calcified rocks, 3-tick', main: 29088, group: 'Dropped for XP', p: 'Cam Torum', l: 41, e: 3, tick: 1, tip: 'Follow the veins with water. Gives about 5,500 blessed bone shards an hour at 99.' }, R.calc3);
    byXp({ n: 'Granite', main: 6983, group: 'Dropped for XP', p: 'Desert quarry', l: 45, e: 3, tip: 'Bring waterskins or a circlet of water.' }, R.granite);
    byXp({ n: 'Granite, 3-tick', main: 6983, group: 'Dropped for XP', p: 'Desert quarry', l: 45, e: 3, tick: 1, tip: 'Four rocks in a loop with a 3-tick action before each. Cape Conch has no desert heat.' }, R.granite3);
    byXp({ n: 'Rubium', main: 31722, group: 'Ores', p: 'By boat', l: 48, e: 2, out: [[31722, 2 / 72]], tip: 'Needs 60 Sailing and dragonfire protection. Splinters stack, so there is no banking.' }, R.rubium);
    if (o.lead) byXp({ n: 'Lead, dropped', main: 31716, group: 'Dropped for XP', p: 'By boat', l: 60, e: 3, tip: 'Needs 47 Sailing, expert mining gloves, Varrock armour and a charged celestial ring for the full rate.' }, R.lead);
    byXp({ n: 'Shooting stars', main: 25527, group: 'Activities', p: 'Anywhere', l: 60, e: 1, f2p: 1, tip: 'A click every few minutes. You can start at 10, but only small stars.' }, R.stars[pk]);
    byXp({ n: 'Volcanic Mine', main: 21622, group: 'Activities', p: 'Fossil Island', l: 70, e: 2, tip: 'World 323, in a team. Needs Bone Voyage and 3,000 numulites for permanent entry.' }, R.volcanic[pk]);
    if (o.zal) byXp({ n: 'Zalcano, small team', main: 23908, group: 'Activities', p: 'Prifddinas', l: 70, e: 3, tip: 'Three to five players. Needs Song of the Elves. Loot isn\'t counted.' }, [[70, 85000]]);
    if (!im && o.zal) byXp({ n: 'Zalcano, big group', main: 23908, group: 'Activities', p: 'Prifddinas', l: 70, e: 3, gfix: 2053247, tip: 'Most of the profit is crystal shards, which only pay if you make divine potions with them.' }, [[70, 12000]]);
    byXp({ n: 'Blast Mine', main: 13573, group: 'Activities', p: 'Blast Mine', l: 70, e: 3, gfix: g.at(R.blastgp, lv(70)), tip: 'About 330 dynamite an hour. Opens at 43, but the wiki only gives rates from 70.' }, R.blast);
    ore({ n: 'Nickel ore', p: 'By boat', l: 74, e: 2, tip: 'Needs 67 Sailing for the Deepfin Mine, with the bank chest built.' }, 31719, 80.5, g.perHour(31719, lv(74)));
    byXp({ n: 'Infernal shale deposit', main: 30848, group: 'Ores', p: 'Chasm of Fire', l: 78, e: 1, out: [[30848, 221 / 9860]], tip: 'Needs A Kingdom Divided and 73 Agility. Crush the shale with a hammer and chisel.' }, [[78, 9860]]);
    byXp({ n: 'Infernal shale rocks', main: 30846, group: 'Ores', p: 'Chasm of Fire', l: 78, e: 2, unsure: 1, out: [[30848, 806 / 35960]], tip: 'Needs A Kingdom Divided and 73 Agility. The wiki\'s count of 806 crushed shale an hour isn\'t confirmed.' }, [[78, 35960]]);
    byXp({ n: 'Infernal shale, 3-tick', main: 30846, group: 'Ores', p: 'Chasm of Fire', l: 78, e: 3, tick: 1, out: [[30848, 2720 / 68368]], tip: 'Uses Jim\'s wet cloth. Needs near-perfect clicking, so most players will get less.' }, R.shale3);
    ore({ n: 'Runite ore', p: 'Anywhere', l: 85, e: 2, tip: 'Hop between worlds, about 65 an hour. Up to 110 if nobody else is mining.' }, 451, 125, 65);
    ore({ n: 'Amethyst', p: 'Mining Guild', l: 92, e: 1, group: 'Gems and crystals', tip: 'About one click a minute.' }, 21347, 240, g.perHour(21347, lv(92)));
    return out;
  },

  // XP an hour by level for the main methods
  extra: {
    id: 'rates', title: 'XP an hour as you level', noun: 'methods', intro: 'How each method speeds up, with the pickaxe and kit you picked under Route to 99.',
    head: [['Method'], ['40', 'r'], ['50', 'r'], ['60', 'r'], ['70', 'r'], ['80', 'r'], ['90', 'r'], ['99', 'r']],
    rows: function(o) {
      var g = this, at = [40, 50, 60, 70, 80, 90, 99], cols = at.map(function(l) { return g.methods(Object.assign({}, o, { level: l })); });
      return cols[6].slice().sort(function(a, b) { return a.l - b.l; }).filter(function(m) { return m.l >= 15; }).map(function(m) {
        return { id: m.main, n: m.n, l: m.l, no: m.l > o.level, c: cols.map(function(c, i) { var e = c.find(function(x) { return x.n === m.n; }); return at[i] < m.l ? '' : Math.round(e.x / 100) / 10 + 'k'; }) };
      });
    }
  }
};
