// ============================================================
// skill_smithing.js — ProgressScape
// Smithing guide data. The page is drawn by skill_guide.js, which every skill guide shares.
// Levels, XP and hourly rates: OSRS Wiki (Smithing, Pay-to-play Smithing training, Ironman Guide/Smithing),
// checked December 2026. Item ids, alch values and buy limits come from bank_data.js.
// ============================================================
var SKILL_GUIDE = {
  skill: 'Smithing',
  example: 2,   // item the calculator opens on: steel cannonballs
  // r: worked out from live prices. The fastest route's quest level, hours and cost, of(route id) for any other route, top('x' or 'g') for the best method
  intro: function(r) {
var p = r.of('gp');
    return 'Smithing is smelting ore into bars and hammering bars into gear. Most mains quest to level ' + r.quest + ', then smelt gold at the Blast Furnace to 99. At today\'s prices that takes about ' + r.hours + ' and costs ' + r.cost + ' gp. The best-paid route right now is mostly ' + p.main.join(', then ') + '. That takes ' + p.hours + ' and ' + p.word + ' ' + p.cost + '.';
  },
  facts: [['Type', 'Artisan'], ['Members only', 'No'], ['Fastest XP', function(r) { return r.top('x'); }], ['Best gp now', function(r) { return r.top('real'); }], ['Least clicking', 'Cannonballs']],
  // Colours for metals, used on tiles, the route bar and the filters
  tints: { Bronze: '#a8703f', Iron: '#8b8580', Steel: '#a3abb0', Mithril: '#6470bd', Adamant: '#56895e', Rune: '#4b9fb5', Gold: '#d6a92e', Other: '#9a86a5' },
  // Item id: [name, fallback price, high alch, GE buy limit per 4 hours, picture if it isn't the name]. Live prices replace the fallback.
  items: {"2":["Steel cannonball",230,3,11000],"39":["Bronze arrowtips",4,1,10000],"40":["Iron arrowtips",10,1,10000],"41":["Steel arrowtips",30,3,10000],"42":["Mithril arrowtips",54,9,10000],"43":["Adamant arrowtips",93,24,10000],"44":["Rune arrowtips",266,120,10000],"436":["Copper ore",24,1,13000],"438":["Tin ore",24,1,13000],"440":["Iron ore",60,10,13000],"442":["Silver ore",54,45,13000],"444":["Gold ore",124,90,30000],"447":["Mithril ore",125,97,13000],"449":["Adamantite ore",603,240,4500],"451":["Runite ore",10184,1920,4500],"453":["Coal",146,27,13000],"561":["Nature rune",137,108,18000],"819":["Bronze dart tip",47,1,13000],"820":["Iron dart tip",46,1,13000],"821":["Steel dart tip",77,3,13000],"822":["Mithril dart tip",102,7,20000],"823":["Adamant dart tip",180,21,20000],"824":["Rune dart tip",1176,105,11000],"863":["Iron knife",38,1,7000],"864":["Bronze knife",40,1,7000],"865":["Steel knife",47,6,7000],"866":["Mithril knife",92,16,7000],"867":["Adamant knife",334,39,11000],"868":["Rune knife",82,100,11000],"1067":["Iron platelegs",124,168,125],"1069":["Steel platelegs",394,600,125],"1071":["Mithril platelegs",1153,1560,125],"1073":["Adamant platelegs",3505,3840,125],"1075":["Bronze platelegs",102,48,125],"1079":["Rune platelegs",37814,38400,70],"1081":["Iron plateskirt",54,168,125],"1083":["Steel plateskirt",378,600,125],"1085":["Mithril plateskirt",1134,1560,125],"1087":["Bronze plateskirt",51,48,125],"1091":["Adamant plateskirt",3711,3840,125],"1093":["Rune plateskirt",37707,38400,70],"1101":["Iron chainbody",134,126,125],"1103":["Bronze chainbody",144,36,125],"1105":["Steel chainbody",279,450,125],"1109":["Mithril chainbody",982,1170,125],"1111":["Adamant chainbody",2656,2880,125],"1113":["Rune chainbody",29514,30000,70],"1115":["Iron platebody",60,336,125],"1117":["Bronze platebody",98,96,125],"1119":["Steel platebody",893,1200,125],"1121":["Mithril platebody",2520,3120,125],"1123":["Adamant platebody",9296,9984,125],"1127":["Rune platebody",38549,39000,70],"1137":["Iron med helm",60,50,125],"1139":["Bronze med helm",72,14,125],"1141":["Steel med helm",394,180,125],"1143":["Mithril med helm",248,468,125],"1145":["Adamant med helm",858,1152,125],"1147":["Rune med helm",11035,11520,70],"1153":["Iron full helm",126,92,125],"1155":["Bronze full helm",110,26,125],"1157":["Steel full helm",124,330,125],"1159":["Mithril full helm",634,858,125],"1161":["Adamant full helm",1603,2112,125],"1163":["Rune full helm",20373,21120,70],"1173":["Bronze sq shield",62,28,125],"1175":["Iron sq shield",22,100,125],"1177":["Steel sq shield",183,360,125],"1181":["Mithril sq shield",632,936,125],"1183":["Adamant sq shield",767,2304,125],"1185":["Rune sq shield",22387,23040,70],"1189":["Bronze kiteshield",254,40,125],"1191":["Iron kiteshield",89,142,125],"1193":["Steel kiteshield",266,510,125],"1197":["Mithril kiteshield",1054,1326,125],"1199":["Adamant kiteshield",2866,3264,125],"1201":["Rune kiteshield",32122,32640,70],"1203":["Iron dagger",86,21,125],"1205":["Bronze dagger",63,6,125],"1207":["Steel dagger",60,75,125],"1209":["Mithril dagger",128,195,125],"1211":["Adamant dagger",322,480,125],"1213":["Rune dagger",4263,4800,70],"1291":["Bronze longsword",88,24,125],"1293":["Iron longsword",90,84,125],"1295":["Steel longsword",162,300,125],"1299":["Mithril longsword",466,780,125],"1301":["Adamant longsword",1412,1920,125],"1303":["Rune longsword",18321,19200,70],"1307":["Bronze 2h sword",81,48,125],"1309":["Iron 2h sword",112,168,125],"1311":["Steel 2h sword",328,600,125],"1315":["Mithril 2h sword",1154,1560,125],"1317":["Adamant 2h sword",3284,3840,125],"1319":["Rune 2h sword",37660,38400,70],"1321":["Bronze scimitar",96,19,125],"1323":["Iron scimitar",202,67,125],"1325":["Steel scimitar",104,240,125],"1329":["Mithril scimitar",406,624,125],"1331":["Adamant scimitar",1358,1536,125],"1333":["Rune scimitar",14672,15360,70],"1335":["Iron warhammer",38,103,125],"1337":["Bronze warhammer",78,28,125],"1339":["Steel warhammer",154,384,125],"1343":["Mithril warhammer",973,996,125],"1345":["Adamant warhammer",2217,2472,125],"1347":["Rune warhammer",24380,24900,70],"1349":["Iron axe",124,33,40],"1351":["Bronze axe",153,9,40],"1353":["Steel axe",208,120,40],"1355":["Mithril axe",182,312,40],"1357":["Adamant axe",532,768,40],"1359":["Rune axe",6972,7680,40],"1363":["Iron battleaxe",46,109,125],"1365":["Steel battleaxe",186,390,125],"1369":["Mithril battleaxe",848,1014,125],"1371":["Adamant battleaxe",2418,2496,125],"1373":["Rune battleaxe",24902,24960,70],"1375":["Bronze battleaxe",133,31,125],"1420":["Iron mace",32,37,125],"1422":["Bronze mace",65,10,125],"1424":["Steel mace",22,135,125],"1428":["Mithril mace",108,351,125],"1430":["Adamant mace",516,864,125],"1432":["Rune mace",7894,8640,70],"1539":["Steel nails",20,1,13000],"2349":["Bronze bar",83,4,10000],"2351":["Iron bar",111,16,10000],"2353":["Steel bar",466,60,10000],"2355":["Silver bar",119,90,10000],"2357":["Gold bar",96,180,10000],"2359":["Mithril bar",844,180,10000],"2361":["Adamantite bar",1804,384,10000],"2363":["Runite bar",12128,3000,10000],"3095":["Bronze claws",630,9,125],"3096":["Iron claws",206,30,125],"3097":["Steel claws",282,105,125],"3099":["Mithril claws",1788,285,125],"3100":["Adamant claws",2714,720,125],"3101":["Rune claws",7305,7200,70],"4819":["Bronze nails",5,1,13000],"4820":["Iron nails",8,2,13000],"4822":["Mithril nails",60,10,13000],"4823":["Adamantite nails",120,27,13000],"4824":["Rune nails",780,132,13000],"9375":["Bronze bolts (unf)",14,1,13000,"Bronze bolts (unf) 1"],"9377":["Iron bolts (unf)",16,1,13000,"Iron bolts (unf) 1"],"9378":["Steel bolts (unf)",56,1,13000,"Steel bolts (unf) 1"],"9379":["Mithril bolts (unf)",81,1,13000,"Mithril bolts (unf) 1"],"9381":["Runite bolts (unf)",90,1,13000,"Runite bolts (unf) 1"],"9420":["Bronze limbs",16,12,10000],"9423":["Iron limbs",111,42,10000],"9425":["Steel limbs",194,150,10000],"9427":["Mithril limbs",446,390,10000],"9429":["Adamantite limbs",1574,960,10000],"9431":["Runite limbs",9355,9600,10000],"12625":["Stamina potion(4)",2336,240,2000],"19570":["Bronze javelin tips",18,15,10000,"Bronze javelin tips 1"],"19572":["Iron javelin tips",40,21,10000,"Iron javelin tips 1"],"19574":["Steel javelin tips",692,54,10000,"Steel javelin tips 1"],"19576":["Mithril javelin tips",190,99,10000,"Mithril javelin tips 1"],"19578":["Adamant javelin tips",270,264,10000,"Adamant javelin tips 1"],"19580":["Rune javelin tips",524,810,10000,"Rune javelin tips 1"],"31716":["Lead ore",372,21,0],"31719":["Nickel ore",1745,240,0],"31906":["Bronze cannonball",8,1,11000],"31908":["Iron cannonball",14,2,11000],"31910":["Mithril cannonball",108,36,11000],"31912":["Adamant cannonball",172,108,11000],"32889":["Lead bar",1048,16,10000],"32892":["Cupronickel bar",2661,16,10000],"1277":["Bronze sword",33,15,125,"Bronze shortsword"],"1279":["Iron sword",64,54,125,"Iron shortsword"],"1281":["Steel sword",260,195,125,"Steel shortsword"],"1285":["Mithril sword",295,507,125,"Mithril shortsword"],"1287":["Adamant sword",935,1248,125,"Adamant shortsword"],"1289":["Rune sword",12275,12480,125,"Rune shortsword"],"9380":["Adamant bolts (unf)",154,0,13000,"Adamant bolts(unf) 1"],"776":["Goldsmith gauntlets",0,0,0],"995":["Coins",1,0,0,"Coins 10000"],"1580":["Ice gloves",0,3,0],"1913":["Dwarven stout",82,1,2000],"9795":["Smithing cape",0,59400,0],"12019":["Coal bag",0,60,0],"27012":["Double ammo mould",0,3,0],"27014":["Kovac's grog",61817,3,0],"27021":["Colossal blade",0,0,0],"27023":["Smiths tunic",0,228,0]},
  // Anvil: [item id, level, bars, made, xp, bar id]
  smith: [
    [1277,4,1,1,12.5,2349],
    [1279,19,1,1,25,2351],
    [1281,34,1,1,37.5,2353],
    [1285,54,1,1,50,2359],
    [1287,74,1,1,62.5,2361],
    [1289,89,1,1,75,2363],
    [9380,73,1,10,62.5,2361],
    [1205,1,1,1,12.5,2349],
    [1351,1,1,1,12.5,2349],
    [1422,2,1,1,12.5,2349],
    [1139,3,1,1,12.5,2349],
    [9375,3,1,10,12.5,2349],
    [819,4,1,10,12.5,2349],
    [4819,4,1,15,12.5,2349],
    [1321,5,2,1,25,2349],
    [39,5,1,15,12.5,2349],
    [9420,6,1,1,12.5,2349],
    [1291,6,2,1,25,2349],
    [19570,6,1,5,12.5,2349],
    [1155,7,2,1,25,2349],
    [864,7,1,5,12.5,2349],
    [1173,8,2,1,25,2349],
    [1337,9,3,1,37.5,2349],
    [1375,10,3,1,37.5,2349],
    [1103,11,3,1,37.5,2349],
    [1189,12,3,1,37.5,2349],
    [3095,13,2,1,25,2349],
    [1307,14,3,1,37.5,2349],
    [1075,16,3,1,37.5,2349],
    [1087,16,3,1,37.5,2349],
    [1117,18,5,1,62.5,2349],
    [1203,15,1,1,25,2351],
    [1349,16,1,1,25,2351],
    [1420,17,1,1,25,2351],
    [1137,18,1,1,25,2351],
    [9377,18,1,10,25,2351],
    [820,19,1,10,25,2351],
    [4820,19,1,15,25,2351],
    [1323,20,2,1,50,2351],
    [40,20,1,15,25,2351],
    [9423,23,1,1,25,2351],
    [1293,21,2,1,50,2351],
    [19572,21,1,5,25,2351],
    [1153,22,2,1,50,2351],
    [863,22,1,5,25,2351],
    [1175,23,2,1,50,2351],
    [1335,24,3,1,75,2351],
    [1363,25,3,1,75,2351],
    [1101,26,3,1,75,2351],
    [1191,27,3,1,75,2351],
    [3096,28,2,1,50,2351],
    [1309,29,3,1,75,2351],
    [1067,31,3,1,75,2351],
    [1081,31,3,1,75,2351],
    [1115,33,5,1,125,2351],
    [1207,30,1,1,37.5,2353],
    [1353,31,1,1,37.5,2353],
    [1424,32,1,1,37.5,2353],
    [1141,33,1,1,37.5,2353],
    [9378,33,1,10,37.5,2353],
    [821,34,1,10,37.5,2353],
    [1539,34,1,15,37.5,2353],
    [1325,35,2,1,75,2353],
    [41,35,1,15,37.5,2353],
    [9425,36,1,1,37.5,2353],
    [1295,36,2,1,75,2353],
    [19574,36,1,5,37.5,2353],
    [1157,37,2,1,75,2353],
    [865,37,1,5,37.5,2353],
    [1177,38,2,1,75,2353],
    [1339,39,3,1,112.5,2353],
    [1365,40,3,1,112.5,2353],
    [1105,41,3,1,112.5,2353],
    [1193,42,3,1,112.5,2353],
    [3097,43,2,1,75,2353],
    [1311,44,3,1,112.5,2353],
    [1069,46,3,1,112.5,2353],
    [1083,46,3,1,112.5,2353],
    [1119,48,5,1,187.5,2353],
    [1209,50,1,1,50,2359],
    [1355,51,1,1,50,2359],
    [1428,52,1,1,50,2359],
    [1143,53,1,1,50,2359],
    [9379,53,1,10,50,2359],
    [822,54,1,10,50,2359],
    [4822,54,1,15,50,2359],
    [1329,55,2,1,100,2359],
    [42,55,1,15,50,2359],
    [9427,56,1,1,50,2359],
    [1299,56,2,1,100,2359],
    [19576,56,1,5,50,2359],
    [1159,57,2,1,100,2359],
    [866,57,1,5,50,2359],
    [1181,58,2,1,100,2359],
    [1343,59,3,1,150,2359],
    [1369,60,3,1,150,2359],
    [1109,61,3,1,150,2359],
    [1197,62,3,1,150,2359],
    [3099,63,2,1,100,2359],
    [1315,64,3,1,150,2359],
    [1071,66,3,1,150,2359],
    [1085,66,3,1,150,2359],
    [1121,68,5,1,250,2359],
    [1211,70,1,1,62.5,2361],
    [1357,71,1,1,62.5,2361],
    [1430,72,1,1,62.5,2361],
    [1145,73,1,1,62.5,2361],
    [823,74,1,10,62.5,2361],
    [4823,74,1,15,62.5,2361],
    [1331,75,2,1,125,2361],
    [43,75,1,15,62.5,2361],
    [9429,76,1,1,62.5,2361],
    [1301,76,2,1,125,2361],
    [19578,76,1,5,62.5,2361],
    [1161,77,2,1,125,2361],
    [867,77,1,5,62.5,2361],
    [1183,78,2,1,125,2361],
    [1345,79,3,1,187.5,2361],
    [1371,80,3,1,187.5,2361],
    [1111,81,3,1,187.5,2361],
    [1199,82,3,1,187.5,2361],
    [3100,83,2,1,125,2361],
    [1317,84,3,1,187.5,2361],
    [1073,86,3,1,187.5,2361],
    [1091,86,3,1,187.5,2361],
    [1123,88,5,1,312.5,2361],
    [1213,85,1,1,75,2363],
    [1359,86,1,1,75,2363],
    [1432,87,1,1,75,2363],
    [1147,88,1,1,75,2363],
    [9381,88,1,10,75,2363],
    [824,89,1,10,75,2363],
    [4824,89,1,15,75,2363],
    [1333,90,2,1,150,2363],
    [44,90,1,15,75,2363],
    [9431,91,1,1,75,2363],
    [1303,91,2,1,150,2363],
    [19580,91,1,5,75,2363],
    [1163,92,2,1,150,2363],
    [868,92,1,5,75,2363],
    [1185,93,2,1,150,2363],
    [1347,94,3,1,225,2363],
    [1373,95,3,1,225,2363],
    [1113,96,3,1,225,2363],
    [1201,97,3,1,225,2363],
    [3101,98,2,1,150,2363],
    [1319,99,3,1,225,2363],
    [1079,99,3,1,225,2363],
    [1093,99,3,1,225,2363],
    [1127,99,5,1,375,2363]
  ],
  // Cannonballs, at a furnace: same columns
  balls: [
    [31906,5,1,4,9,2349],
    [31908,20,1,4,17,2351],
    [2,35,1,4,25.6,2353],
    [31910,55,1,4,34,2359],
    [31912,75,1,4,42.4,2361]
  ],
  // Smelting: [bar id, level, xp, ores, ores at the Blast Furnace, Blast Furnace bars per hour]
  smelt: [
    [2349,1,6.2,[[436,1],[438,1]],null,0],
    [2351,15,12.5,[[440,1]],[[440,1]],6000],
    [2355,20,13.7,[[442,1]],null,0],
    [32889,25,15.5,[[31716,2]],null,0],
    [2353,30,17.5,[[440,1],[453,2]],[[440,1],[453,1]],5400],
    [2357,40,22.5,[[444,1]],[[444,1]],0],
    [2359,50,30,[[447,1],[453,4]],[[447,1],[453,2]],3600],
    [2361,70,37.5,[[449,1],[453,6]],[[449,1],[453,3]],2700],
    [32892,74,42,[[31719,1],[436,2]],null,0],
    [2363,85,50,[[451,1],[453,8]],[[451,1],[453,4]],2160]
  ],
  // Giants' Foundry: [alloy, level, swords per hour, xp per hour, bar ids (14 of each per sword), ironman xp per hour with default moulds]
  foundry: [
    ['Bronze and iron', 15, 16, 97920, [2349, 2351], 56290],
    ['Iron and steel', 30, 16, 133920, [2351, 2353], 0],
    ['Steel and mithril', 50, 14, 164640, [2353, 2359], 116980],
    ['Mithril and adamantite', 70, 12, 198000, [2359, 2361], 145860],
    ['Adamantite and runite', 85, 11, 253110, [2361, 2363], 172520]
  ],
  // [progression entry id, xp, Smithing level needed]. Other requirements are read from data.js.
  quests: [[21, 12725, 1], [109, 2500, 1], [197, 2257, 1], [154, 1000, 1], [164, 500, 1], [27, 6000, 15], [52, 5000, 20], [85, 7500, 30], [256, 5000, 35], [177, 5000, 50], [193, 7000, 50], [331, 15000, 55], [332, 6500, 65], [373, 40000, 70], [352, 80000, 70]],
  earlyQuests: 50,   // quests below this level are counted by default
  // Ways to train. money: skip things that are hard to sell. s: the method with the highest score wins at each level; methods it returns null for are skipped.
  routes: [
    { id: 'fast', n: 'Fastest', pic: 2357, s: function(m) { return m.x; }, iron: 1 },
    { id: 'foundry', n: "Giants' Foundry", pic: 27021, s: function(m) { return m.p === "Giants' Foundry" ? (m.group === 'Rune' ? null : 1e9 + m.x) : m.l < 15 && m.p === 'Anvil' ? m.x : null; }, iron: 1 },
    { id: 'gp', money: 1, n: 'Most profit', pic: 2363, s: function(m) { return m.real; } },
    { id: 'afk', n: 'Cannonballs', pic: 2, s: function(m) { return m.main === 2 ? 1e9 : m.l < 35 ? m.x : null; }, iron: 1 }
  ],
  combos: [
    ['Magic', 'High alch', 'Rune and adamant armour often alchs for more than it sells for. Each cast gives 65 Magic XP. Turn on "Alch when it pays more" in the methods filters to compare.', []],
    ['Magic', 'Superheat Item', 'Needs 43 Magic. Smelts without a furnace, never ruins iron ore, and gives 53 Magic XP a bar as well as the Smithing XP.', []],
    ['Mining', 'Coal bag', 'Bought with golden nuggets from the Motherlode Mine. Get it before smelting steel or anything above it.', []],
    ['Fletching', 'Dart tips', 'One bar makes 10 tips. You need to finish', [22]],
    ['Crafting', 'Gold bars', 'The gold route leaves you with every bar you smelt. Sell them, or keep them for jewellery.', []],
    ['Sailing', 'Keel parts', 'Boat hulls need keel parts, five bars each.', []]
  ],
  // [item id, what it does, where from, progression entry id]
  gear: [
    [776, 'Gold bars give 56.2 XP instead of 22.5', 'Family Crest, needs 40 Smithing', 217],
    [1580, 'Collect Blast Furnace bars without cooling them', 'Drop from the Ice Queen, needs 50 Mining', 0],
    [12019, 'Holds 27 coal', 'Motherlode Mine shop', 222],
    [27023, 'Each piece has a 20% chance to save a tick at the anvil. The full set always does', "Giants' Foundry shop", 223, "Smiths' Uniform"],
    [27012, 'Makes 8 cannonballs at a time instead of 4', "Giants' Foundry shop", 223],
    [1913, '+1 Smithing boost', 'Grand Exchange', 0],
    [27014, '+4 Smithing boost', "Giants' Foundry shop", 223],
    [9795, 'Acts as goldsmith gauntlets. Coal bag holds 36', '99 Smithing', 0]
  ],
  ironman: [
    'Gold ore comes from Ordan, who stands next to the Blast Furnace. With goldsmith gauntlets it works out at about 230,000 XP an hour and 4 gp per XP. His price climbs as you buy, so hop worlds.',
    "The Giants' Foundry takes weapons and armour as well as bars, so you can feed it from shops.",
    'Iron dart tips from level 19 cover early Fletching.',
    'Steel is worth saving for cannonballs.'
  ],
  settings: [['gaunt', 'Goldsmith gauntlets', true, { im: 1 }], ['uniform', "Full Smiths' Uniform", false, { im: 1 }], ['mould', 'Double ammo mould', true],
    ['alch', 'Alch when it pays more', false, { im: 1, at: 'methods' }], ['bank', 'Anvil bank trip, ticks', 11, { im: 1, at: 'methods', num: [5, 60] }]],
  sources: [['Smithing', 'Smithing'], ['Smithing training', 'Pay-to-play_Smithing_training'], ['Ironman Smithing', 'Ironman_Guide/Smithing'], ['Scrambled!', 'Scrambled!']],

  // What a thing is, for the filters and colours
  group: function(n) { var m = /^(Bronze|Iron|Steel|Mithril|Adamant|Rune|Runite|Gold)/.exec(n); return !m ? 'Other' : m[1] === 'Runite' ? 'Rune' : m[1]; },
  kind: function(n) { return / bar$/.test(n) ? 'Bars' : /cannonball|dart|arrowtips|bolts|javelin|knife/.test(n) ? 'Ammo' : /nails|limbs/.test(n) ? 'Parts' : /helm|shield|chainbody|plate/.test(n) ? 'Armour' : 'Weapons'; },
  shape: function(n) { return / ore$|^Coal$/.test(n) ? 'Ore' : this.kind(n); },
  groupLabel: 'Metal', kindLabel: 'Type', f2p: 1, methodNote: 'The most profit route allows for buy limits, by spreading each method\'s profit over the hours you can keep it going. Time spent alching isn\'t counted.',
  kinds: ['Bars', 'Ammo', 'Weapons', 'Armour', 'Parts'],
  places: ['Blast Furnace', "Giants' Foundry", 'Anvil', 'Furnace'],

  // Everything the calculator can make. mats and made are for one action.
  recipes: function(o) {
    var g = this, out = [];
    g.smith.forEach(function(r) { out.push({ id: r[0], l: r[1], xa: r[4], made: r[3], mats: [[r[5], r[2]]], alch: 1 }); });
    g.balls.forEach(function(r) { out.push({ id: r[0], l: r[1], xa: r[4], made: 4, mats: [[r[5], 1]] }); });
    g.smelt.forEach(function(r) {
      var iron = r[0] === 2351;
      out.push({ id: r[0], l: r[1], xa: r[0] === 2357 && o.gaunt ? 56.2 : r[2], made: 1, mats: r[4] || r[3], note: r[4] && r[0] !== 2357 ? (iron ? 'At the Blast Furnace, where iron never fails. An ordinary furnace ruins about half the ore.' : 'At the Blast Furnace, which uses half the coal of an ordinary furnace.') : '' });
    });
    return out;
  },
  // Actions an hour for calculator items with no training method of their own. [rate, 1 if borrowed from something similar]
  pace: function(c, o) {
    var g = this, r = g.smith.find(function(x) { return x[0] === c.id; }), n = r && Math.floor(27 / r[2]);
    if (r) return [6000 / (n * (o.uniform ? 4 : 5) + o.bank) * n, 0];
    return { 2349: [800, 0], 2355: [980, 0], 32889: [800, 1], 32892: [675, 1] }[c.id];   // ordinary furnace. Bronze and silver are the wiki's
  },
  // Training methods. x: XP an hour, xa: XP per action, mats and out: per action, fee: gp an hour, stam: stamina potions an hour,
  // e: effort 1 to 3, need: quest entry id, gx: fixed gp per XP, own: supplies are your own
  methods: function(o) {
    var g = this, out = [], im = o.ironman;
    function add(m) { m.group = m.group || g.group(m.n); out.push(m); }
    add({ n: 'Gold bars', main: 2357, p: 'Blast Furnace', l: 40, x: im ? 230000 : o.gaunt ? 380000 : 164000, xa: o.gaunt || im ? 56.2 : 22.5, e: 3, mats: [[444, 1]], out: [[2357, 1]], fee: 72000, stam: 10, gx: im ? -4 : null,
      tip: o.gaunt || im ? 'Smelt in goldsmith gauntlets, collect in ice gloves.' : 'Goldsmith gauntlets from Family Crest would more than double this.' });
    g.foundry.forEach(function(f) {
      var x = im ? f[5] : f[3]; if (!x) return;
      add({ n: f[0] + ' swords', main: 27021, group: g.group(g.items[f[4][1]][0]), p: "Giants' Foundry", l: f[1], x: x, xa: f[3] / f[2], e: 2, mats: f[4].map(function(b) { return [b, 14]; }), out: [], coins: 2 * f[3] / f[2], need: 27, own: im, tip: '14 bars of each metal per sword. Kovac pays you in coins.' });
    });
    if (!im) g.smelt.forEach(function(s) {
      if (s[5]) add({ n: g.items[s[0]][0] + 's', main: s[0], p: 'Blast Furnace', l: s[1], x: s[5] * s[2], xa: s[2], e: 3, mats: s[4], out: [[s[0], 1]], fee: 72000, stam: 9, tip: s[0] === 2351 ? '' : 'Bring a coal bag and ice gloves.' });
    });
    g.smith.forEach(function(r) {
      var nm = g.items[r[0]][0], n = Math.floor(27 / r[2]);
      if (im ? r[0] !== 1115 : !/(platebody|warhammer|platelegs|2h sword|dart tip|nails|scimitar|dagger)$/.test(nm)) return;
      var acts = 6000 / (n * (o.uniform ? 4 : 5) + o.bank) * n;   // anvil items an hour: 27 bars a trip, 5 ticks an item
      add({ n: nm.replace(/platebody$/, 'platebodies') + (/(y|s)$/.test(nm) ? '' : 's'), main: r[0], p: 'Anvil', l: r[1], x: acts * r[4], xa: r[4], e: r[2] === 1 ? 1 : 2, mats: [[r[5], r[2]]], out: [[r[0], r[3]]], f2p: !/dart/.test(nm), alch: 1, need: /dart/.test(nm) ? 22 : 0, own: im });
    });
    g.balls.forEach(function(r) {
      if (im && r[0] !== 2) return;
      var b = o.mould ? 1080 : 540;
      add({ n: g.items[r[0]][0] + 's', main: r[0], p: 'Furnace', l: r[1], x: b * r[4], xa: r[4], e: 1, mats: [[r[5], 1]], out: [[r[0], 4]], own: im, tip: 'A full inventory runs for ' + (o.mould ? 80 : 160) + ' seconds without a click.' });
    });
    return out;
  }
};
