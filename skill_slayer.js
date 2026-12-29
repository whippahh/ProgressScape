// ============================================================
// skill_slayer.js — ProgressScape
// Slayer guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// Task lists, weights, kills, points and XP an hour for each task: OSRS Wiki (Slayer training, Slayer Master, Slayer Rewards and each master's page),
// checked December 2026. XP a kill: the monster's hitpoints. Low-level rates: Wise Old Man (MIT). The master rates are worked out here by averaging every task.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Slayer',
  curved: 1,       // each master gives more tasks as you level, so rates are worked out level by level
  noProfit: 1, noGp: 1, proper: 1,
  example: 900814,   // monster the calculator opens on: dust devils
  intro: function(r) {
    var f = r.of('fast'), n = r.of('nieve'), a = r.of('all'), S = r.o, g = SKILL_GUIDE;
    var p = g.can(S, g.masters[3]) ? 'Duradel' : 'Nieve', t = g.sim(S, p, Math.max(S.level, 85), true);
    return 'Quests get you to level ' + r.quest + '. The fastest route is mostly ' + f.main.join(' and ') + ' and takes about ' + f.hours + '. Taking every task you are given takes ' + a.hours + ', so blocking and skipping saves a lot of time. From level 85 the tasks to block for XP with ' + p + ' are ' + t.blocked.map(function(b) { return g.items[b][0].toLowerCase(); }).join(', ') + '.';
  },
  facts: [['Type', 'Combat'], ['Members only', 'Yes'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best task', 'Smoke devils from 93, 150,000 XP an hour'], ['Key levels', '65 dust devils, 80 nechryael, 85 abyssal demons, 92 araxytes, 93 smoke devils'], ['Also trains', 'About 4 combat XP for every Slayer XP with melee or ranged']],
  tints: { 'Slayer masters': '#8a62b8', 'Strong tasks': '#4f9d6b', 'Fair tasks': '#c98a45', 'Weak tasks': '#c0563f', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"10":["Cannon barrels",165888,0,70],"8921":["Black mask",1034983,0,70],"11864":["Slayer helmet",0,0,0],"11866":["Slayer ring (8)",0,0,0,"Slayer ring"],"11875":["Broad bolts",43,0,7000,"Broad bolts 1"],"12791":["Rune pouch",0,0,0],"13226":["Herb sack",0,0,0],"21177":["Expeditious bracelet",2176,0,15000],"21183":["Bracelet of slaughter",1771,0,15000],"900801":["Aberrant spectres",0,0,0,"Aberrant spectre"],"900802":["Abyssal demons",0,0,0,"Abyssal demon (Catacombs of Kourend)"],"900803":["Ankou",0,0,0],"900804":["Araxytes",0,0,0,"Araxyte (lv 146)"],"900805":["Black demons",0,0,0,"Black demon"],"900806":["Black dragons",0,0,0,"Baby black dragon"],"900807":["Bloodveld",0,0,0,"Bloodveld (God Wars Dungeon)"],"900808":["Blue dragons",0,0,0,"Blue dragon (2)"],"900809":["Cave horrors",0,0,0,"Cave horror (5)"],"900810":["Cave kraken",0,0,0],"900811":["Dagannoth",0,0,0],"900812":["Dark beasts",0,0,0,"Dark beast"],"900813":["Drakes",0,0,0,"Drake"],"900814":["Dust devils",0,0,0,"Dust devil"],"900815":["Elves",0,0,0,"Elf Warrior (1)"],"900816":["Fire giants",0,0,0,"Fire giant (6)"],"900817":["Fossil Island wyverns",0,0,0,"Spitting Wyvern"],"900818":["Frost dragons",0,0,0,"Frost dragon"],"900819":["Gargoyles",0,0,0,"Gargoyle"],"900820":["Greater demons",0,0,0,"Greater demon (4)"],"900821":["Gryphons",0,0,0,"Shellbane gryphon"],"900822":["Hellhounds",0,0,0,"Hellhound"],"900823":["Hydras",0,0,0,"Hydra"],"900824":["Kalphite",0,0,0,"Kalphite Soldier"],"900825":["Kurask",0,0,0,"Kurask (2)"],"900826":["Metal dragons",0,0,0,"Steel dragon"],"900827":["Mutated zygomites",0,0,0,"Zygomite (level 74)"],"900828":["Nechryael",0,0,0,"Greater Nechryael"],"900829":["Skeletal wyverns",0,0,0,"Skeletal Wyvern"],"900830":["Smoke devils",0,0,0,"Smoke devil"],"900831":["Spiritual creatures",0,0,0,"Spiritual mage (Armadyl)"],"900832":["Suqahs",0,0,0,"Suqah (1)"],"900833":["Trolls",0,0,0,"Mountain troll"],"900834":["TzHaar",0,0,0,"TzHaar-Ket (level 149)"],"900835":["Waterfiends",0,0,0,"Waterfiend"],"900836":["Wyrms",0,0,0,"Wyrm (attacking)"],"900837":["Scabarites",0,0,0,"Locust rider (melee)"],"900838":["Turoth",0,0,0,"Turoth (lv 83)"],"900839":["Brine rats",0,0,0,"Brine rat"],"900840":["Custodian stalkers",0,0,0,"Enchanted gem"],"900841":["Crabs",0,0,0,"Rock crab (exposed)"],"900842":["Fever spiders",0,0,0,"Fever spider"],"900843":["Jellies",0,0,0,"Warped Jelly"],"900844":["Jungle horrors",0,0,0,"Jungle horror (pink eyes)"],"900845":["Lesser demons",0,0,0,"Lesser demon"],"900846":["Lesser nagua",0,0,0,"Sulphur Nagua"],"900847":["Shadow warriors",0,0,0,"Shadow warrior"],"900901":["Turael",0,0,0,"Turael chathead"],"900902":["Vannaka",0,0,0,"Vannaka chathead"],"900903":["Chaeldar",0,0,0,"Chaeldar chathead"],"900904":["Konar",0,0,0,"Konar quo Maten chathead"],"900905":["Nieve",0,0,0,"Nieve chathead"],"900906":["Duradel",0,0,0,"Duradel chathead"],"900907":["Krystilia",0,0,0,"Krystilia chathead"]},
  // [task id, Slayer level, combat level, xp a kill, best XP an hour, XP an hour without barrage or a cannon, flags]
  // flags: g = worth doing for gp, e = our estimate, p = the second rate is our estimate, u = needs a points unlock, s = needs 87 Sailing
  tasks: [
    [900801,60,65,90,35000,35000,""],
    [900802,85,85,150,80000,40000,"g"],
    [900803,1,40,65,55000,30000,"p"],
    [900804,92,1,100,100000,50000,"gp"],
    [900805,1,80,157,45000,45000,""],
    [900806,1,80,80,30000,30000,""],
    [900807,50,50,120,80000,45000,"p"],
    [900808,1,65,105,25000,25000,""],
    [900809,58,85,55,25000,25000,""],
    [900810,87,80,125,15000,15000,""],
    [900811,1,75,120,85000,40000,"p"],
    [900812,90,90,220,42000,42000,""],
    [900813,84,1,225,35000,35000,""],
    [900814,65,70,130,105000,35000,""],
    [900815,1,70,105,25000,25000,""],
    [900816,1,65,130,40000,40000,""],
    [900817,66,60,200,15000,15000,""],
    [900818,1,85,230,30000,30000,"gs"],
    [900819,75,80,105,30000,30000,"g"],
    [900820,1,75,120,38000,38000,""],
    [900821,51,1,100,50000,30000,"up"],
    [900822,1,75,116,40000,40000,""],
    [900823,95,1,300,40000,40000,"ge"],
    [900824,1,15,90,75000,35000,"p"],
    [900825,70,65,97,20000,20000,"g"],
    [900826,1,85,210,30000,30000,"g"],
    [900827,57,60,65,10000,10000,""],
    [900828,80,85,205,100000,40000,""],
    [900829,72,70,200,15000,15000,"g"],
    [900830,93,85,185,150000,55000,""],
    [900831,63,60,100,25000,25000,""],
    [900832,1,85,105,55000,35000,"p"],
    [900833,1,60,90,50000,30000,"p"],
    [900834,1,1,140,100000,30000,"up"],
    [900835,1,75,128,15000,15000,""],
    [900836,62,1,120,35000,35000,""],
    [900837,1,85,90,20000,20000,"e"],
    [900838,55,60,77,20000,20000,"e"],
    [900839,47,45,50,20000,20000,"e"],
    [900840,54,1,120,35000,35000,"e"],
    [900841,1,1,60,15000,15000,"e"],
    [900842,42,40,40,15000,15000,"e"],
    [900843,52,57,140,50000,30000,"ep"],
    [900844,1,65,45,30000,30000,"e"],
    [900845,1,60,87,35000,35000,"e"],
    [900846,48,1,100,25000,25000,"e"],
    [900847,1,60,67,20000,20000,"e"]
  ],
  // [master, combat level, Slayer level, points a task, [task, weight, average kills, average kills if extended]]
  masters: [
    ["Chaeldar",70,1,10,[[900801,8,100,225],[900802,12,100,225],[900805,10,100,225],[900807,8,100,225],[900808,8,100,0],[900839,7,100,0],[900809,10,100,225],[900810,12,40,175],[900841,8,100,0],[900840,11,100,225],[900811,11,100,0],[900814,9,100,225],[900815,8,100,0],[900842,7,100,0],[900816,12,100,0],[900817,7,15,65],[900819,11,100,225],[900820,9,100,225],[900821,10,80,160],[900822,9,100,0],[900843,10,100,0],[900844,10,100,0],[900824,11,100,0],[900825,12,100,0],[900845,9,100,0],[900846,4,75,0],[900827,7,12,0],[900828,12,100,225],[900847,8,100,0],[900829,7,15,60],[900831,12,100,215],[900833,11,100,0],[900838,10,100,0],[900834,8,120,0],[900836,6,80,225]]],
    ["Konar",75,1,18,[[900801,6,145,225],[900802,9,145,225],[900803,5,50,120],[900805,9,145,225],[900806,6,12,50],[900807,9,145,225],[900808,4,145,0],[900839,2,145,0],[900810,9,90,175],[900811,8,145,0],[900812,5,12,122],[900813,10,107,0],[900814,6,145,225],[900816,9,147,0],[900817,5,22,65],[900819,6,145,225],[900820,7,145,225],[900822,8,145,0],[900823,10,157,0],[900843,6,145,0],[900824,9,145,0],[900825,3,145,0],[900846,2,87,0],[900826,15,35,175],[900827,2,17,0],[900828,7,110,225],[900829,5,8,60],[900830,7,145,0],[900833,6,145,0],[900838,3,145,0],[900835,2,145,0],[900836,10,157,225]]],
    ["Nieve",85,1,12,[[900801,6,152,225],[900802,9,152,225],[900803,5,70,120],[900804,8,50,225],[900805,9,152,225],[900806,6,15,50],[900807,9,152,225],[900808,4,152,0],[900839,3,152,0],[900809,5,150,225],[900810,6,110,175],[900840,8,140,225],[900811,8,152,0],[900812,5,15,122],[900813,7,62,0],[900814,6,152,225],[900815,4,75,0],[900816,9,152,0],[900817,5,15,65],[900818,5,80,210],[900819,6,152,225],[900820,7,152,225],[900821,7,140,220],[900822,8,152,0],[900824,9,152,0],[900825,3,152,0],[900826,12,35,175],[900827,2,17,0],[900828,7,140,225],[900837,4,45,150],[900829,5,10,60],[900830,7,152,0],[900831,6,152,215],[900832,8,152,218],[900833,6,152,0],[900838,3,152,0],[900834,10,145,0],[900836,7,112,225]]],
    ["Duradel",100,50,15,[[900801,7,165,225],[900802,12,165,225],[900803,5,65,120],[900804,10,70,225],[900805,8,165,225],[900806,9,15,50],[900807,8,165,225],[900808,4,140,0],[900809,4,165,225],[900810,9,110,175],[900811,9,165,0],[900812,11,15,122],[900813,8,80,0],[900814,5,165,225],[900815,4,140,0],[900816,7,165,0],[900817,7,35,65],[900818,5,95,210],[900819,8,165,225],[900820,9,165,225],[900821,7,155,235],[900822,10,165,0],[900824,9,165,0],[900825,4,165,0],[900826,14,40,175],[900827,2,25,0],[900828,9,165,225],[900829,7,30,60],[900830,9,165,0],[900831,7,165,215],[900832,8,75,218],[900833,6,165,0],[900834,10,165,0],[900835,2,165,0],[900836,8,130,225]]]
  ],
  pics: {"Turael":900901,"Vannaka":900902,"Chaeldar":900903,"Konar":900904,"Nieve":900905,"Duradel":900906,"Krystilia":900907},
  // Wiki gp an hour: [monster, Slayer level, gp, task id, task it counts for]
  money: [["Araxxor",92,4658000,900804,"Araxytes"],["Demonic gorillas",69,4349000,900805,"Black demons"],["Alchemical Hydra",95,3753000,900823,"Hydras"],["Cerberus",91,3036000,900822,"Hellhounds"],["Abyssal Sire",85,2191000,900802,"Abyssal demons"],["Frost dragons, 87 Sailing",1,2104000,900818,"Frost dragons"],["Brutal black dragons",77,1640000,900806,"Black dragons"],["Thermonuclear smoke devil",93,1596000,900830,"Smoke devils"],["Skeletal wyverns",72,1323000,900829,"Skeletal wyverns"],["Grotesque Guardians",75,1234000,900819,"Gargoyles"],["Kurasks",70,1122000,900825,"Kurask"],["Hydras",95,1099000,900823,"Hydras"],["Gargoyles",75,873000,900819,"Gargoyles"]],
  // [progression entry id, xp, Slayer level needed, 1 = needs high levels in other skills]
  quests: [[13,1000,1],[77,1000,1],[95,1000,1],[96,5000,1],[252,2000,1,1],[418,40348,1,1],[118,1000,18],[199,5000,40,1],[201,5000,40],[262,40000,48],[266,8000,48,1],[344,8000,51,1],[343,10000,54,1],[265,20000,56,1],[493,10000,58],[339,50000,60,1],[345,80000,69,1]],
  earlyQuests: 50,
  minStep: .3,   // hours: shorter stretches stay on the previous method
  routeNote: 'Each master\'s rate is the average of every task they can give you at your level, with 2 minutes to get to each one. If your name isn\'t loaded, this takes you as combat level 100 or more. It doesn\'t count the points you need for unlocks like the Slayer helmet.',
  // Ways to train. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest master at each level', pic: 900830, iron: 1, s: function(m) { return m.x; } },
    { id: 'nieve', n: 'Nieve all the way', pic: 900905, iron: 1, s: function(m) { return m.main === 900905 ? 1e9 : m.x; } },
    { id: 'konar', n: 'Konar all the way', pic: 900904, iron: 1, s: function(m) { return m.main === 900904 ? 1e9 : m.x; } },
    { id: 'all', n: 'Every task, no skips or blocks', pic: 900901, iron: 1, s: function(m) { return m.all ? m.x : m.flat ? m.x / 1e6 : null; } }
  ],
  combos: [
    ['Magic', 'Bursting and barraging', 'Dust devils, nechryael, smoke devils, ankou and abyssal demons all stack up. Needs Desert Treasure I and 70 Magic.', [213]],
    ['Ranged', 'Cannon', 'Good for dagannoth, kalphite, bloodveld and trolls. Needs Dwarf Cannon.', [15]],
    ['Attack', 'Melee tasks', 'Everything else is quickest with melee. Most players finish their combat skills this way.', []],
    ['Prayer', 'Protection prayers', 'You need 43 Prayer for most good tasks. 70 opens Piety.', []],
    ['Fletching', 'Broad ammo', 'Broader Fletching costs 300 points and lets you make broad bolts.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [11864, 'About 17% more accuracy and damage on task. Costs 400 points to unlock, and needs 55 Crafting', 'Malevolent Masquerade', 188],
    [8921, 'Gives the same melee boost before you can make the helmet', 'Cave horrors at 58, or the Grand Exchange', 0],
    [11866, 'Teleports to several Slayer dungeons. 75 points each, or 150 points to make your own', 'Slayer rewards', 0, 'Slayer ring'],
    [21183, 'Gives you more kills on a good task', 'Grand Exchange', 0],
    [21177, 'Finishes a bad task sooner', 'Grand Exchange', 0],
    [13226, 'Holds the herbs you pick up. 750 points', 'Slayer rewards', 0],
    [12791, 'Holds three kinds of rune in one slot. 750 points', 'Slayer rewards', 0]
  ],
  ironman: [
    'Block and skip poor tasks first. Then unlock Bigger and Badder, the Slayer helmet and Slayer rings.',
    'Get a black mask from cave horrors at 58 for the helmet.',
    'Use Duradel for most tasks and Konar for every 10th, for the extra points.',
    'Kurask, gargoyles, abyssal demons and dark beasts all drop gear or supplies you can\'t buy.'
  ],
  imNote: '',
  settings: [
    ['kill', 'How fast you kill', 'good', { opts: [['best', 'As fast as the wiki'], ['good', '20% slower than the wiki'], ['mid', '40% slower than the wiki']] }],
    ['blocks', 'Block slots', 6, { num: [0, 7] }],
    ['aoe', 'Barrage and cannon where they help', true], ['ext', 'Extend good tasks', true], ['gpt', 'Keep tasks that make gp', false],
    ['hot', 'TzHaar unlocked', false], ['wings', 'Gryphons unlocked', false],
    ['mast', 'Slayer master', 'Duradel', { at: 'tasks', opts: [['Duradel', 'Duradel'], ['Nieve', 'Nieve or Steve'], ['Konar', 'Konar'], ['Chaeldar', 'Chaeldar']] }]
  ],
  sources: [['Slayer training', 'Slayer_training'], ['Slayer', 'Slayer'], ['Ironman Slayer', 'Ironman_Guide/Slayer'], ['Slayer masters', 'Slayer_Master'], ['Slayer rewards', 'Slayer_Rewards'], ['Duradel', 'Duradel'], ['Nieve', 'Nieve'], ['Konar', 'Konar_quo_Maten'], ['Chaeldar', 'Chaeldar'], ['Money making', 'Money_making_guide/Combat']],
  groupLabel: 'Kind', kindLabel: 'Level', makeLabel: 'Kill this many',
  methodNote: 'A master\'s XP an hour is worked out from the tasks they give, how often, and the wiki\'s XP an hour for each. "Every task" means no blocks and no skips. Turael and Vannaka use Wise Old Man\'s rates for low levels.',
  places: ['Burthorpe', 'Edgeville Dungeon', 'Zanaris', 'Mount Karuulm', 'Tree Gnome Stronghold', 'Shilo Village'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  task: function(id) { return this.tasks.find(function(t) { return t[0] === +id; }); },
  byName: function(n) { var g = this; return g.tasks.find(function(t) { return g.items[t[0]][0] === n; }); },
  group: function(n) { var t = this.byName(n); return t ? t[4] >= 75000 ? 'Strong tasks' : t[4] >= 40000 ? 'Fair tasks' : 'Weak tasks' : this.pics[n] ? 'Slayer masters' : 'Other'; },
  kind: function(n) { var t = this.byName(n), l = t ? t[1] : 1; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function() { return 'Weapons'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },
  // Can you use this master? Without a name loaded, combat level 100 is assumed
  can: function(o, M) { return (o.combat || 100) >= M[1]; },
  speed: function(o) { return { best: 1, good: .8, mid: .6 }[o.kill]; },
  // Konar picks the place, which often rules out barraging or a cannon, so her tasks count halfway between the two rates (our estimate)
  rate: function(o, t, name) { return (!o.aoe ? t[5] : name === 'Konar' ? (t[4] + t[5]) / 2 : t[4]) * this.speed(o); },
  // Points a task on average, with the bonus for every 10th (5 times), 50th (15), 100th (25), 250th (35) and 1,000th (50)
  points: function(base) { return base * 1.775; },
  // Works out which tasks to block, skip and do with a master, and the XP an hour that gives.
  // 2 minutes to reach each task and 1.5 minutes for each skip are our estimates. A skip costs 30 points.
  sim: function(o, name, level, smart) {
    var g = this, M = g.masters.find(function(m) { return m[0] === name; }), cb = o.combat || 126;
    var list = M[4].map(function(r) { var t = g.task(r[0]); return { id: r[0], t: t, w: r[1], n: r[2], more: r[3], r: g.rate(o, t, name), keep: o.gpt && /g/.test(t[6]) }; }).filter(function(k) {
      return k.t[1] <= level && k.t[2] <= cb && (!/u/.test(k.t[6]) || (g.items[k.id][0] === 'TzHaar' ? o.hot : o.wings)) && (!/s/.test(k.t[6]) || o.lvl('sailing') >= 87);
    });
    // The answer only changes when a new task opens, so it is kept for each set of tasks
    var key = [name, smart, o.kill, o.blocks, o.aoe, o.ext, o.gpt].concat(list.map(function(k) { return k.id; })).join(); g.memo = g.memo || {};
    if (g.memo[key]) return g.memo[key];
    function run(all) {   // XP an hour for tasks marked to do, with the skips they need
      var w = 0, sw = 0, xp = 0, h = 0;
      all.forEach(function(k) { if (k.block) return; if (k.skip) { sw += k.w; return; } var x = (k.ext ? k.more : k.n) * k.t[3]; w += k.w; xp += k.w * x; h += k.w * (x / k.r + 2 / 60); });
      return w ? { x: xp / (h + sw * 1.5 / 60), skips: sw / w } : { x: 0, skips: 99 };
    }
    var now = run(list), afford = g.points(M[3]) / 30;
    if (smart) {
      if (o.ext) list.forEach(function(k) { k.ext = k.more && k.r > now.x; });
      // Plan the blocks and skips, then only keep an extension if it helps that plan, and plan again
      for (var turn = 0; turn < 2; turn++) {
        list.forEach(function(k) { k.block = k.skip = 0; }); now = run(list); choose();
        if (o.ext) list.forEach(function(k) { if (!k.more) return; k.ext = !k.ext; var z = run(list); if (z.x > now.x) now = z; else k.ext = !k.ext; });
      }
    }
    function choose() {
      // Skips the worst tasks first, while it helps and the points last
      var skips = function(max) {
        var z0 = run(list);
        list.slice().sort(function(a, c) { return a.r - c.r; }).forEach(function(k) { if (k.block || k.keep) return; k.skip = 1; var z = run(list); if (z.x > z0.x && z.skips <= max) z0 = z; else k.skip = 0; });
        return z0;
      }, clear = function() { list.forEach(function(k) { k.block = k.skip = 0; }); }, plan;
      // Plan 1: block whichever task costs the most time, then skip
      for (var b = 0; b < o.blocks; b++) {
        var top = null; list.forEach(function(k) { if (k.block || k.keep) return; k.block = 1; var z = run(list); k.block = 0; if (z.x > now.x && (!top || z.x > top[1].x)) top = [k, z]; });
        if (!top) break; top[0].block = 1; now = top[1];
      }
      now = skips(afford); plan = list.map(function(k) { return [k.block, k.skip]; });
      // Plan 2: find every task worth skipping, block the ones that come up most, then skip the rest
      clear(); skips(1e9);
      var bad = list.filter(function(k) { return k.skip; }).sort(function(a, c) { return c.w - a.w || a.r - c.r; }).slice(0, o.blocks); clear(); bad.forEach(function(k) { k.block = 1; });
      var two = skips(afford);
      function save() { return list.map(function(k) { return [k.block, k.skip]; }); }
      function load(P) { list.forEach(function(k, n) { k.block = P[n][0]; k.skip = P[n][1]; }); }
      if (two.x > now.x) { now = two; plan = save(); }
      // Then try swapping each blocked task for another, until nothing helps
      for (var pass = 0, better = true; better && pass < 6; pass++) {
        better = false;
        list.forEach(function(a) {
          list.forEach(function(c) {
            load(plan); if (!a.block || c.block || c.keep) return;
            list.forEach(function(k) { k.skip = 0; }); a.block = 0; c.block = 1;
            var z = skips(afford); if (z.x > now.x * 1.0005) { now = z; plan = save(); better = true; }
          });
        });
      }
      load(plan);
    }
    var sum = list.reduce(function(t, k) { return t + (k.block ? 0 : k.w); }, 0);
    return g.memo[key] = { x: now.x, skips: now.skips, list: list, sum: sum, blocked: list.filter(function(k) { return k.block; }).map(function(k) { return k.id; }) };
  },
  recipes: function(o) {
    var g = this;
    return g.tasks.map(function(t) {
      var r = g.rate(o, t);
      return { id: t[0], l: t[1], xa: t[3], made: 1, gather: 1, ph: r / t[3], mats: [], note: 'About ' + Math.round(r / t[3]) + ' kills an hour' + (/e/.test(t[6]) || !o.aoe && /p/.test(t[6]) ? ', which is our estimate' : '') + '. ' + (t[2] > 1 ? 'Needs combat level ' + t[2] + ' to be given it.' : '') };
    });
  },
  // Training methods: see skill_smithing.js for what each field means. all: takes every task. flat: a fixed low-level rate
  methods: function(o) {
    var g = this, out = [], cb = o.combat || 100;
    function add(m) { m.xa = 1; m.vague = 1; m.own = 1; m.mats = []; m.out = []; m.group = 'Slayer masters'; out.push(m); }
    add({ n: 'Turael', main: 900901, p: 'Burthorpe', l: 1, e: 2, x: 5000, flat: 1, tip: 'Gives no points. Move on as soon as your combat level lets you.' });
    if (cb >= 40) add({ n: 'Vannaka', main: 900902, p: 'Edgeville Dungeon', l: 1, e: 2, x: 12000, flat: 1, tip: 'Needs 40 combat.' });
    var P = { Chaeldar: ['Zanaris', 'Needs 70 combat and Lost City.'], Konar: ['Mount Karuulm', 'Needs 75 combat. You have to kill each task where she says, but she gives the most points. That often rules out barraging or a cannon, so this counts her tasks at a lower rate.'], Nieve: ['Tree Gnome Stronghold', 'Needs 85 combat. Steve takes over after Monkey Madness II.'], Duradel: ['Shilo Village', 'Needs 100 combat and Shilo Village.'] };
    g.masters.forEach(function(M) {
      if (!g.can(o, M)) return;
      [true, false].forEach(function(smart) {
        add({ n: M[0] + (smart ? '' : ', every task'), main: g.pics[M[0]], p: P[M[0]][0], l: M[2], e: smart ? 3 : 2, all: !smart, x: g.sim(o, M[0], Math.max(o.level, M[2]), smart).x, tip: P[M[0]][1] + (smart ? ' See Which tasks to do for what to block and skip.' : '') });
      });
    });
    return out;
  },

  extra: [{
    id: 'tasks', title: 'Which tasks to do', noun: 'tasks', top: 1, intro: 'What to do with each task at your level to get the most XP an hour. It blocks the bad tasks that come up most, then skips the rest of them as far as your points go. Skipping costs 30 points. A star means the XP an hour is our estimate.',
    head: [['Task'], ['What to do'], ['Chance', 'r'], ['Kills', 'r'], ['XP an hour', 'r']],
    rows: function(o) {
      var g = this, M = g.masters.find(function(m) { return m[0] === o.mast; }), z = g.sim(o, o.mast, Math.max(o.level, M[2]), true);
      function rank(k) { return k.block ? 2 : k.skip ? 1 : 0; }
      return z.list.slice().sort(function(a, b) { return rank(a) - rank(b) || b.r - a.r; }).map(function(k) {
        return { id: k.id, l: k.t[1], c: [k.block ? 'Block' : k.skip ? 'Skip' : k.ext ? 'Do, extended' : 'Do', k.block ? '–' : (k.w / z.sum * 100).toFixed(1) + '%', k.ext ? k.more : k.n, Math.round(k.r / 1000) + 'k' + (/e/.test(k.t[6]) || !o.aoe && /p/.test(k.t[6]) ? '*' : '')] };
      });
    }
  }, {
    id: 'masters', title: 'Slayer masters compared', noun: 'masters', top: 1, intro: 'Points are the average for each task, with the bonuses for every 10th, 50th, 100th, 250th and 1,000th counted in. Skips are how many you can pay for in every 10 tasks. No skips is the XP an hour if you take every task. Krystilia\'s tasks are all in the Wilderness, so the guide doesn\'t give her a rate.',
    head: [['Master'], ['Combat', 'r'], ['Points', 'r'], ['Skips', 'r'], ['XP/hr', 'r'], ['No skips', 'r']],
    rows: function(o) {
      var g = this, f = function(n) { return (n / 1000).toFixed(1) + 'k'; };
      return g.masters.map(function(M) {
        var l = Math.max(o.level, M[2]);
        return { id: g.pics[M[0]], n: M[0], l: M[2], no: M[2] > o.level || !g.can(o, M), c: [M[1], g.points(M[3]).toFixed(1), (g.points(M[3]) / 3).toFixed(1), f(g.sim(o, M[0], l, true).x), f(g.sim(o, M[0], l, false).x)] };
      }).concat([{ id: 900907, n: 'Krystilia', l: 1, c: ['None', g.points(25).toFixed(1), (g.points(25) / 3).toFixed(1), '–', '–'] }]);
    }
  }, {
    id: 'money', title: 'Slayer monsters that make gp', noun: 'monsters', top: 1, intro: 'The wiki\'s profit an hour for strong gear. These are fixed figures, not live. Bosses count towards the task next to them.',
    head: [['Monster'], ['On this task'], ['gp an hour', 'r']],
    rows: function(o) { return this.money.map(function(b) { return { id: b[3], n: b[0], l: b[1], no: b[1] > o.level, c: [b[4], (b[2] / 1e6).toFixed(1) + 'M'] }; }); }
  }]
};
