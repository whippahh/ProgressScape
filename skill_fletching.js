// ============================================================
// skill_fletching.js — ProgressScape
// Fletching guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per item: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Fletching training,
// Ironman Guide/Fletching), checked December 2026. Item ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Fletching',
  example: 70,   // item the calculator opens on: magic longbow (u)
  intro: function(r) {
    var b = r.of('bows'), t = r.of('totem');
    return 'Fletching is making bows, arrows, darts and bolts. Quests get you to level ' + r.quest + '. Arrows and darts give the most XP an hour, but the Grand Exchange only sells you a little of what you need at a time, so most people make them in between other things. If you want to sit and train, cutting bows takes about ' + b.hours + ' and ' + b.word + ' ' + b.cost + ' gp at today\'s prices, and Vale Totems take about ' + t.hours + '.';
  },
  facts: [['Type', 'Artisan'], ['Members only', 'Yes'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['On the side', 'Darts, bolts and arrows']],
  tints: { 'Arrows': '#c98a45', 'Darts': '#5b8fd0', 'Bolts': '#8a62b8', 'Javelins': '#c0563f', 'Bows': '#6a9a4b', 'Crossbows': '#8f8a86', 'Shields and staves': '#b0733f', 'Totems': '#3f9b86', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"39":["Bronze arrowtips",4,1,10000],"40":["Iron arrowtips",10,1,10000],"41":["Steel arrowtips",30,3,10000],"42":["Mithril arrowtips",54,9,10000],"43":["Adamant arrowtips",93,24,10000],"44":["Rune arrowtips",266,120,10000],"48":["Longbow (u)",9,36,10000],"50":["Shortbow (u)",6,13,10000],"52":["Arrow shaft",1,1,7000,"Arrow shaft 1"],"53":["Headless arrow",12,1,11000,"Headless arrow 1"],"54":["Oak shortbow (u)",8,30,10000],"56":["Oak longbow (u)",6,48,10000],"58":["Willow longbow (u)",20,96,10000],"60":["Willow shortbow (u)",25,60,10000],"62":["Maple longbow (u)",83,192,10000],"64":["Maple shortbow (u)",52,120,10000],"66":["Yew longbow (u)",237,384,10000],"68":["Yew shortbow (u)",134,240,10000],"70":["Magic longbow (u)",710,768,10000],"72":["Magic shortbow (u)",565,480,10000],"314":["Feather",2,1,30000],"806":["Bronze dart",30,1,7000],"807":["Iron dart",9,1,7000],"808":["Steel dart",2,6,7000],"809":["Mithril dart",8,15,7000],"810":["Adamant dart",34,39,11000],"811":["Rune dart",224,210,11000],"819":["Bronze dart tip",47,1,13000],"820":["Iron dart tip",46,1,13000],"821":["Steel dart tip",77,3,13000],"822":["Mithril dart tip",102,7,20000],"823":["Adamant dart tip",180,21,20000],"824":["Rune dart tip",1176,105,11000],"825":["Bronze javelin",35,2,7000],"826":["Iron javelin",8,3,7000],"827":["Steel javelin",4,14,7000],"828":["Mithril javelin",15,38,7000],"829":["Adamant javelin",56,96,11000],"830":["Rune javelin",132,240,11000],"839":["Longbow",20,48,18000],"841":["Shortbow",74,30,18000],"843":["Oak shortbow",40,60,18000],"845":["Oak longbow",40,96,18000],"847":["Willow longbow",114,192,18000],"849":["Willow shortbow",102,120,18000],"851":["Maple longbow",250,384,18000],"853":["Maple shortbow",144,240,18000],"855":["Yew longbow",536,768,18000],"857":["Yew shortbow",316,480,18000],"859":["Magic longbow",1195,1536,18000],"861":["Magic shortbow",747,960,18000],"877":["Bronze bolts",4,1,7000,"Bronze bolts 1"],"882":["Bronze arrow",4,1,7000,"Bronze arrow 1"],"884":["Iron arrow",4,1,7000,"Iron arrow 1"],"886":["Steel arrow",7,7,7000,"Steel arrow 1"],"888":["Mithril arrow",6,19,7000,"Mithril arrow 1"],"890":["Adamant arrow",20,48,11000,"Adamant arrow 1"],"892":["Rune arrow",40,240,11000,"Rune arrow 1"],"1391":["Battlestaff",7725,4200,11000],"1511":["Logs",22,2,15000],"1513":["Magic logs",684,192,12000],"1515":["Yew logs",82,96,12000],"1517":["Maple logs",8,48,15000],"1519":["Willow logs",24,24,15000],"1521":["Oak logs",37,12,15000],"1777":["Bow string",128,6,13000],"4160":["Broad arrows",0,36,0,"Broad arrows 1"],"6332":["Mahogany logs",58,30,11000],"6333":["Teak logs",64,18,13000],"9140":["Iron bolts",20,1,7000,"Iron bolts 1"],"9141":["Steel bolts",44,4,7000,"Steel bolts 1"],"9142":["Mithril bolts",21,12,7000,"Mithril bolts 1"],"9143":["Adamant bolts",112,34,11000,"Adamant bolts 1"],"9144":["Runite bolts",59,180,11000,"Runite bolts 1"],"9174":["Bronze crossbow",138,43,125],"9177":["Iron crossbow",101,94,125],"9179":["Steel crossbow",164,216,125],"9181":["Mithril crossbow",388,469,125],"9183":["Adamant crossbow",801,1060,70],"9185":["Rune crossbow",9202,9720,70],"9189":["Sapphire bolt tips",7,10,11000,"Sapphire bolt tips 1"],"9190":["Emerald bolt tips",29,19,11000,"Emerald bolt tips 1"],"9191":["Ruby bolt tips",87,40,11000,"Ruby bolt tips 1"],"9192":["Diamond bolt tips",172,79,11000,"Diamond bolt tips 1"],"9193":["Dragonstone bolt tips",354,400,11000,"Dragonstone bolt tips 1"],"9194":["Onyx bolt tips",8445,600,11000,"Onyx bolt tips 1"],"9337":["Sapphire bolts",32,22,11000,"Sapphire bolts 1"],"9338":["Emerald bolts",76,31,11000,"Emerald bolts 1"],"9339":["Ruby bolts",197,75,11000,"Ruby bolts 1"],"9340":["Diamond bolts",294,115,11000,"Diamond bolts 1"],"9341":["Dragonstone bolts",430,580,11000,"Dragonstone bolts 1"],"9342":["Onyx bolts",8522,8179,11000,"Onyx bolts 1"],"9375":["Bronze bolts (unf)",14,1,13000,"Bronze bolts (unf) 1"],"9377":["Iron bolts (unf)",16,1,13000,"Iron bolts (unf) 1"],"9378":["Steel bolts (unf)",56,1,13000,"Steel bolts (unf) 1"],"9379":["Mithril bolts (unf)",81,1,13000,"Mithril bolts (unf) 1"],"9380":["Adamant bolts(unf)",158,1,13000,"Adamant bolts(unf) 1"],"9381":["Runite bolts (unf)",90,1,13000,"Runite bolts (unf) 1"],"9420":["Bronze limbs",16,12,10000],"9423":["Iron limbs",111,42,10000],"9425":["Steel limbs",194,150,10000],"9427":["Mithril limbs",446,390,10000],"9429":["Adamantite limbs",1574,960,10000],"9431":["Runite limbs",9355,9600,10000],"9438":["Crossbow string",148,1,11000],"9440":["Wooden stock",9,12,10000],"9444":["Willow stock",3,31,10000],"9446":["Teak stock",46,46,10000],"9448":["Maple stock",12,60,10000],"9450":["Mahogany stock",8,79,10000],"9452":["Yew stock",46,100,10000],"9454":["Bronze crossbow (u)",10,24,10000],"9457":["Iron crossbow (u)",130,73,10000],"9459":["Steel crossbow (u)",86,196,10000],"9461":["Mithril crossbow (u)",353,450,10000],"9463":["Adamant crossbow (u)",834,1039,10000],"9465":["Runite crossbow (u)",9663,9700,10000],"11212":["Dragon arrow",2350,480,11000,"Dragon arrow 1"],"11230":["Dragon dart",887,300,11000],"11232":["Dragon dart tip",1154,150,11000],"11237":["Dragon arrowtips",2418,300,10000],"11874":["Broad arrowheads",62,33,7000,"Broad arrowheads 1"],"11875":["Broad bolts",44,33,7000,"Broad bolts 1"],"11876":["Unfinished broad bolts",60,33,7000,"Unfinished broad bolts 1"],"19484":["Dragon javelin",614,270,11000],"19570":["Bronze javelin tips",18,15,10000,"Bronze javelin tips 1"],"19572":["Iron javelin tips",40,21,10000,"Iron javelin tips 1"],"19574":["Steel javelin tips",692,54,10000,"Steel javelin tips 1"],"19576":["Mithril javelin tips",190,99,10000,"Mithril javelin tips 1"],"19578":["Adamant javelin tips",270,264,10000,"Adamant javelin tips 1"],"19580":["Rune javelin tips",524,810,10000,"Rune javelin tips 1"],"19582":["Dragon javelin tips",820,1170,10000,"Dragon javelin tips 1"],"19584":["Javelin shaft",2,1,7000,"Javelin shaft 1"],"19669":["Redwood logs",742,270,12000],"21318":["Amethyst javelin",138,252,11000],"21326":["Amethyst arrow",128,294,11000,"Amethyst arrow 1"],"21350":["Amethyst arrowtips",192,147,10000],"21352":["Amethyst javelin tips",566,912,10000,"Amethyst javelin tips 1"],"21902":["Dragon crossbow",425146,32400,70],"21905":["Dragon bolts",2212,255,11000,"Dragon bolts 1"],"21918":["Dragon limbs",407824,21000,10000],"21921":["Dragon crossbow (u)",441498,18000,10000],"21930":["Dragon bolts (unf)",2212,84,13000,"Dragon bolts (unf) 1"],"21952":["Magic stock",313,168,10000],"22251":["Oak shield",18,48,18000],"22254":["Willow shield",10,96,18000],"22257":["Maple shield",90,192,18000],"22260":["Yew shield",512,384,18000],"22263":["Magic shield",874,768,18000],"22266":["Redwood shield",689,768,18000],"22935":["Celastrus bark",7626,270,12000],"25849":["Amethyst dart",185,240,11000],"25853":["Amethyst dart tip",352,120,11000],"28140":["Log basket",0,432,0],"31043":["Fletching knife",0,3000,0],"31049":["Redwood hiking staff",1505,240,0],"31052":["Bow string spool",0,1200,0],"34024":["Jeweller's chisel",0,60000,0]},
  // Ammunition, per item: [id, level, xp, part, other part, group]
  ammo: [
    [53,1,1,52,314,"Arrows"],
    [882,1,1.3,53,39,"Arrows"],
    [884,15,2.5,53,40,"Arrows"],
    [886,30,5,53,41,"Arrows"],
    [888,45,7.5,53,42,"Arrows"],
    [890,60,10,53,43,"Arrows"],
    [892,75,12.5,53,44,"Arrows"],
    [21326,82,13.5,53,21350,"Arrows"],
    [11212,90,15,53,11237,"Arrows"],
    [4160,52,10,53,11874,"Arrows"],
    [806,10,1.8,819,314,"Darts"],
    [807,22,3.8,820,314,"Darts"],
    [808,37,7.5,821,314,"Darts"],
    [809,52,11.2,822,314,"Darts"],
    [810,67,15,823,314,"Darts"],
    [811,81,18.8,824,314,"Darts"],
    [25849,90,21,25853,314,"Darts"],
    [11230,95,25,11232,314,"Darts"],
    [825,3,1,19584,19570,"Javelins"],
    [826,17,2,19584,19572,"Javelins"],
    [827,32,5,19584,19574,"Javelins"],
    [828,47,8,19584,19576,"Javelins"],
    [829,62,10,19584,19578,"Javelins"],
    [830,77,12.4,19584,19580,"Javelins"],
    [21318,84,13.5,19584,21352,"Javelins"],
    [19484,92,15,19584,19582,"Javelins"],
    [877,9,0.5,9375,314,"Bolts"],
    [9140,39,1.5,9377,314,"Bolts"],
    [9141,46,3.5,9378,314,"Bolts"],
    [9142,54,5,9379,314,"Bolts"],
    [11875,55,3,11876,314,"Bolts"],
    [9143,61,7,9380,314,"Bolts"],
    [9144,69,10,9381,314,"Bolts"],
    [21905,84,12,21930,314,"Bolts"],
    [9337,56,4.7,9142,9189,"Bolts"],
    [9338,58,5.5,9142,9190,"Bolts"],
    [9339,63,6.3,9143,9191,"Bolts"],
    [9340,65,7,9143,9192,"Bolts"],
    [9341,71,8.2,9144,9193,"Bolts"],
    [9342,73,9.4,9144,9194,"Bolts"]
  ],
  // Bows: [unstrung id, strung id, logs id, level, xp to cut, xp to string]
  bows: [
    [50,841,1511,5,5,5],
    [48,839,1511,10,10,10],
    [54,843,1521,20,16.5,16.5],
    [56,845,1521,25,25,25],
    [60,849,1519,35,33.3,33.2],
    [58,847,1519,40,41.5,41.5],
    [64,853,1517,50,50,50],
    [62,851,1517,55,58.3,58.2],
    [68,857,1515,65,67.5,67.5],
    [66,855,1515,70,75,75],
    [72,861,1513,80,83.3,83.2],
    [70,859,1513,85,91.5,91.5]
  ],
  // Everything else: [id, level, xp, materials, group, made]
  other: [
    [22251,27,50,[[1521,2]],"Shields and staves",1],
    [22254,42,83,[[1519,2]],"Shields and staves",1],
    [22257,57,116.5,[[1517,2]],"Shields and staves",1],
    [22260,72,150,[[1515,2]],"Shields and staves",1],
    [22263,87,183,[[1513,2]],"Shields and staves",1],
    [22266,92,216,[[19669,2]],"Shields and staves",1],
    [1391,40,80,[[22935,1]],"Shields and staves",1],
    [31049,90,10.5,[[19669,1]],"Shields and staves",1],
    [52,1,5,[[1511,1]],"Arrows",15],
    [9440,9,6,[[1511,1]],"Crossbows",1],
    [9454,9,12,[[9440,1],[9420,1]],"Crossbows",1],
    [9174,9,6,[[9454,1],[9438,1]],"Crossbows",1],
    [9444,39,22,[[1519,1]],"Crossbows",1],
    [9457,39,44,[[9444,1],[9423,1]],"Crossbows",1],
    [9177,39,22,[[9457,1],[9438,1]],"Crossbows",1],
    [9446,46,27,[[6333,1]],"Crossbows",1],
    [9459,46,54,[[9446,1],[9425,1]],"Crossbows",1],
    [9179,46,27,[[9459,1],[9438,1]],"Crossbows",1],
    [9448,54,32,[[1517,1]],"Crossbows",1],
    [9461,54,64,[[9448,1],[9427,1]],"Crossbows",1],
    [9181,54,32,[[9461,1],[9438,1]],"Crossbows",1],
    [9450,61,41,[[6332,1]],"Crossbows",1],
    [9463,61,82,[[9450,1],[9429,1]],"Crossbows",1],
    [9183,61,41,[[9463,1],[9438,1]],"Crossbows",1],
    [9452,69,50,[[1515,1]],"Crossbows",1],
    [9465,69,100,[[9452,1],[9431,1]],"Crossbows",1],
    [9185,69,50,[[9465,1],[9438,1]],"Crossbows",1],
    [21952,78,70,[[1513,1]],"Crossbows",1],
    [21921,78,135,[[21952,1],[21918,1]],"Crossbows",1],
    [21902,78,70,[[21921,1],[9438,1]],"Crossbows",1]
  ],
  // Vale Totems: [logs id, level, XP per log, XP/hr with a knife, with a fletching knife, then the same three without a log basket]
  // The wiki's yew, magic and redwood figures leave out waiting for totems, so magic and redwood use its lower ironman figures.
  totems: [
    [1521, 20, 64.2, 34240, 36979, 54.3, 27150, 30544],
    [1519, 35, 152.3, 81195, 87690, 132.3, 66130, 74396],
    [1517, 50, 241.6, 128853, 139162, 211.6, 105800, 119025],
    [1515, 65, 380.4, 202880, 219110, 327, 140000, 140000],
    [1513, 80, 687.4, 340000, 340000, 590, 265000, 265000],
    [19669, 90, 765.9, 408448, 420000, 658, 325000, 325000]
  ],
  // [progression entry id, xp, Fletching level needed]. Other requirements are read from data.js.
  quests: [[118, 1000, 1], [125, 2000, 1], [149, 2812, 1], [158, 8000, 1], [121, 262, 5]],
  earlyQuests: 50,
  minStep: .25,   // hours: shorter stretches stay on the previous item
  routeNote: 'If a new item would only last a few minutes, the route stays on the last one.',
  // Ways to train. money: skip things that are rarely traded. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 11212, s: function(m) { return m.x; }, iron: 1 },
    { id: 'bows', n: 'Cutting bows', pic: 70, s: function(m) { return m.cut ? 1e9 + m.x : m.l < 5 && !m.dart ? m.x : null; }, iron: 1 },
    { id: 'totem', n: 'Vale Totems', pic: 19669, s: function(m) { return m.totem ? 1e9 + m.x : m.cut || m.l < 5 && !m.dart ? m.x : null; }, iron: 1 },
    { id: 'darts', n: 'Darts on the side', pic: 11230, s: function(m) { return m.dart ? 1e9 + m.x : m.l < 10 ? m.x : null; }, iron: 1 },
    { id: 'gp', n: 'Most profit', money: 1, pic: 859, s: function(m) { return m.real; } }
  ],
  combos: [
    ['Agility', 'Darts or broads on a course', 'Darts, bolts and arrows can be made while you run. The Hallowed Sepulchre is the usual place, and it adds Fletching XP for almost no lost time.', []],
    ['Farming', 'Herb and tree runs', 'Click darts together while you teleport and run between patches.', []],
    ['Smithing', 'Dart tips and arrowtips', 'One bar makes 10 dart tips or 15 arrowtips. Dart tips need The Tourist Trap to smith, but not to fletch.', [22]],
    ['Woodcutting', 'Cut the logs, then the bows', 'A totem uses five logs, so you can cut as you go. Needs the Vale Totems miniquest.', [336]],
    ['Slayer', 'Broad arrows and bolts', 'Broader Fletching costs 300 Slayer points. Slayer masters then sell broad arrowheads and unfinished broad bolts.', [179]],
    ['Magic', 'Alch your longbows', 'Yew and magic longbows are a common alch. Compare the alch value with the Grand Exchange price first.', []]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [31043, 'Cuts bows in 2 ticks instead of 3, which is 50% more an hour', 'Vale Totems', 336],
    [31052, 'Holds bow strings, so you carry 27 bows to string instead of 14', 'Vale Totems', 336],
    [28140, 'Holds enough logs to do all eight totems in one loop', 'Forestry shop', 0]
  ],
  ironman: [
    'Headless arrows from the start. Buy feather packs, and cut your own shafts or buy them at the Ranging Guild.',
    'Iron darts from 22 are a cheap middle step. Smith the tips yourself.',
    'Broad arrows from 52 are the usual way to 99. They cost about 5.7 gp per XP and fit around Agility or herbiboar.',
    'Maple longbows from 55 work well if Miscellania brings you logs.',
    'Vale Totems need nothing but logs.'
  ],
  imNote: 'Hours are for fletching only, not gathering the materials.',
  settings: [
    ['knife', 'Fletching knife', false], ['spool', 'Bow string spool', false], ['basket', 'Log basket', true],
    ['darts', 'Darts an hour', 18000, { num: [1000, 200000] }]
  ],
  sources: [['Fletching training', 'Fletching_training'], ['Fletching', 'Fletching'], ['Ironman Fletching', 'Ironman_Guide/Fletching'], ['Vale Totems', 'Vale_Totems']],
  groupLabel: 'Kind', kindLabel: 'Level',
  methodNote: 'Totem profit counts the cost of logs but not the rewards you get back, so the real figure is better. The most profit route allows for buy limits, which cut most ammunition to a few minutes in every four hours.',
  places: ['Ammunition', 'Cutting', 'Stringing', 'Vale Totems'],
  kinds: ['1 to 39', '40 to 69', '70 to 99'],

  look: function() {
    if (this._look) return this._look;
    var g = this, L = this._look = {};
    function put(id, grp, l) { var n = g.items[id][0]; if (!L[n]) L[n] = [grp, l < 40 ? g.kinds[0] : l < 70 ? g.kinds[1] : g.kinds[2]]; }
    g.ammo.forEach(function(a) { put(a[0], a[5], a[1]); });
    g.bows.forEach(function(b) { put(b[0], 'Bows', b[3]); put(b[1], 'Bows', b[3]); });
    g.other.forEach(function(o) { put(o[0], o[4], o[1]); });
    g.ammo.forEach(function(a) { put(a[3], a[5], a[1]); if (a[4] !== 314) put(a[4], a[5], a[1]); });
    return L;
  },
  group: function(n) { return (this.look()[n] || ['Other'])[0]; },
  kind: function(n) { return (this.look()[n] || [0, ''])[1]; },
  shape: function(n) { var k = this.group(n); return /ogs$|bark/.test(n) ? 'Log' : /arrow|dart|javelin|Feather/i.test(n) ? 'Arrow' : k === 'Bows' || k === 'Crossbows' ? 'Bow' : k === 'Bolts' ? 'Arrow' : /shield/.test(n) ? 'Armour' : 'Weapons'; },

  recipes: function() {
    var g = this, out = [];
    g.ammo.forEach(function(a) { out.push({ id: a[0], l: a[1], xa: a[2], made: 1, mats: [[a[3], 1], [a[4], 1]], note: a[0] === 4160 ? 'Broad arrows can\'t be sold. Needs Broader Fletching from a Slayer master.' : a[0] === 11875 ? 'Needs Broader Fletching from a Slayer master.' : '' }); });
    g.bows.forEach(function(b) { out.push({ id: b[0], l: b[3], xa: b[4], made: 1, mats: [[b[2], 1]] }); out.push({ id: b[1], l: b[3], xa: b[5], made: 1, mats: [[b[0], 1], [1777, 1]], note: 'This is stringing only. Cutting the bow is a separate item here.' }); });
    g.other.forEach(function(o) { out.push({ id: o[0], l: o[1], xa: o[2], made: o[5], mats: o[3] }); });
    return out;
  },
  // Actions an hour for calculator items with no training method of their own. [rate, 1 if borrowed from something similar]
  pace: function(c, o) {
    var n = this.items[c.id][0], cut = o.knife ? 2700 : 1800;
    if (/shield$/.test(n)) return [o.knife ? 893 : 778, 1];          // two logs each, like a redwood shield
    if (/crossbow/.test(n)) return [2450, 1];                         // 14 at a time, like stringing a bow
    if (/stock$|shaft$|hiking staff$/.test(n)) return [cut, 1];       // one log each, like cutting a bow
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, out = [], im = o.ironman;
    function many(n) { return /s$/.test(n) ? n : /ff$/.test(n) ? n.replace(/ff$/, 'ves') : / \(u\)$/.test(n) ? n.replace(' (u)', 's (u)') : n + 's'; }
    function add(m) { m.group = m.group || g.group(g.items[m.main][0]); m.own = im; out.push(m); }
    g.ammo.forEach(function(a) {
      var dart = a[5] === 'Darts', rate = dart ? o.darts : a[5] === 'Bolts' ? 30000 : 45000;
      add({ n: many(g.items[a[0]][0]), main: a[0], p: 'Ammunition', l: a[1], x: rate * a[2], xa: a[2], e: dart ? 3 : 2, dart: dart, mats: [[a[3], 1], [a[4], 1]], out: a[0] === 4160 ? [] : [[a[0], 1]], need: 0,
        tip: dart ? 'Darts take no game time, so you can click them together while doing something else. Set your own pace above.' : a[0] === 4160 || a[0] === 11875 ? 'Needs Broader Fletching, 300 Slayer points.' : '' });
    });
    g.bows.forEach(function(b) {
      add({ n: many(g.items[b[0]][0]), main: b[0], p: 'Cutting', l: b[3], x: (o.knife ? 2700 : 1800) * b[4], xa: b[4], e: 1, cut: 1, mats: [[b[2], 1]], out: [[b[0], 1]], tip: o.knife ? '' : 'About 49 seconds an inventory. A fletching knife makes this 50% faster.' });
      add({ n: many(g.items[b[1]][0]), main: b[1], p: 'Stringing', l: b[3], x: (o.spool ? 2523 : 2450) * b[5], xa: b[5], e: 2, mats: [[b[0], 1], [1777, 1]], out: [[b[1], 1]] });
    });
    [[1391, 1375, 1787], [22266, 778, 893]].forEach(function(k) {
      var r = g.other.find(function(x) { return x[0] === k[0]; }), n = o.knife ? k[2] : k[1];
      add({ n: many(g.items[k[0]][0]), main: k[0], p: 'Cutting', l: r[1], x: n * r[2], xa: r[2], e: 1, mats: r[3], out: [[k[0], 1]] });
    });
    g.totems.forEach(function(t) {
      var wood = g.items[t[0]][0].replace(' logs', ''), i = o.basket ? 2 : 5;
      add({ n: wood + ' totems', main: t[0], group: 'Totems', p: 'Vale Totems', l: t[1], x: t[i + (o.knife ? 2 : 1)], xa: t[i], count: .2, e: 2, totem: 1, mats: [[t[0], 1]], out: [], tip: 'Five logs a totem: one to build it and four cut into unstrung shortbows to decorate it.' + (o.basket ? '' : ' A log basket lets you do all eight in one loop.') });
    });
    return out;
  }
};
