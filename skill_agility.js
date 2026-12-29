// ============================================================
// skill_agility.js — ProgressScape
// Agility guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per lap: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Agility training, Rooftop Agility
// Courses, Hallowed Sepulchre, Prison of Raeun, Wilderness Agility Course, Ironman Guide/Agility), checked December 2026.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Agility',
  curved: 1,       // you fail less as you level, so rates are worked out level by level
  example: 900308,   // course the calculator opens on
  intro: function(r) {
    var f = r.of('fast'), t = r.of('roof'), a = r.of('afk'), g = r.of('gp');
    return 'Quests get you to level ' + r.quest + ' and skip the slowest part. The fastest route is mostly ' + f.main.join(' and ') + ' and takes about ' + f.hours + '. Rooftops all the way take ' + t.hours + ' and make about ' + t.cost + ' gp from marks of grace. The easiest courses to half-watch take ' + a.hours + '. The best-paid route makes ' + g.cost + ' in ' + g.hours + '.';
  },
  facts: [['Type', 'Support'], ['Members only', 'Yes'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Key levels', '20 Brimhaven, 60 Seers\' Village, 72 Sepulchre floor 3, 87 floor 5']],
  tints: { 'Rooftop': '#a8743c', 'Course': '#4f9d6b', 'Sepulchre': '#8a62b8', 'Activity': '#c98a45', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"2996":["Agility arena ticket",0,0,0,"Agility arena ticket (discontinued)"],"7218":["Summer pie",952,0,10000],"9771":["Agility cape",0,0,0],"11849":["Mark of Grace",0,0,0],"11850":["Graceful hood",0,0,0],"12625":["Stamina potion(4)",2555,0,2000],"12640":["Amylase crystal",235,0,11000,"Amylase crystal 1"],"24711":["Hallowed mark",0,0,0,"Hallowed mark 1"],"24736":["Ring of endurance",0,0,0],"25099":["Trailblazer graceful ornament kit",311441,0,6],"900301":["Gnome Stronghold",0,0,0,"Swamp toad (item)"],"900302":["Draynor Village rooftop",0,0,0,"Mark of Grace"],"900303":["Shayzien basic",0,0,0,"Mith grapple"],"900304":["Al Kharid rooftop",0,0,0,"Mark of Grace"],"900305":["Varrock rooftop",0,0,0,"Mark of Grace"],"900306":["Penguin course",0,0,0,"Penguin mask"],"900307":["Barbarian Outpost",0,0,0,"Steel battleaxe"],"900308":["Canifis rooftop",0,0,0,"Mark of Grace"],"900309":["Shayzien advanced",0,0,0,"Mith grapple"],"900310":["Ape Atoll",0,0,0,"Ninja monkey greegree (small)"],"900311":["Colossal Wyrm basic",0,0,0,"Termites"],"900312":["Falador rooftop",0,0,0,"Mark of Grace"],"900313":["Wilderness course",0,0,0,"Skull (status) icon"],"900314":["Seers' Village rooftop",0,0,0,"Mark of Grace"],"900315":["Werewolf course",0,0,0,"Stick (item)"],"900316":["Colossal Wyrm advanced",0,0,0,"Termites"],"900317":["Prison of Ræun, long route",0,0,0,"Mark of Grace"],"900318":["Prison of Ræun, short route",0,0,0,"Mark of Grace"],"900319":["Pollnivneach rooftop",0,0,0,"Mark of Grace"],"900320":["Dorgesh-Kaan course",0,0,0,"Powerbox"],"900321":["Prifddinas course",0,0,0,"Crystal shard 1"],"900322":["Rellekka rooftop",0,0,0,"Mark of Grace"],"900323":["Ardougne rooftop",0,0,0,"Mark of Grace"],"900324":["Sepulchre, floor 1",0,0,0,"Hallowed mark 1"],"900325":["Sepulchre, floors 1 to 2",0,0,0,"Hallowed mark 1"],"900326":["Sepulchre, floors 1 to 3",0,0,0,"Hallowed mark 1"],"900327":["Sepulchre, floors 1 to 4",0,0,0,"Hallowed mark 1"],"900328":["Sepulchre, floors 1 to 5",0,0,0,"Hallowed mark 1"],"900340":["Agility Pyramid",0,0,0,"Pyramid top"],"900341":["Brimhaven Agility Arena",0,0,0,"Brimhaven voucher"]},
  // [id, level, xp a lap, kind]
  courses: [
    [900301,1,110.5,"Course"],
    [900302,1,120,"Rooftop"],
    [900303,1,153.5,"Course"],
    [900304,20,216,"Rooftop"],
    [900305,30,269.7,"Rooftop"],
    [900306,30,540,"Course"],
    [900307,35,152.5,"Course"],
    [900308,40,240,"Rooftop"],
    [900309,45,508,"Course"],
    [900310,48,580,"Course"],
    [900311,50,504.1,"Course"],
    [900312,50,586,"Rooftop"],
    [900313,52,571.4,"Course"],
    [900314,60,570,"Rooftop"],
    [900315,60,730,"Course"],
    [900316,62,749.6,"Course"],
    [900317,65,2960,"Course"],
    [900318,65,2340.5,"Course"],
    [900319,70,890,"Rooftop"],
    [900320,70,2750,"Course"],
    [900321,75,1337,"Course"],
    [900322,80,780,"Rooftop"],
    [900323,90,889,"Rooftop"],
    [900324,52,575,"Sepulchre"],
    [900325,62,1500,"Sepulchre"],
    [900326,72,3100,"Sepulchre"],
    [900327,77,5975,"Sepulchre"],
    [900328,87,11700,"Sepulchre"]
  ],
  // XP an hour by level, from the wiki. Levels in between are worked out in a straight line.
  rates: {
    draynor: [[1, 9000], [20, 10000]], shay1: [[1, 10000]], alk: [[20, 11000], [30, 12000]], varrock: [[30, 11000], [46, 14000]], barb: [[35, 18200]],
    canifis: [[40, 14000], [50, 17000]], falador: [[50, 29000], [60, 34000]],
    seers: [[60, 40000], [70, 44000]], seersd: [[60, 50000], [70, 56000]], poll: [[70, 47000], [80, 51000]], polld: [[70, 53000], [80, 58000]],
    rell: [[80, 50000], [90, 53000]], relld: [[80, 59000], [90, 63000]], ardy: [[90, 66000], [99, 70000]],
    pyramid: [[30, 25000], [50, 25000], [70, 44000]], pyrgp: [[30, 130000], [50, 130000], [70, 260000]],
    spikes: [[20, 30000], [40, 36000]], arena: [[40, 47500], [99, 67000]],
    shay2: [[45, 30000]], ape: [[48, 32500], [60, 47500], [75, 55000]], wyrm1: [[50, 31000]], wyrm2: [[62, 42000]],
    wild: [[52, 50000], [99, 60000]], were: [[60, 52500], [80, 67500]], prison1: [[65, 47000]], prison2: [[65, 70000]], prif: [[75, 60000], [90, 65000]],
    // The wiki gives one rate for each floor you finish on
    sep: [[52, 40000], [61, 40000], [62, 50000], [71, 50000], [72, 71700], [76, 71700], [77, 81000], [86, 81000], [87, 98500]],
    sepl: [[72, 63000], [76, 63000], [77, 73000], [86, 73000], [87, 90000]], sepgp: [[72, 586738], [76, 586738], [77, 836044], [86, 836044], [87, 1489143]]
  },
  // [progression entry id, xp, Agility level needed, 1 = needs high levels in other skills]
  quests: [[25,1000,1],[22,9300,1],[53,4000,1],[141,3000,1],[149,2812,1,1],[212,60000,1,1],[138,2000,15],[94,1500,18],[486,2500,22],[40,7900,25],[140,7000,26,1],[139,8000,28],[182,5000,30,1],[81,7500,32],[232,8000,38,1],[199,5000,40,1],[193,7000,42,1],[266,8000,46,1],[258,10000,48,1],[345,60000,55],[143,13750,56],[337,25000,59],[352,50000,60],[357,40000,61],[342,50000,62],[494,35000,65],[360,50000,68],[361,60000,69],[373,40000,70]],
  earlyQuests: 50,
  minStep: .3,   // hours: shorter stretches stay on the previous method
  routeNote: 'The Tourist Trap lets you pick two rewards of 4,650 XP. This counts both on Agility. Only the Wilderness route goes into the Wilderness.',
  // Ways to train. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 24711, iron: 1, s: function(m) { return m.wild ? null : m.x; } },
    { id: 'roof', n: 'Rooftops only', pic: 11849, iron: 1, s: function(m) { return m.group === 'Rooftop' ? m.l * 1000 : null; } },
    { id: 'afk', n: 'Low effort', pic: 11850, iron: 1, s: function(m) { return m.e === 1 ? 1e9 + m.x : m.l < 50 && !m.wild ? m.x : null; } },
    { id: 'gp', n: 'Most profit', money: 1, pic: 900340, s: function(m) { return m.wild || m.unsure ? null : m.x >= 25000 ? Math.max(1, m.real + 3000) : m.x / 1e6; } },
    { id: 'wild', n: 'Wilderness course from 52', pic: 900313, iron: 1, s: function(m) { return m.wild ? 1e9 : m.l < 52 ? m.x : null; } }
  ],
  combos: [
    ['Fishing', 'Barbarian fishing', 'About 9,000 Agility XP for every 100,000 Fishing XP. Going to 99 Fishing this way gets you to at least 74 Agility.', []],
    ['Magic', 'Alching on rooftops', 'You can cast High Level Alchemy between obstacles without losing time.', []],
    ['Thieving', 'Hallowed Sepulchre coffins', 'Looting needs 66 Thieving. The best coffin on floor 5 needs 84 Thieving, or 92 Agility.', [340]],
    ['Thieving', 'Underwater on Fossil Island', 'Trains both skills at once.', [99]],
    ['Prayer', 'Colossal Wyrm', 'The basic course gives bone shards worth about 1,700 to 2,040 Prayer XP an hour.', [207]],
    ['Herblore', 'Stamina potions', 'Marks of grace buy amylase crystals, which make stamina potions from 77 Herblore.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [11850, 'Weighs less than nothing and restores run energy faster. The full set costs 260 marks of grace', "Rogues' Den", 311, 'Graceful outfit'],
    [7218, '+5 Agility, so you can start a course up to 5 levels early', 'Grand Exchange', 0],
    [12625, 'Keeps your run energy up before you have graceful', 'Grand Exchange', 0],
    [24736, 'Makes stamina potions last twice as long', 'Hallowed Sepulchre', 341],
    [9771, 'Works as a graceful cape, and refills your run energy once a day', '99 Agility', 0]
  ],
  ironman: [
    'Pick Agility for both Tourist Trap rewards. With Recruitment Drive and The Grand Tree it skips most of the slow courses.',
    'Get the 260 marks for graceful from Canifis. Its marks don\'t slow down as you level.',
    'The Agility Pyramid is good starting cash from 30.',
    'Do the Hallowed Sepulchre from 72, not 52. The early floors are slow.',
    'Save marks after graceful for amylase, so you can make your own stamina potions.'
  ],
  imNote: '',
  settings: [['diary', 'Hard Kandarin, Desert and Fremennik diaries', false], ['ardy', 'Elite Ardougne Diary', false], ['sep', 'Sins of the Father done', true], ['prison', 'The Graveyard done', false], ['prif', 'Song of the Elves done', true]],
  sources: [['Agility training', 'Agility_training'], ['Agility', 'Agility'], ['Rooftop courses', 'Rooftop_Agility_Courses'], ['Ironman Agility', 'Ironman_Guide/Agility'], ['Hallowed Sepulchre', 'Hallowed_Sepulchre'], ['Prison of Ræun', 'Prison_of_Ræun'], ['Wilderness course', 'Wilderness_Agility_Course'], ['Agility Pyramid', 'Agility_Pyramid']],
  groupLabel: 'Kind', kindLabel: 'Level', makeLabel: 'Run this many laps',
  methodNote: 'Rates are for your level, or the level a course opens if you are below it. Marks of grace are priced as 10 amylase crystals each. Rooftop marks drop to a fifth once you are 20 levels above the course, except at Canifis. Pyramid, Sepulchre, Wilderness and Prifddinas profits are the wiki\'s figures, not live.',
  places: ['Rooftop', 'Course', 'Darkmeyer', 'Karamja', 'Desert', 'Varlamore', 'Ape Atoll', 'The Graveyard', 'Prifddinas', 'Wilderness'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  find: function(n) { var g = this; return g.courses.find(function(c) { return g.items[c[0]][0] === n; }); },
  group: function(n) { var c = this.find(n); return c ? c[3] : 'Other'; },
  kind: function(n) { var c = this.find(n), l = c ? c[1] : 1; return l < 40 ? this.kinds[0] : l < 70 ? this.kinds[1] : this.kinds[2]; },
  shape: function() { return 'Parts'; },
  // Value at a level from a table of [level, value]
  at: function(t, l) {
    if (l <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (l <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
    return t[t.length - 1][1];
  },

  recipes: function(o) {
    var g = this, by = {};
    g.methods(Object.assign({}, o, { sep: true, prison: true, prif: true })).forEach(function(m) { if (!m.loot) by[m.main] = m; });
    return g.courses.map(function(c) {
      var lv = Math.max(o.level, c[1]), m = by[c[0]], ph = m ? m.x / c[2] : 0;
      return { id: c[0], l: c[1], xa: c[2], made: 1, gather: 1, ph: ph, mats: [], note: (ph ? 'About ' + (Math.round(ph * 10) / 10) + ' laps an hour at level ' + lv + (m.marks ? ', with about ' + Math.round(m.marks) + ' marks of grace' : '') + '.' : c[3] === 'Sepulchre' ? 'XP for one full run, without coffins.' : 'The wiki gives no hourly rate for this one.') };
    });
  },
  // Training methods: see skill_smithing.js for what each field means. marks: marks of grace an hour
  methods: function(o) {
    var g = this, R = g.rates, out = [], im = o.ironman, d = o.diary;
    function lv(l) { return Math.max(o.level, l); }
    // Measured in XP. t: rate table. out and mats are for each point of XP
    function add(m, t) { m.x = g.at(t, lv(m.l)); m.xa = 1; m.vague = 1; m.mats = m.mats || []; m.out = im ? [] : m.out || []; m.own = im; if (!m.mats.length && !m.out.length && !m.coins && m.gfix == null) m.gx = 1e-9; out.push(m); }
    function roof(n, main, l, t, marks, e, tip) {
      var k = main !== 900308 && lv(l) >= l + 20 ? .2 : 1, x = g.at(t, lv(l));
      add({ n: n, main: main, group: 'Rooftop', p: 'Rooftop', l: l, e: e, marks: marks * k, out: [[12640, marks * k * 10 / x]], tip: tip }, t);
    }
    function course(m, t, marks) { if (marks) { m.marks = marks; m.out = [[12640, marks * 10 / g.at(t, lv(m.l))]]; } m.group = m.group || 'Course'; add(m, t); }
    roof('Draynor Village rooftop', 900302, 1, R.draynor, 12, 2, '');
    course({ n: 'Shayzien basic', main: 900303, p: 'Course', l: 1, e: 2, tip: 'No marks of grace.' }, R.shay1);
    roof('Al Kharid rooftop', 900304, 20, R.alk, 11, 2, '');
    add({ n: 'Brimhaven floor spikes', main: 900341, group: 'Activity', p: 'Karamja', l: 20, e: 2, tip: 'Jump one floor spike trap back and forth. Three times faster than the rooftops at this level. Costs 200 gp to get in.' }, R.spikes);
    roof('Varrock rooftop', 900305, 30, R.varrock, 9.6, 2, 'You stop failing at 46.');
    add({ n: 'Agility Pyramid', main: 900340, group: 'Activity', p: 'Desert', l: 30, e: 3, gfix: g.at(R.pyrgp, lv(30)), tip: 'Each pyramid top sells to Simon Templeton for 10,000 gp. Bring waterskins. You stop failing at 75.' }, R.pyramid);
    course({ n: 'Barbarian Outpost', main: 900307, p: 'Course', l: 35, e: 2, tip: 'Also gives about 5,000 Strength XP an hour. Needs Alfred Grimhand\'s Barcrawl.' }, R.barb);
    roof('Canifis rooftop', 900308, 40, R.canifis, 14.2, 2, 'The best place to earn graceful, because the marks never slow down.');
    add({ n: 'Brimhaven Agility Arena', main: 900341, group: 'Activity', p: 'Karamja', l: 40, e: 3, tip: 'Run to each lit pillar and tag it. Costs 200 gp to get in.' }, R.arena);
    course({ n: 'Shayzien advanced', main: 900309, p: 'Course', l: 45, e: 2, tip: 'Needs a crossbow and mith grapple.' }, R.shay2);
    course({ n: 'Ape Atoll', main: 900310, p: 'Ape Atoll', l: 48, e: 2, tip: 'Needs a ninja or Kruk greegree, and part of Monkey Madness I. You stop failing at 75.' }, R.ape);
    roof('Falador rooftop', 900312, 50, R.falador, 10.5, 2, '');
    course({ n: 'Colossal Wyrm basic', main: 900311, p: 'Varlamore', l: 50, e: 1, tip: 'Few clicks, and it gives some Prayer XP too. Needs Children of the Sun.' }, R.wyrm1, 12);
    add({ n: 'Wilderness course', main: 900313, group: 'Course', p: 'Wilderness', l: 52, e: 2, wild: 1, gfix: 2046524, tip: 'Costs 150,000 gp to enter, and you lose it if you die or leave. It takes about 20 laps in a row to break even. Players will attack you, and deaths aren\'t counted here.' }, R.wild);
    if (o.sep) {
      add({ n: 'Hallowed Sepulchre', main: 900327 + (lv(52) >= 87 ? 1 : 0) - 3 + (lv(52) >= 77 ? 1 : 0) + (lv(52) >= 72 ? 1 : 0) + (lv(52) >= 62 ? 1 : 0), group: 'Sepulchre', p: 'Darkmeyer', l: 52, e: 3, need: 340, tip: 'Every floor you can reach, skipping coffins. Needs Sins of the Father.' }, R.sep);
      add({ n: 'Hallowed Sepulchre with coffins', main: 24711, group: 'Sepulchre', p: 'Darkmeyer', l: 72, e: 3, loot: 1, need: 340, gfix: g.at(R.sepgp, lv(72)), tip: 'Loot the coffins on your top floor. Needs 66 Thieving, 56 Construction, 54 Prayer and 62 Ranged for all of them.' }, R.sepl);
    }
    roof("Seers' Village rooftop", 900314, 60, d ? R.seersd : R.seers, d ? 15.3 : 12.4, 2, d ? 'Cast Camelot Teleport at the end of every lap.' : 'The hard Kandarin Diary makes this about 25% faster.');
    course({ n: 'Werewolf course', main: 900315, p: 'Course', l: 60, e: 3, tip: 'Hand in the stick every lap. Needs Creature of Fenkenstrain and a ring of charos.' }, R.were, 12.5);
    course({ n: 'Colossal Wyrm advanced', main: 900316, p: 'Varlamore', l: 62, e: 1, tip: 'Six clicks in a 60 second lap. Needs Children of the Sun.' }, R.wyrm2, 17.5);
    if (o.prison) {
      course({ n: 'Prison of Ræun, long route', main: 900317, p: 'The Graveyard', l: 65, e: 1, need: 494, tip: 'About 3 minutes 45 a lap with little to do. Looting the chest needs 65 Thieving and a lockpick.' }, R.prison1, 12.5);
      course({ n: 'Prison of Ræun, short route', main: 900318, p: 'The Graveyard', l: 65, e: 3, need: 494, tip: 'About 2 minutes a lap. Counts 30 marks an hour from the chest, which needs 65 Thieving and a lockpick. Run the long route once to open the shortcut.' }, R.prison2, 30);
    }
    roof('Pollnivneach rooftop', 900319, 70, d ? R.polld : R.poll, d ? 17 : 13.5, 2, d ? '' : 'The hard Desert Diary adds about 12% XP.');
    if (o.prif) add({ n: 'Prifddinas course', main: 900321, group: 'Course', p: 'Prifddinas', l: 75, e: 2, need: 373, unsure: 1, gfix: Math.round(662510 * g.at(R.prif, lv(75)) / 65000), tip: 'The profit is for turning crystal shards into divine super combat potions, which takes 97 Herblore. You can\'t sell the shards.' }, R.prif);
    roof('Rellekka rooftop', 900322, 80, d ? R.relld : R.rell, d ? 17.8 : 14.3, 2, d ? '' : 'The hard Fremennik Diary adds about 18% XP.');
    roof('Ardougne rooftop', 900323, 90, R.ardy, o.ardy ? 22 : 17, 2, o.ardy ? '' : 'The elite Ardougne Diary gives about a quarter more marks.');
    return out;
  },

  // XP an hour by level for the main methods, then bird houses
  extra: [{
    id: 'rates', title: 'XP an hour as you level', noun: 'methods', intro: 'How each course speeds up with your level.',
    head: [['Method'], ['40', 'r'], ['50', 'r'], ['60', 'r'], ['70', 'r'], ['80', 'r'], ['90', 'r'], ['99', 'r']],
    rows: function(o) {
      var g = this, at = [40, 50, 60, 70, 80, 90, 99], cols = at.map(function(l) { return g.methods(Object.assign({}, o, { level: l })); });
      return cols[6].slice().sort(function(a, b) { return a.l - b.l; }).filter(function(m) { return m.l >= 15; }).map(function(m) {
        return { id: m.main, n: m.n, l: m.l, no: m.l > o.level, c: cols.map(function(c, i) { var e = c.find(function(x) { return x.n === m.n; }); return at[i] < m.l ? '' : Math.round(e.x / 100) / 10 + 'k'; }) };
      });
    }
  }, {
    id: 'graceful', title: 'Marks of grace', noun: 'courses', intro: 'How long the 260 marks for full graceful take on each course at your level, and what the marks are worth after that.',
    head: [['Course'], ['Marks an hour', 'r'], ['Hours for graceful', 'r'], ['XP while you earn it', 'r'], ['gp an hour from marks', 'r']],
    rows: function(o) {
      return this.methods(o).filter(function(m) { return m.marks; }).map(function(m) {
        var h = 260 / m.marks;
        return { id: m.main, n: m.n, l: m.l, no: m.l > o.level, c: [(Math.round(m.marks * 10) / 10).toFixed(1), h.toFixed(1), Math.round(h * m.x).toLocaleString('en-GB'), Math.round(m.marks * 10 * o.price(12640) * .98).toLocaleString('en-GB')] };
      });
    }
  }]
};
