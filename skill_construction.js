// ============================================================
// skill_construction.js — ProgressScape
// Construction guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// XP per item: RuneLite's skill calculator (BSD 2-Clause) and the OSRS Wiki. Hourly rates: OSRS Wiki (Construction training,
// Ironman Guide/Construction), checked December 2026. Plank ids and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Construction',
  noProfit: 1,     // furniture can't be sold, and ship parts sell for less than they cost
  example: 900018,   // item the calculator opens on: oak larder
  intro: function(r) {
    var f = r.of('fast'), o = r.of('oak'), h = r.of('homes');
    return 'Construction is fast but costs a lot of planks. Quests get you to level ' + r.quest + '. The fastest route builds mostly ' + f.main.join(' and ') + ': about ' + f.hours + ' and ' + f.cost + ' gp at today\'s prices. Oak planks alone take ' + o.hours + ' and cost ' + o.cost + '. Mahogany Homes gives the most XP per plank, at ' + h.hours + ' and ' + h.cost + '.';
  },
  facts: [['Type', 'Artisan'], ['Members only', 'Yes'], ['Fastest XP', function(r) { return r.top('x'); }], ['Cheapest XP now', function(r) { return r.top('c'); }], ['Highest boost', '+8, crystal saw and spicy stew']],
  tints: { 'Planks': '#b99a6b', 'Oak': '#c98f45', 'Teak': '#9c7a3f', 'Mahogany': '#9a4a33', 'Camphor': '#5f8f7a', 'Ironwood': '#6d7488', 'Rosewood': '#a8506e', 'Other': '#9b9284' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"960":["Plank",126,0,13000],"1539":["Steel nails",21,0,13000],"8778":["Oak plank",486,0,13000],"8780":["Teak plank",919,0,13000],"8782":["Mahogany plank",1953,0,13000],"8790":["Bolt of cloth",386,0,13000],"9625":["Crystal saw",0,0,0],"9789":["Construct. cape",0,0,0],"24872":["Carpenter's helmet",0,0,0],"24880":["Amy's saw",0,0,0],"24882":["Plank sack",0,0,0],"25644":["Imcando hammer",0,0,0],"900001":["Crude wooden chair",0,0,0,"Crude wooden chair icon"],"900002":["Wooden bookcase",0,0,0,"Wooden bookcase icon"],"900003":["Wooden chair",0,0,0,"Wooden chair icon"],"900004":["Wooden larder",0,0,0,"Wooden larder icon"],"900005":["Wooden bench",0,0,0,"Wooden bench icon"],"900006":["Wood dining table",0,0,0,"Wood dining table icon"],"900007":["Rocking chair",0,0,0,"Rocking chair icon"],"900008":["Repair bench",0,0,0,"Repair bench icon"],"900009":["Crafting table 1",0,0,0,"Crafting table 1 icon"],"900010":["Oak chair",0,0,0,"Oak chair icon"],"900011":["Oak dining table",0,0,0,"Oak dining table icon"],"900012":["Oak bench",0,0,0,"Oak bench icon"],"900013":["Oak armchair",0,0,0,"Oak armchair icon"],"900014":["Oak drawers",0,0,0,"Oak drawers icon"],"900015":["Oak bookcase",0,0,0,"Oak bookcase icon"],"900016":["Carved oak table",0,0,0,"Carved oak table icon"],"900017":["Carved oak bench",0,0,0,"Carved oak bench icon"],"900018":["Oak larder",0,0,0,"Oak larder icon"],"900019":["Teak armchair",0,0,0,"Teak armchair icon"],"900020":["Teak bench",0,0,0,"Teak dining bench icon"],"900021":["Teak table",0,0,0,"Teak table icon"],"900022":["Oak wardrobe",0,0,0,"Oak wardrobe icon"],"900023":["Mahogany bookcase",0,0,0,"Mahogany bookcase icon"],"900024":["Teak larder",0,0,0,"Teak larder icon"],"900025":["Carved teak bench",0,0,0,"Carved teak bench icon"],"900026":["Carved teak table",0,0,0,"Carved teak table icon"],"900027":["Mounted mythical cape",0,0,0,"Mythical cape"],"900028":["Mahogany armchair",0,0,0,"Mahogany armchair icon"],"900029":["Teak drawers",0,0,0,"Teak drawers icon"],"900030":["Mahogany table",0,0,0,"Mahogany table icon"],"900031":["Mahogany bench",0,0,0,"Mahogany bench icon"],"900032":["Teak wardrobe",0,0,0,"Teak wardrobe icon"],"900033":["Teak garden bench",0,0,0,"Teak garden bench icon"],"900034":["Oak door",0,0,0,"Oak door icon"],"900035":["Mahogany wardrobe",0,0,0,"Mahogany wardrobe icon"],"900036":["Gnome bench",0,0,0,"Gnome bench icon"],"31432":["Camphor plank",2884,0,13000],"31435":["Ironwood plank",4519,0,13000],"31438":["Rosewood plank",6066,0,0],"4819":["Bronze nails",5,0,13000],"4820":["Iron nails",8,0,13000],"4822":["Mithril nails",72,0,13000],"4823":["Adamantite nails",118,0,13000],"4824":["Rune nails",772,0,13000],"31406":["Dragon nails",7930,0,13000],"31964":["Repair kit",84,0,13000],"31967":["Oak repair kit",128,0,13000],"31970":["Teak repair kit",426,0,13000],"31973":["Mahogany repair kit",1164,0,13000],"31976":["Camphor repair kit",1668,0,13000],"31979":["Ironwood repair kit",2010,0,13000],"31982":["Rosewood repair kit",8928,0,13000],"32041":["Wooden hull parts",19,0,100],"32044":["Oak hull parts",589,0,100],"32047":["Teak hull parts",980,0,100],"32050":["Mahogany hull parts",4094,0,100],"32053":["Camphor hull parts",6643,0,100],"32056":["Ironwood hull parts",12130,0,100],"32059":["Rosewood hull parts",13451,0,100],"32062":["Large wooden hull parts",214,0,100],"32065":["Large oak hull parts",2964,0,0],"32068":["Large teak hull parts",6467,0,100],"32071":["Large mahogany hull parts",28427,0,100],"32074":["Large camphor hull parts",43767,0,100],"32077":["Large ironwood hull parts",72940,0,100],"32080":["Large rosewood hull parts",85100,0,100],"31999":["Bronze keel parts",290,0,100],"32002":["Iron keel parts",622,0,100],"32005":["Steel keel parts",1884,0,100],"32008":["Mithril keel parts",1241,0,100],"32011":["Adamant keel parts",7634,0,100],"32014":["Rune keel parts",53508,0,100],"32017":["Dragon keel parts",182978,0,100],"32020":["Large bronze keel parts",2000,0,100],"32023":["Large iron keel parts",4999,0,100],"32026":["Large steel keel parts",15298,0,100],"32029":["Large mithril keel parts",14264,0,100],"32032":["Large adamant keel parts",53464,0,100],"32035":["Large rune keel parts",299798,0,100],"32038":["Large dragon keel parts",356562,0,100],"2349":["Bronze bar",79,0,10000],"2351":["Iron bar",110,0,10000],"2353":["Steel bar",481,0,10000],"2359":["Mithril bar",870,0,10000],"2361":["Adamantite bar",1830,0,10000],"2363":["Runite bar",12108,0,10000],"31996":["Dragon metal sheet",109761,0,64],"1511":["Logs",22,0,15000],"1521":["Oak logs",32,0,15000],"6333":["Teak logs",74,0,13000],"6332":["Mahogany logs",58,0,11000],"32904":["Camphor logs",264,0,0],"32907":["Ironwood logs",112,0,12000],"32910":["Rosewood logs",350,0,12000],"954":["Rope",63,0,250],"1939":["Swamp tar",4,0,13000],"1941":["Swamp paste",15,0,13000],"32889":["Lead bar",1130,0,10000],"32892":["Cupronickel bar",2388,0,10000],"973":["Charcoal",240,0,13000],"590":["Tinderbox",122,0,40],"4842":["Relicym's balm(4)",886,0,2000],"313":["Fishing bait",4,0,8000],"946":["Knife",94,0,40],"556":["Air rune",6,0,50000],"555":["Water rune",6,0,50000],"563":["Law rune",118,0,18000],"31463":["Linen yarn",12,0,13000],"31466":["Hemp yarn",724,0,13000],"31469":["Cotton yarn",716,0,11000],"31959":["Ray barbs",212514,0,15],"31961":["Broken dragon hook",972323,0,0],"32115":["Dragon cannon barrel",265105,0,100],"8788":["Magic stone",990722,0,11000],"31946":["Echo pearl",6386,0,0],"31952":["Swift albatross feather",439844,0,5],"31949":["Bottled storm",1958466,0,15],"1775":["Molten glass",92,0,13000],"31472":["Bolt of linen",514,0,13000],"31475":["Bolt of canvas",1470,0,13000],"31478":["Bolt of cotton",956,0,13000]},
  // [id, level, xp, plank id, planks, room, built an hour (0 = calculator only), bolts of cloth]
  builds: [
    [900001,1,58,960,2,"Parlour",400,0],
    [900002,4,115,960,4,"Parlour",400,0],
    [900003,8,87,960,3,"Parlour",0,0],
    [900004,9,228,960,8,"Kitchen",400,0],
    [900005,10,115,960,4,"Dining room",0,0],
    [900006,10,115,960,4,"Dining room",0,0],
    [900007,14,87,960,3,"Parlour",0,0],
    [900008,15,120,8778,2,"Workshop",400,0],
    [900009,16,240,8778,4,"Workshop",400,0],
    [900010,19,120,8778,2,"Parlour",0,0],
    [900011,22,240,8778,4,"Dining room",400,0],
    [900012,22,240,8778,4,"Dining room",0,0],
    [900013,26,180,8778,3,"Parlour",0,0],
    [900014,27,120,8778,2,"Bedroom",0,0],
    [900015,29,180,8778,3,"Parlour",0,0],
    [900016,31,360,8778,6,"Dining room",400,0],
    [900017,31,240,8778,4,"Dining room",0,0],
    [900018,33,480,8778,8,"Kitchen",1010.4,0],
    [900019,35,180,8780,2,"Parlour",0,0],
    [900020,38,360,8780,4,"Dining room",0,0],
    [900021,38,360,8780,4,"Dining room",0,0],
    [900022,39,180,8778,3,"Bedroom",0,0],
    [900023,40,420,8782,3,"Parlour",0,0],
    [900024,43,750,8780,8,"Kitchen",0,2],
    [900025,44,360,8780,4,"Dining room",0,0],
    [900026,45,600,8780,6,"Dining room",0,4],
    [900027,50,370,8780,3,"Quest hall",1162.2,0],
    [900028,50,280,8782,2,"Parlour",0,0],
    [900029,51,180,8780,2,"Bedroom",0,0],
    [900030,52,840,8782,6,"Dining room",1071.4,0],
    [900031,52,560,8782,4,"Dining room",0,0],
    [900032,63,270,8780,3,"Bedroom",0,0],
    [900033,66,540,8780,6,"Superior garden",1018.5,0],
    [900034,74,600,8778,10,"Dungeon",833.3,0],
    [900035,75,420,8782,3,"Bedroom",0,0],
    [900036,77,840,8782,6,"Superior garden",1309.5,0]
  ],
  // Made at a shipwrights' workbench: [id, level, xp, plank id, planks, nails id, nails, made, times an hour]. Kits also take 5 swamp paste
  // The wiki's 1,200 an hour is batches, not kits: its XP an hour is 1,200 x the XP for one batch
  ship: [
    [31964,1,43.5,960,2,4819,10,2,1200],
    [31967,19,90,8778,2,4820,10,2,1200],
    [31970,30,135,8780,2,1539,10,2,1200],
    [31973,47,210,8782,2,4822,10,2,1200],
    [31976,66,255,31432,2,4823,10,2,1200],
    [31979,80,300,31435,1,4824,10,3,1200],
    [31982,92,330,31438,1,31406,5,3,1200],
    [32041,1,72.5,960,5,0,0,1,1000],
    [32044,8,150,8778,5,0,0,1,1000],
    [32047,23,225,8780,5,0,0,1,1000],
    [32050,41,350,8782,5,0,0,1,1000],
    [32053,53,400,31432,5,0,0,1,1000],
    [32056,75,437.5,31435,5,0,0,1,1000],
    [32059,84,475,31438,5,0,0,1,1000]
  ],
  // The seven tiers, cheapest first, for the boat table
  tier: { n: ['Wooden', 'Oak', 'Teak', 'Mahogany', 'Camphor', 'Ironwood', 'Rosewood'], m: ['Bronze', 'Iron', 'Steel', 'Mithril', 'Adamant', 'Rune', 'Dragon'], plank: [960, 8778, 8780, 8782, 31432, 31435, 31438], nail: [4819, 4820, 1539, 4822, 4823, 4824, 31406], bar: [2349, 2351, 2353, 2359, 2361, 2363, 31996], log: [1511, 1521, 6333, 6332, 32904, 32907, 32910], hull: [[32041, 32044, 32047, 32050, 32053, 32056, 32059], [32062, 32065, 32068, 32071, 32074, 32077, 32080]], keel: [[31999, 32002, 32005, 32008, 32011, 32014, 32017], [32020, 32023, 32026, 32029, 32032, 32035, 32038]], cloth: [31472, 31472, 31475, 31475, 31475, 31478, 31478] },
  // Boat parts by tier: [Sailing levels, Construction levels, xp for a raft, skiff and sloop]
  parts: {
    hull: [[1, 20, 31, 48, 67, 81, 93], [1, 8, 23, 41, 59, 75, 84], [[19, 27, 41, 46, 70, 84, 93], [128, 238, 345, 588, 881, 1771, 2839], [199, 373, 538, 919, 1380, 2779, 4474]]],
    helm: [[1, 17, 38, 55, 72, 87, 96], [1, 14, 30, 47, 59, 81, 86], [[76, 160, 260, 400, 480, 650, 780], [114, 240, 390, 600, 720, 975, 1410], [152, 320, 520, 800, 960, 1300, 1560]]],
    keel: [[15, 22, 39, 54, 66, 85, 97], [1, 17, 32, 50, 62, 78, 87], [null, [100, 200, 311, 511, 761, 1511, 2511], [160, 320, 491, 811, 1211, 2411, 4011]]],
    mast: [[1, 24, 36, 52, 68, 83, 94], [1, 11, 26, 45, 60, 77, 85], [[20, 28, 41, 55, 85, 152, 175], [24, 36, 49, 70, 110, 197, 231], [31, 46, 65, 90, 139, 250, 291]]]
  },
  // Facilities: [name, Sailing, Construction, xp, materials, things that aren't sold]
  facilities: [
    ['Bronze cannon',28,21,157,[[960,4],[4819,16],[2349,8]]],
    ['Iron cannon',35,28,328,[[8778,4],[4820,16],[2351,8]]],
    ['Steel cannon',47,39,526,[[8780,4],[1539,16],[2353,8]]],
    ['Mithril cannon',57,50,816,[[8782,4],[4822,16],[2359,8]]],
    ['Adamant cannon',69,61,986,[[31432,4],[4823,16],[2361,8]]],
    ['Rune cannon',80,76,1359,[[31435,4],[4824,16],[2363,8]]],
    ['Dragon cannon',92,84,1586,[[31438,4],[31406,16],[31996,8],[32115,1]]],
    ['Bronze salvaging hook',15,1,151,[[960,4],[4819,16],[2349,6],[954,1]]],
    ['Iron salvaging hook',21,9,312,[[8778,4],[4820,16],[2351,6],[954,1]]],
    ['Steel salvaging hook',27,18,499,[[8780,4],[1539,16],[2353,6],[954,1],[32889,3]]],
    ['Mithril salvaging hook',44,30,769,[[8782,4],[4822,16],[2359,6],[954,1],[32889,3]]],
    ['Adamant salvaging hook',59,52,919,[[31432,4],[4823,16],[2361,6],[954,1],[32889,3]]],
    ['Rune salvaging hook',74,66,1233,[[31435,4],[4824,16],[2363,6],[954,1],[32889,4],[32892,4]]],
    ['Dragon salvaging hook',86,78,1537,[[31438,4],[31406,16],[31996,6],[954,1],[32892,4],[31961,1]]],
    ['Rope trawling net',56,45,458,[[954,7],[8780,4],[2353,4],[32889,2]]],
    ['Linen trawling net',65,61,783,[[31463,6],[954,1],[8782,4],[2359,4],[32889,2]]],
    ['Hemp trawling net',76,65,1003,[[31466,6],[954,1],[31432,4],[2361,4],[32892,2],[31959,4]]],
    ['Cotton trawling net',84,73,1289,[[31469,6],[954,1],[31435,4],[2363,4],[32892,2],[31959,8]]],
    ['Basic cargo hold',1,1,232,[[960,8],[4819,32]]],
    ['Oak cargo hold',18,11,491,[[8778,8],[4820,32]]],
    ['Teak cargo hold',29,21,738,[[8780,8],[1539,32],[32889,3]]],
    ['Mahogany cargo hold',46,41,1153,[[8782,8],[4822,32],[32889,3]]],
    ['Camphor cargo hold',60,53,1326,[[31432,8],[4823,32],[32889,3]]],
    ['Ironwood cargo hold',80,77,1492,[[31435,8],[4824,32],[32892,3]]],
    ['Rosewood cargo hold',89,84,1634,[[31438,8],[31406,32],[32892,3]]],
    ['Range',16,6,90,[[2353,4],[973,2],[590,1]]],
    ['Keg',33,25,313,[[8778,5],[4820,20]],'barrel stand'],
    ['Anchor',37,29,176,[[2353,8],[32889,6],[954,1]]],
    ['Inoculation station',40,37,765,[[8780,8],[1539,32],[4842,6]]],
    ['Salvaging station',42,34,366,[[8780,4],[1539,16]]],
    ['Ballistic attractor',50,44,2141,[[8782,10],[555,5000],[563,1000],[32889,5],[2353,5]]],
    ['Wind catcher',53,47,741,[[8780,4],[1539,16],[2353,8],[32889,4],[556,10000]],'captured wind mote'],
    ['Teleport focus',55,49,2154,[[8782,8],[4822,32],[32889,4],[8788,1]]],
    ['Chum station',56,45,1522,[[8782,10],[4822,40],[2353,2],[313,1000],[946,1]]],
    ['Bosun\'s workbench',63,54,1003,[[31432,6],[4823,24],[32889,5]]],
    ['Advanced chum station',68,61,1738,[[31432,10],[4823,40],[2353,2],[313,1000],[946,1]]],
    ['Fathom stone',70,62,1652,[[31432,10],[4823,40],[1775,4],[32892,2]]],
    ['Crystal extractor',73,67,3066,[[31435,6],[32892,5],[8788,2]],'heart of Ithell'],
    ['Greater teleport focus',75,69,3582,[[31435,8],[4824,32],[32892,4],[8788,2],[31949,1]]],
    ['Gale catcher',79,70,1517,[[31432,4],[4823,16],[2361,8],[32892,4],[556,25000],[31952,5]],'captured wind mote'],
    ['Chum spreader',82,74,2028,[[31435,10],[4824,40],[32892,5],[313,10000]],'narwhal horn knife'],
    ['Fathom pearl',91,83,2307,[[31438,10],[31406,40],[31996,2],[31946,1]]]
  ],
  // Mahogany Homes: [name, level, plank id, xp an hour, planks an hour, xp an hour with a plank sack, planks an hour with one]. Middle of the wiki's ranges.
  homes: [['Beginner', 1, 960, 42500, 475, 60000, 600], ['Novice', 20, 8778, 87500, 498, 125000, 703], ['Adept', 50, 8780, 140000, 498, 177500, 633], ['Expert', 70, 8782, 197500, 515, 260000, 675]],
  // [progression entry id, xp, Construction level needed, 1 = needs high levels in other skills]
  quests: [[14, 944, 1], [159, 250, 5], [140, 2000, 5], [34, 1000, 10], [491, 2500, 15], [150, 5000, 20], [180, 3200, 26], [238, 800, 27], [255, 2000, 30], [182, 1500, 34], [360, 10000, 35, 1], [256, 5000, 38], [343, 3000, 41, 1], [373, 40000, 70]],
  earlyQuests: 50,
  minStep: .1,   // hours: shorter stretches stay on the previous item
  // Score for "best value" routes: the lowest cost per XP once an hour of your time is given a price. Ironmen just take the fastest.
  value: function(m, S) { return m.g == null ? m.x : (m.g - S.hour) / m.x; },
  routeNote: 'If a new item would only last a few minutes, the route stays on the last one.',
  // Ways to train. money: skip things that are rarely traded. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 8782, iron: 1, s: function(m) { return m.home && m.l > 1 ? null : m.x; } },
    { id: 'value', n: 'Best value', money: 1, pic: 8780, s: function(m, S) { return m.cape ? null : SKILL_GUIDE.value(m, S); } },
    { id: 'cape', n: 'Mythical capes from 50', pic: 900027, iron: 1, s: function(m, S) { return m.cape ? 1e9 : m.l < 50 && !m.home ? m.x : null; } },
    { id: 'oak', n: 'Oak planks only', pic: 8778, iron: 1, s: function(m) { return m.oak ? 1e9 + m.x : m.l < 15 && !m.home ? m.x : null; } },
    { id: 'homes', n: 'Mahogany Homes', pic: 24872, iron: 1, s: function(m) { return m.home ? m.x : null; } },
    { id: 'ship', n: 'Kits and hull parts', pic: 32050, iron: 1, s: function(m) { return m.ship ? m.x : null; } }
  ],
  combos: [
    ['Firemaking', 'Wintertodt', 'Each brazier you fix gives 4 times your Construction level in XP.', [144]],
    ['Fishing', 'Tempoross', 'Fixing masts and totem poles gives 4 times your level too, but less often.', [58]],
    ['Crafting', 'Fishing crane', 'Each repair gives 4 times your level in both Construction and Crafting and costs about 450 gp. Needs 30 in both skills.', []],
    ['Sailing', 'Repair kits and hull parts', 'You can train by making repair kits and hull parts, then use them or sell them for some of the cost back. See Building your boat for every part and what it takes.', []],
    ['Prayer', 'Gilded altar', 'Needs 75 Construction, which can be boosted.', [268]]
  ],
  // [item id, what it does, where from, progression entry id, name if different]
  gear: [
    [9625, 'Invisible +3 Construction for anything that needs a saw. Stacks with tea and stew', 'The Eyes of Glouphrie', 159],
    [24872, '2.5% more Construction XP with all four pieces', 'Carpenter points from Mahogany Homes', 152, "Carpenter's outfit"],
    [24882, 'Holds 28 extra planks. Adds about a third to Mahogany Homes XP an hour', 'Carpenter points from Mahogany Homes', 152],
    [24880, 'A saw you can wield, which frees an inventory slot', 'Carpenter points from Mahogany Homes', 152],
    [25644, 'A hammer you can wield', 'Camdozaal', 0],
    [9789, '+1 Construction, and teleports to your house and every house portal', '99 Construction', 0]
  ],
  ironman: [
    'Start with the quests. Daddy\'s Home gives you a house, 944 XP and a crate of supplies.',
    'Get to 20, then fix every brazier you can at Wintertodt.',
    'Planks cost 100 gp each at the sawmill, oak 250, teak 500 and mahogany 1,500. You also need the logs.',
    'Mahogany Homes gives the most XP per plank, so use it when you\'re short of planks and not time.',
    'After Dragon Slayer II, mounted mythical capes give 123 XP a teak plank instead of 90.'
  ],
  imNote: 'Hours are for building only, not getting the planks.',
  settings: [['hour', 'An hour of my time is worth (gp)', 1000000, { im: 1, num: [0, 50000000] }], ['outfit', "Carpenter's outfit", false], ['sack', 'Plank sack at Mahogany Homes', true], ['butler', 'Pay a servant to fetch planks', true, { im: 1 }],
    ['boat', 'Boat', 'skiff', { at: 'boat', opts: [['raft', 'Raft'], ['skiff', 'Skiff'], ['sloop', 'Sloop']] }], ['part', 'Show', 'all', { at: 'boat', opts: [['all', 'Everything'], ['core', 'Hull, helm, keel and mast'], ['fac', 'Facilities']] }]],
  sources: [['Construction training', 'Construction_training'], ['Construction', 'Construction'], ['Ironman Construction', 'Ironman_Guide/Construction'], ['Mahogany Homes', 'Mahogany_Homes'], ['Repair kits', 'Repair_kit'], ['Hull parts', 'Hull_parts'], ['Boat facilities', 'Ship_facilities']],
  groupLabel: 'Plank', kindLabel: 'Where', makeLabel: 'Build this many',
  methodNote: 'Servant wages are counted at about 52 gp a plank. Rates for anything below 33 are our estimate of 400 an hour, because the wiki doesn\'t give any. Mahogany Homes also uses a few steel bars, which aren\'t counted. Repair kits and hull parts use the wiki\'s busy pace, and what they sell for is taken off the cost.',
  places: ["Shipwrights' workbench", 'Dining room', 'Kitchen', 'Superior garden', 'Dungeon', 'Quest hall', 'Workshop', 'Parlour', 'Mahogany Homes'],
  kinds: ['Bedroom', 'Dining room', 'Dungeon', 'Kitchen', 'Parlour', 'Quest hall', "Shipwrights' workbench", 'Superior garden', 'Workshop'],

  wood: { 960: 'Planks', 8778: 'Oak', 8780: 'Teak', 8782: 'Mahogany', 31432: 'Camphor', 31435: 'Ironwood', 31438: 'Rosewood' },
  shipping: function(n) { var g = this; return g.ship.find(function(b) { return g.items[b[0]][0] === n; }); },
  find: function(n) { var g = this; return g.builds.find(function(b) { return g.items[b[0]][0] === n; }); },
  group: function(n) { var b = this.find(n) || this.shipping(n); return b ? this.wood[b[3]] : /^Oak plank/.test(n) ? 'Oak' : /^Teak/.test(n) ? 'Teak' : /^Mahog/.test(n) ? 'Mahogany' : /^(Camphor|Ironwood|Rosewood) plank/.test(n) ? n.split(' ')[0] : /^Plank$/.test(n) ? 'Planks' : 'Other'; },
  kind: function(n) { var b = this.find(n); return b ? b[5] : this.shipping(n) ? "Shipwrights' workbench" : ''; },
  shape: function(n) { return /plank$/i.test(n) ? 'Log' : 'Parts'; },
  mat: function(b) { var m = [[b[3], b[4]]]; if (b[3] === 960) m.push([1539, b[4] * 2]); if (b[7]) m.push([8790, b[7]]); return m; },

  shipMat: function(b) { return b[5] ? [[b[3], b[4]], [b[5], b[6]], [1941, 5]] : [[b[3], b[4]]]; },
  recipes: function(o) {
    var g = this, k = o.outfit ? 1.025 : 1;
    return g.builds.map(function(b) { var c = /mythical/.test(g.items[b[0]][0]); return { id: b[0], l: b[1], xa: b[2] * k, made: 1, used: 1, mats: g.mat(b), note: c ? 'You also need a mythical cape, which you get back each time. Needs Dragon Slayer II.' : b[3] === 960 ? 'Allows for 2 steel nails a plank, because some bend.' : '' }; })
      .concat(g.ship.map(function(b) { return { id: b[0], l: b[1], xa: b[2] * k, made: b[7], mats: g.shipMat(b), note: b[5] ? 'Makes ' + b[7] + ' at a time. ' + (b[1] === 1 ? 'You can make this one anywhere.' : 'Made at a shipwrights\' workbench.') : 'Made at a shipwrights\' workbench. A skiff hull takes 10. A sloop takes 16 large ones, each made from 5 of these.' }; }));
  },
  // Actions an hour for calculator items with no training method of their own. [rate, 1 if borrowed from something similar]
  pace: function(c, o) {
    if (this.ship.some(function(b) { return b[0] === c.id; })) return 0;
    return c.l < 33 ? [400, 1] : this.builds.some(function(b) { return b[0] === c.id && b[6]; }) ? 0 : [1000, 1];   // 400 is our own estimate; 1,000 is close to what the wiki gives for builds from 33
  },
  // Training methods: see skill_smithing.js for what each field means
  methods: function(o) {
    var g = this, out = [], im = o.ironman, k = o.outfit ? 1.025 : 1;
    function add(m) { m.own = im; m.out = m.out || []; out.push(m); }
    g.builds.forEach(function(b) {
      if (!b[6]) return;
      var nm = g.items[b[0]][0], cape = /mythical/.test(nm), big = b[1] >= 33;
      add({ n: nm === 'Crafting table 1' ? 'Workshop crafting tables' : nm.replace(/bench$/, 'benche') + 's', main: b[0], group: g.wood[b[3]], p: b[5], l: b[1], x: b[6] * b[2] * k, xa: b[2] * k, e: big ? 3 : 2, cape: cape, oak: b[3] === 8778, extra: big && o.butler ? b[4] * 52 : 0, mats: g.mat(b),
        tip: cape ? 'Needs Dragon Slayer II. You get the cape back each time you remove it.' : big ? 'Build and remove, with a demon butler fetching planks from 50. Rates assume good clicking.' : '' });
    });
    g.homes.forEach(function(h) {
      var x = o.sack ? h[5] : h[3], q = o.sack ? h[6] : h[4];
      add({ n: h[0] + ' contracts', main: h[2], group: g.wood[h[2]], p: 'Mahogany Homes', l: h[1], x: x * k, xa: 1, e: 2, home: 1, vague: 1, mats: [[h[2], q / (x * k)]], tip: 'Take contracts from the nearest of the four offices and use teleports between towns.' });
    });
    g.ship.forEach(function(b) {
      var nm = g.items[b[0]][0], kit = !!b[5];
      add({ n: kit ? nm + 's' : nm, main: b[0], group: g.wood[b[3]], p: "Shipwrights' workbench", l: b[1], x: b[8] * b[2] * k, xa: b[2] * k, count: b[7], e: kit ? 2 : 3, ship: 1, need: 73, oak: b[3] === 8778, mats: g.shipMat(b), out: [[b[0], b[7]]],
        tip: 'Needs Pandemonium. ' + (kit ? b[7] + ' kits at a time, 1,200 times an hour at Red Rock, which needs The Red Reef started. Port Khazard\'s workbench is a few steps further from its bank, so expect a little less.' : 'The wiki counts 1,000 an hour at Deepfin Point, which needs 67 Sailing. You can walk to the workbench at Port Khazard.') });
    });
    return out;
  },

  extra: {
    id: 'boat', title: 'Building your boat', noun: 'parts', intro: 'Every boat part and facility gives Construction XP when you build it at the Shipyard. The wiki has no hourly rate for doing this over and over, so it isn\'t in the methods above. Dearer parts give more XP, but most cost far more for each XP than furniture. A few of these need a schematic first.',
    head: [['Part'], ['Sailing', 'r'], ['XP', 'r'], ['Cost', 'r'], ['gp per XP', 'r'], ['Materials']],
    rows: function(o) {
      var g = this, T = g.tier, b = { raft: 0, skiff: 1, sloop: 2 }[o.boat], sail = o.lvl('sailing'), out = [], i;
      function f(n) { return Math.round(n).toLocaleString('en-GB'); }
      function row(n, pic, s, l, x, mats, no) {
        s = Math.max(s, [1, 15, 50][b]);
        var c = mats.reduce(function(a, q) { return a + o.price(q[0]) * q[1]; }, 0);
        out.push({ id: pic, n: n, l: l, no: l > o.level || sail && s > sail, c: [s, f(x), o.ironman ? '' : f(c) + (no ? '+' : ''), o.ironman ? '' : (c / x).toFixed(1), '<div style="min-width:13rem">' + mats.map(function(q) { var n = g.items[q[0]][0].toLowerCase(); return f(q[1]) + ' ' + (q[1] === 1 ? n : n.replace(/^bolt of/, 'bolts of').replace(/(plank|bar|rune|stone|yarn|feather|metal sheet|rope)$/, '$1s').replace(/yarns$/, 'yarn')); }).join(', ') + (no ? ', 1 ' + no : '') + '</div>'] });
      }
      function metal(t, n) { return t < 2 ? [] : [[t < 5 ? 32889 : 32892, n]]; }
      for (i = 0; i < 7; i++) {
        var H = g.parts.hull, E = g.parts.helm, K = g.parts.keel, M = g.parts.mast, w = T.n[i];
        if (o.part === 'all' || o.part === 'core') {
          row(w + ' hull', b ? T.hull[b - 1][i] : T.log[i], H[0][i], H[1][i], H[2][b][i], b ? [[T.hull[b - 1][i], b === 1 ? 10 : 16], [T.nail[i], b * 300], [1939, b === 1 ? 20 : 25]].concat(metal(i, 5)) : [[T.log[i], 10], [954, 6], [1939, 10]].concat(metal(i, 5)));
          row(T.m[i] + ' helm', T.bar[i], E[0][i], E[1][i], E[2][b][i], [[T.plank[i], 2 + b], [T.bar[i], 4 + b * 2]]);
          if (b) row(T.m[i] + ' keel', T.keel[b - 1][i], K[0][i], K[1][i], K[2][b][i], [[T.keel[b - 1][i], b === 1 ? 10 : 16]].concat(metal(i, 5)));
          row(w + ' mast and sails', T.log[i], M[0][i], M[1][i], M[2][b][i], [[T.log[i], 5 + b * 5], [T.nail[i], 20 + b * 20], [T.cloth[i], b === 2 ? 10 : 5]]);
        }
      }
      if (o.part !== 'core') g.facilities.forEach(function(q) { row(q[0], q[4][0][0], q[1], q[2], q[3], q[4], q[5]); });
      return out.sort(function(a, c) { return a.l - c.l; });
    }
  }
};
