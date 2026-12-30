// ============================================================
// skill_guide.js — ProgressScape
// Draws a skill guide page from SKILL_GUIDE (skill_<name>.js): the route, prices, tables and calculator.
// Reads the player's levels, XP, ticks and Ironman setting. Saves only its own settings, in 'ps_skill_guide'.
// ============================================================
(function() {
  var G = SKILL_GUIDE, KEY = G.skill.toLowerCase(), root = document.getElementById('sg'), XP = PS_XP_TABLE;
  var EFF = ['', 'Low', 'Medium', 'High'], WIKI = 'https://oldschool.runescape.wiki/';
  var S = { cur: 0, goal: 99, route: G.routes[0].id, quests: true, pickq: {}, open: {}, sort: 'x', dir: -1,
    mq: '', mp: '', mm: '', me: '', mlv: false, mgp: false, mf: false, mbest: true, item: G.example, by: 'n', qty: 1000, cq: '', cm: '', ck: '', cgp: false };
  G.settings.forEach(function(s) { S[s[0]] = s[2]; });
  var saved = {}; try { saved = JSON.parse(localStorage.getItem('ps_skill_guide') || '{}') || {}; } catch (e) {}
  if (saved[KEY]) Object.keys(saved[KEY]).forEach(function(k) { if (k in S && typeof saved[KEY][k] === typeof S[k]) S[k] = saved[KEY][k]; });
  // skill-melee.html#strength opens with Strength picked
  function fromHash() { var h = location.hash.slice(1).toLowerCase(); return G.questsBy && Object.keys(G.questsBy).filter(function(n) { return n.toLowerCase() === h; })[0]; }
  if (fromHash()) S.sk = fromHash();
  if (G.questsBy) G.quests = G.questsBy[S.sk];
  S.cur = 0; S.mq = S.cq = '';   // start from the player's own level, with empty search boxes

  // A guide can cover several skills: G.questsBy holds each one's quests, and the setting 'sk' says which is being trained
  function skill() { return G.questsBy ? S.sk : G.skill; }
  function key() { return skill().toLowerCase(); }
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function(c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function save() { saved[KEY] = S; try { localStorage.setItem('ps_skill_guide', JSON.stringify(saved)); } catch (e) {} }
  function num(n) { return Math.round(n).toLocaleString('en-GB'); }
  function gp(n) { var a = Math.abs(n), t = a >= 1e9 ? (a / 1e9).toFixed(2) + 'B' : a >= 1e6 ? (a / 1e6).toFixed(1) + 'M' : a >= 1e4 ? Math.round(a / 1e3) + 'k' : num(a); return (n < 0 ? '−' : '') + t; }
  function money(n) { return '<span class="' + (n < 0 ? 'neg' : 'pos') + '">' + (n > 0 ? '+' : '') + gp(n) + '</span>'; }
  // Lower-case first letter, unless it is a proper name like Pyramid Plunder
  function low(s) { return G.proper || /^\S+ (of )?[A-Z]|^\w+-[A-Z]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1); }
  // Plural of an item name in a list of materials
  function plural(n, name) { return n === 1 ? name : name.replace(/^(jug|vial|bucket) of/i, '$1s of').replace(/(plank|rune|firelighter|head|feather|numulite|net|lure|kit|tail|sapling|seed|spore|coconut|pineapple|watermelon|spine|root|necklace|talisman|tiara|catalyst|dart|arrow|chinchompa|cannonball|amulet|bracelet)$/i, '$1s'); }
  function hrs(h) { return h < 1 ? Math.max(1, Math.round(h * 60)) + ' min' : h < 10 ? h.toFixed(1) + ' hours' : num(h) + ' hours'; }
  function entry(id) { return SPINE_DATA.find(function(e) { return e.order === id; }); }
  function link(id) { var e = entry(id); return e ? '<a href="progression.html#entry-' + id + '">' + esc(e.name.replace('Recipe for Disaster/', 'RFD: ')) + '</a>' : ''; }
  // An item's picture. If the wiki's picture can't load, a plain shape in its group's colour stands in.
  var SHAPE = { Gem: 'M10 7h12l6 7-12 12L4 14z', Arrow: 'M6 26L22 10l-3-3 9-3-3 9-3-3L6 26l-1-4zM4 24l4 4-3 1z', Bow: 'M7 5c14 2 20 8 20 20l-2 1C24 15 18 9 7 8zM7 6l18 19-1 1L6 7z', Log: 'M5 13l17-6a5 5 0 014 9L9 23a5 5 0 01-4-10z', Fish: 'M4 16c5-8 14-9 19-2l5-5v14l-5-5c-5 7-14 6-19-2z', Pie: 'M4 14c3-6 21-6 24 0l-3 10H7z', Potion: 'M13 5h6v3h-1v5l6 9a3 3 0 01-3 5H11a3 3 0 01-3-5l6-9V8h-1z', Leaf: 'M7 25c0-11 6-18 18-18 0 12-6 18-15 17l-2 2z', Bars: 'M5 21l5-9h12l5 9z', Weapons: 'M25 5l2 2-13 14 2 2-2 2-3-3-4 4-2-2 4-4-3-3 2-2 2 2z', Armour: 'M8 6l4 2h8l4-2 4 5-4 3v12H8V14l-4-3z', Ammo: 'M16 7a9 9 0 100 18 9 9 0 000-18z', Parts: 'M8 7h16v4h-6v14h-4V11H8z', Ore: 'M6 21l3-9 7-4 8 4 2 8-6 5H10z', Other: 'M9 12h14l3 13H6zM12 12a4 4 0 018 0h-2a2 2 0 00-4 0z' };
  var gearIds = {}; G.gear.forEach(function(r) { gearIds[r[0]] = 1; });
  function pic(id, label) {
    var it = G.items[id], n = it[0], shot = G.shots && G.shots[label || n], file = encodeURIComponent((shot ? shot.replace('=', '') : it[4] || n).replace(/ /g, '_')) + '.png';
    if (shot && shot[0] !== '=') file = 'thumb/' + file + '/60px-' + file;
    var shape = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="' + SHAPE[gearIds[id] ? 'Other' : G.shape(n)] + '" fill="' + G.tints[G.group(n)] + '" stroke="rgba(0,0,0,.45)"/></svg>';
    return '<span class="sg-pic">' + shape + '<img src="' + WIKI + 'images/' + file + '" alt="" loading="lazy" onload="this.previousSibling.remove()" onerror="this.remove()"></span>';
  }

  // ---- folding: long lists start short, with a button to show the rest. Open ones stay open (S.open) ----
  function small() { return innerWidth < 800; }
  function fold(id, items, n, noun, keep) {   // keep: which items stay in view when folded, if not simply the first n
    var box = $(id), btn = $(id + '-more'), open = !!S.open[id];
    items = [].slice.call(items);
    var long = items.length > n + 1;
    items.forEach(function(e, i) { e.hidden = long && !open && !(keep ? keep(e, i) : i < n); });
    if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.id = id + '-more'; btn.className = 'sg-more'; btn.dataset.fold = id; box.after(btn); }
    btn.hidden = !long; btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Show fewer' : 'Show all ' + items.length + ' ' + noun;
    box.classList.toggle('open', open || !long);
  }
  function det(key, summary, body) { return '<details data-det="' + key + '"' + (S.open[key] ? ' open' : '') + '><summary>' + summary + '</summary>' + body + '</details>'; }

  // ---- player ----
  function lvOf(k) { return Math.min(99, parseInt(playerStats[k]) || 1); }
  function myLevel() { return lvOf(key()); }
  function known() { return Object.keys(playerStats).some(function(k) { return k !== 'hitpoints' && playerStats[k] > 1; }); }
  function myXp() { var l = myLevel(), x = playerXP && playerXP[key()]; return x > 0 && psLevelFromXp(x) === l ? x : XP[l - 1]; }
  function start() { return S.cur || myLevel(); }
  function hasLevel() { return known() || S.cur > 0; }   // without a level, nothing is shown as out of reach
  function startXp() { return S.cur ? XP[S.cur - 1] : myXp(); }
  // A quest's other skill requirements, from data.js
  function others(id) { var e = entry(id); return e ? parseSkillReqs(e.skillReqs || '').filter(function(r) { return r.skill.toLowerCase() !== key(); }) : []; }
  function missing(id) { return others(id).filter(function(r) { return r.isQP ? playerQP < r.level : lvOf(r.skill.toLowerCase()) < r.level; }); }
  // Counted in the route: the reader's own choice, else quests they have the other levels for. With no levels loaded, the early ones.
  // A quest with a 4th value needs high levels in other skills, so it isn't counted by default
  function early(id) { var q = G.quests.find(function(k) { return k[0] === id; }); return q[2] < G.earlyQuests && !q[3]; }
  function counted(id) { return id in S.pickq ? S.pickq[id] : known() ? !missing(id).length : early(id); }

  // ---- prices ----
  // Averages, not the latest single trade, which one odd sale can throw out. The last hour's average if the item
  // traded enough, else the last full day's. Daily volume shows whether you could really sell what you make.
  // Kept for an hour in 'ps_skill_prices3': { ts, p: { item id: [price, traded a day] } }.
  var PR = { ts: 0, p: {} };
  function avg(o) {
    if (!o) return [0, 0];
    var h = o.avgHighPrice, l = o.avgLowPrice, hv = o.highPriceVolume || 0, lv = o.lowPriceVolume || 0;
    // When the two sides are far apart, a few odd trades are pulling one of them, so go by how many traded at each
    return [h && l ? (Math.max(h, l) > Math.min(h, l) * 1.25 ? (h * hv + l * lv) / (hv + lv) : (h + l) / 2) : h || l || 0, hv + lv];
  }
  // The last hour's price, or the last day's if the hour is thin. Either must be near the middle price of the last hour,
  // 6 hours and 3 days, else that middle price is used: one odd trade can move an hour, or a whole day, a long way
  function fair(hour, six, days) {
    var h = avg(hour), d = avg(days[0]), thin = Math.max(100, d[1] * .005), s = avg(six);
    var all = days.map(function(x) { return avg(x)[0]; }).concat(h[1] >= thin ? h[0] : 0, s[1] >= thin ? s[0] : 0).filter(Boolean).sort(function(a, b) { return a - b; });
    if (!all.length) return [h[0] || s[0], d[1]];
    var n = all.length, mid = (all[(n - 1) >> 1] + all[n >> 1]) / 2;
    function near(p) { return p > mid * .8 && p < mid * 1.25; }
    return [h[1] >= thin && near(h[0]) ? h[0] : near(d[0]) ? d[0] : mid, d[1]];
  }
  // Prices from the wiki: the last hour, 6 hours and 3 days. Only the hour and the latest day have to load
  function getPrices() {
    function get(k) { return fetch('https://prices.runescape.wiki/api/v1/osrs/' + k).then(function(x) { if (!x.ok) throw 0; return x.json(); }); }
    function extra(k) { return get(k).catch(function() { return { data: {} }; }); }
    return Promise.all([get('1h'), get('24h'), extra('6h')]).then(function(a) {
      return Promise.all([1, 2].map(function(n) { return extra('24h?timestamp=' + (a[1].timestamp - 86400 * n)); })).then(function(b) {
        return { hour: a[0].data, six: a[2].data || {}, days: [a[1].data, b[0].data || {}, b[1].data || {}] };
      });
    });
  }
  async function loadPrices() {
    var ids = Object.keys(G.items).concat('561', '12625'), old = null;
    try { old = JSON.parse(localStorage.getItem('ps_skill_prices3') || 'null'); } catch (e) {}
    if (old && old.p && Date.now() - old.ts < 3600000 && ids.every(function(id) { return id in old.p; })) { PR = old; return; }
    try {
      setPrices(await getPrices(), ids, Date.now());
      try { localStorage.setItem('ps_skill_prices3', JSON.stringify(PR)); } catch (e) {}
    } catch (e) { if (old && old.p) PR = old; }   // offline: an older copy, or the site's own prices
  }
  function setPrices(got, ids, ts) {
    var p = {};
    ids.forEach(function(id) { p[id] = fair(got.hour[id], got.six[id], got.days.map(function(d) { return d[id]; })); });
    PR = { ts: ts, p: p };
  }
  function price(id) {
    if (PR.p[id] && PR.p[id][0]) return PR.p[id][0];
    var p = (window.GE_PRICES || {})[id], base = (G.items[id] || [])[1] || 0;
    if (!p) return base;
    return p.high && p.low ? (p.high + p.low) / 2 : p.high || p.low || base;
  }
  function sell(id, alch) {
    var p = price(id), after = p - Math.min(5000000, Math.floor(p * 0.02));
    return S.alch && alch && G.items[id][2] ? Math.max(after, G.items[id][2] - price(561)) : after;
  }
  function perAct(m) {   // gp made by one action, before hourly fees
    var t = (m.coins || 0) - (m.extra || 0);
    m.mats.forEach(function(r) { t -= price(r[0]) * r[1]; }); m.out.forEach(function(r) { t += sell(r[0], m.alch) * r[1]; });
    return t;
  }
  function opts(lv) { return Object.assign({}, S, { ironman: ironmanMode, price: price, level: lv || start(), lvl: function(k) { return known() ? lvOf(k) : 0; }, combat: known() ? getCombatLevel() : 0, vol: function(id) { return PR.p[id] ? PR.p[id][1] : 1e9; } }); }   // vol: how many trade a day
  // lv: the level to work rates out at. Only matters to skills where success rises with level (G.curved).
  function methods(lv) {
    return G.methods(opts(lv)).map(function(m) {
      m.key = m.n + '|' + m.p;
      var acts = m.x / m.xa;
      m.g = m.gfix != null && !ironmanMode ? m.gfix : m.gx ? m.gx * m.x : m.own ? null : acts * perAct(m) - (m.fee || 0) - (m.stam || 0) * price(12625);
      m.c = m.g == null ? null : m.g / m.x;
      m.nobuy = !ironmanMode && m.mats.some(rare); m.thin = m.nobuy || !ironmanMode && m.out.some(rare);   // four hours of this is more than the whole game trades in a day
      function rare(k) { return PR.p[k[0]] && k[1] * acts * (m.day || 4) > PR.p[k[0]][1]; }
      m.h = 4; if (!ironmanMode) m.mats.forEach(function(r) { var l = G.items[r[0]][3]; if (l) m.h = Math.min(m.h, m.day ? 24 * l / (r[1] * acts * m.day) : l / (r[1] * acts)); });
      m.real = m.g > 0 ? m.g * m.h / 4 : m.g;   // profit an hour once buy limits are spread over the day
      if (G.daily) { m.xd = m.x * m.day; m.gd = m.g == null ? null : m.g * m.day; }   // m.day: hours of play a day this method can take
      return m;
    });
  }

  // ---- route: walk from the starting XP to the goal, taking quests as they open, counting every action ----
  function walk(route, xp, end, useQuests, count) {
    var byLv = {}, steps = [], done = {}, guard = 0;
    function at(lv) { if (!G.curved) lv = 1; return byLv[lv] || (byLv[lv] = methods(lv)); }
    function find(lv, key) { return at(lv).find(function(m) { return m.key === key; }); }
    var left = useQuests ? G.quests.filter(function(q) { return count(q[0]) && (!route.only || route.only.indexOf(q[0]) >= 0); }) : [];
    function pick(lv, stay) {   // stay: the key of the method in hand, kept unless something beats it by 5%
      var best = null, bs = -Infinity, held = null;
      at(lv).forEach(function(m) {
        if (m.l > lv || (route.money ? m.thin : m.nobuy) || (m.need && useQuests && G.quests.some(function(q) { return q[0] === m.need; }) && !completedSet.has(m.need) && !done[m.need])) return;
        var s = route.s(m, S); if (s != null && s > bs) { bs = s; best = m; } if (s != null && m.key === stay) held = [m, s];
      });
      return held && G.curved && bs > 0 && bs < held[1] * 1.05 && (route.money || best.x < held[0].x * 1.05) ? held[0] : best;
    }
    while (xp < end && guard++ < 400) {
      var lv = psLevelFromXp(xp), q = left.find(function(k) { return k[2] <= lv; }), last = steps[steps.length - 1];
      if (q) {
        left.splice(left.indexOf(q), 1); xp += q[1]; done[q[0]] = 1;
        if (!last || !last.quests) steps.push(last = { quests: [], a: lv, xp: 0 });
        last.quests.push([q[0], q[1], psLevelFromXp(xp)]); last.xp += q[1]; last.b = psLevelFromXp(xp); continue;
      }
      var prev = null; for (var k = steps.length - 1; k >= 0 && !prev; k--) prev = steps[k].m;
      var m = pick(lv, prev && prev.key), to = lv + 1, nx;
      if (!m) { var gone = XP[lv] || end; steps.push({ a: lv, b: lv + 1, xp: gone - xp }); xp = gone; continue; }
      while (XP[to - 1] < end && (nx = pick(to, m.key)) && nx.key === m.key && !left.some(function(k) { return k[2] <= to; })) to++;
      // Not worth switching for a few minutes: carry on with the last method instead
      if (G.minStep && prev && prev.key !== m.key && (Math.min(end, XP[to - 1]) - xp) / m.x < G.minStep && (prev = find(lv, prev.key)) && route.s(prev, S) != null) m = prev;
      if (G.curved) to = lv + 1;   // the rate changes next level, so count one level at a time
      var need = Math.min(end, XP[to - 1]) - xp, n = Math.max(1, Math.ceil(need / m.xa - 1e-9)), h = n * m.xa / m.x, made = n * (m.count || (m.out.length ? m.out[0][1] : 1));
      xp += n * m.xa;
      // Materials are added up level by level, because how much each XP uses can change with your level
      if (last && last.m && last.m.key === m.key) { m.mats.forEach(function(k) { last.mats[k[0]] = (last.mats[k[0]] || 0) + k[1] * n; }); last.n += n; last.made += made; last.b = psLevelFromXp(xp); last.xp += n * m.xa; last.h += h; last.d += h / (m.day || 24); if (last.g != null) last.g += m.g * h; continue; }
      steps.push({ m: m, n: n, made: made, a: lv, b: psLevelFromXp(xp), xp: n * m.xa, h: h, d: h / (m.day || 24), g: m.g == null ? null : m.g * h, mats: m.mats.reduce(function(t, k) { t[k[0]] = (t[k[0]] || 0) + k[1] * n; return t; }, {}) });
    }
    var r = { steps: steps, h: 0, d: 0, g: 0, xp: xp, mats: {}, q: 0 };
    steps.forEach(function(s) {
      if (s.quests) { r.q += s.xp; return; } if (!s.m) { r.gap = 1; return; }
      r.h += s.h; r.d += s.d; r.g = s.g == null || r.g == null ? null : r.g + s.g;
      Object.keys(s.mats).forEach(function(id) { r.mats[id] = (r.mats[id] || 0) + s.mats[id]; });
    });
    r.wait = 0; if (!ironmanMode) Object.keys(r.mats).forEach(function(id) { var l = G.items[id][3]; if (l) r.wait = Math.max(r.wait, Math.ceil(r.mats[id] / l) * 4 - 4); });   // hours the buy limits need
    return r;
  }
  function long(d) { if (d < .75) return 'under a day'; d = Math.max(1, Math.round(d)); return num(d) + (d === 1 ? ' day' : ' days'); }
  function whole(n) { return G.daily ? Math.ceil(n - 1e-6) : n; }   // you can't plant part of a tree
  function uses(t) { return Object.keys(t.mats).filter(function(id) { return (t.m.vague || +id !== +t.m.main) && t.mats[id] >= .5; }); }
  function took(w) { return G.daily ? long(w.d) : hrs(w.h); }
  function whole24(d) { return num(Math.max(1, Math.round(d * 24))) + ' hours'; }   // from start to finish, with the wait for things to grow
  function aday(h) { return h >= 2 ? +h.toFixed(1) + ' hours' : Math.max(1, Math.round(h * 60)) + ' min'; }
  // A route card shows the thing you spend longest on
  function face(r, w) {
    var t = w.steps.filter(function(s) { return s.m; }).sort(function(a, b) { return b.h - a.h; })[0];
    return t && !G.daily ? pic(t.m.main, t.m.n) : pic(r.pic);
  }
  function days(h) { return h < 48 ? h + ' hours' : num(h / 24) + ' days'; }
  function routes() { return G.routes.filter(function(r) { return !ironmanMode || r.iron; }); }
  function mine(r) { return walk(r, startXp(), XP[S.goal - 1], S.quests, function(id) { return !completedSet.has(id) && counted(id); }); }

  function drawRoute() {
    var s = start(), rs = routes(), cur = rs.find(function(r) { return r.id === S.route; }) || rs[0], box = $('sg-steps');
    if (S.goal <= s) { $('sg-cards').innerHTML = ''; box.innerHTML = '<p>Set "To level" above ' + s + '.</p>'; return; }
    var all = rs.map(mine), slow = Math.max.apply(null, all.map(function(w) { return G.daily ? w.d : w.h; })) || 1;
    $('sg-cards').innerHTML = rs.map(function(r, i) {
      var w = all[i], twin = all.findIndex(function(o, j) { return j < i && Math.abs(o.h - w.h) < 1e-6 && o.g === w.g; });
      return '<button type="button" class="sg-card" data-route="' + r.id + '" aria-pressed="' + (r === cur) + '">' + face(r, w) + '<span><b>' + r.n + '</b><em>' + (G.daily ? whole24(w.d) : took(w)) + '</em>' + (G.daily ? '<small>with growing time, so ' + long(w.d) + '</small><small>' + hrs(w.h) + ' of it playing</small>' : '') + (G.noGp ? '' : w.g == null ? '<small>uses your own supplies</small>' : '<small>' + (twin >= 0 ? 'same as ' + rs[twin].n : money(w.g) + ' gp') + '</small>') + (w.wait > (G.daily ? w.d * 24 : w.h) * 1.5 && twin < 0 ? '<small class="w">' + days(w.wait) + ' to buy</small>' : '') + '</span><i style="width:' + Math.max(3, (G.daily ? w.d : w.h) / slow * 100) + '%"></i></button>';
    }).join('');
    var w = all[rs.indexOf(cur)], span = S.goal - s;
    var html = '<div class="sg-track" aria-hidden="true">' + w.steps.map(function(t) {
      var a = t.a, b = Math.min(S.goal, t.b); return b > a ? '<span' + (t.quests ? ' class="q"' : '') + ' style="flex:' + (b - a) / span + ';background:' + (t.quests ? 'var(--blue-light)' : t.m ? G.tints[t.m.group] : 'var(--stone-light)') + '">' + ((b - a) / span > .06 ? a : '') + '</span>' : ''; }).join('') + '<b>' + S.goal + '</b></div><p class="sg-from">You start on <b>' + num(startXp()) + ' XP</b>. Level ' + S.goal + ' is ' + num(XP[S.goal - 1]) + ', so <b>' + num(XP[S.goal - 1] - startXp()) + ' XP</b> to go.</p><ol class="sg-steps" id="sg-ol">';
    var run = startXp();   // XP after each step
    function gain(t) { run += t.xp; return '<span class="sg-gain">+' + num(t.xp) + ' XP, taking you to <b>' + num(run) + '</b></span>'; }
    var said = '';
    w.steps.forEach(function(t) {
      if (t.quests) {
        html += '<li><b>' + t.a + (t.b > t.a ? ' to ' + t.b : '') + '</b><div>' + det('q' + t.quests[0][0], '<strong>' + (t.quests.length === 1 ? '1 quest' : t.quests.length + ' quests') + '</strong>', '<ul class="sg-qs">' + t.quests.map(function(q) { return '<li>' + link(q[0]) + ' <small>+' + num(q[1]) + ', level ' + q[2] + '</small></li>'; }).join('') + '</ul>') + gain(t) + '</div></li>'; return;
      }
      if (!t.m) { run += t.xp; html += '<li><b>' + t.a + (t.b > t.a ? ' to ' + t.b : '') + '</b><div>' + (G.gap || 'Nothing listed at this level.') + '</div></li>'; return; }
      var m = t.m, made = Math.round(t.made);
      html += '<li><b>' + t.a + (t.b > t.a ? ' to ' + t.b : '') + '</b><div class="sg-do">' + pic(m.main, m.n) + '<div><strong>' + (m.vague ? esc(m.n) : num(made) + ' ' + esc(low(m.n).replace(made === 1 ? /s$/ : /$^/, ''))) + '</strong>' + gain(t) +
        uses(t).map(function(id) { var q = whole(t.mats[id]); return num(q) + ' ' + esc(plural(Math.round(q), G.items[id][0].toLowerCase())); }).join(', ') + (uses(t).length ? '. ' : '') + m.p + ', ' + (G.daily ? whole24(t.d) + ' with growing time (' + long(t.d) + '), playing ' + aday(m.day) + ' a day' : hrs(t.h)) + (t.g == null ? '' : ', ' + money(t.g) + ' gp') + '.' + (m.tip && m.tip !== said ? '<small>' + m.tip + '</small>' : '') + '</div></div></li>';
      said = m.tip || said;
    });
    html += '</ol>';
    var ids = Object.keys(w.mats);
    if (ids.length) {
      var wait = w.wait;
      html += '<h3>' + (ironmanMode ? 'Everything you need' : 'Shopping list') + '</h3><ul class="sg-shop" id="sg-buy">' + ids.sort(function(a, b) { return w.mats[b] * price(b) - w.mats[a] * price(a); }).map(function(id) { return '<li>' + pic(id) + '<span><b>' + num(whole(w.mats[id])) + '</b> ' + esc(plural(whole(w.mats[id]), G.items[id][0])) + (ironmanMode ? '' : '<small>' + gp(w.mats[id] * price(id)) + ' gp</small>') + '</span></li>'; }).join('') + '</ul>' +
        (ironmanMode ? '' : '<p class="sg-note">' + (wait > (G.daily ? w.d * 24 : w.h) ? 'The Grand Exchange buy limits spread this over at least ' + days(wait) + ', longer than the training itself.' : 'Buy limits won\'t hold you up if you keep topping up while you train.') + '</p>');
    }
    if (G.routeNote) html += '<p class="sg-note">' + G.routeNote + '</p>';
    box.innerHTML = html;
    fold('sg-ol', $('sg-ol').children, 5, 'steps'); if ($('sg-buy')) fold('sg-buy', $('sg-buy').children, 6, 'items');
  }

  var FILTERS = { m: ['mp', 'mm', 'me', 'mlv', 'mgp', 'mf', 'mbest'], c: ['cm', 'ck', 'cgp'] };
  function filterCount(w) { var n = FILTERS[w].filter(function(k) { return S[k] && $('sg-' + k); }).length; $('sg-f' + w).textContent = 'Filters' + (n ? ' (' + n + ' on)' : ''); }

  // ---- methods table ----
  function beaten(m, ms) { return ms.some(function(o) { return o !== m && !o.thin && o.l <= m.l && o.x >= m.x && o.g >= m.g && (o.x > m.x || o.g > m.g); }); }
  function drawMethods(toTop) {
    var lv = start(), all = methods(lv), q = S.mq.toLowerCase();
    all = all.filter(function(m) { return !m.hide; });
    var ms = all.filter(function(m) {
      return (!q || m.n.toLowerCase().indexOf(q) >= 0) && (!S.mp || m.p === S.mp) && (!S.mm || m.group === S.mm) && (!S.me || m.e <= +S.me) && (!S.mlv || m.l <= lv) &&
        (ironmanMode || ((!S.mgp || m.g > 0) && (!S.mf || m.f2p) && (G.noGp || !S.mbest || !beaten(m, all))));
    });
    var cols = [['n', 'Method'], ['l', 'Level', 'r'], ['x', 'XP/hr', 'r'], ['g', 'gp/hr', 'r'], ['c', 'gp per XP', 'r hm'], ['e', 'Effort', 'hm'], ['h', 'Buy limit', 'r hm']];
    if (G.daily) cols = [['n', 'Method'], ['l', 'Level', 'r'], ['xd', 'XP a day', 'r'], ['gd', 'gp a day', 'r'], ['c', 'gp per XP', 'r hm'], ['x', 'XP/hr', 'r hm'], ['e', 'Effort', 'hm']];
    if (ironmanMode || G.noGp) cols = cols.filter(function(c) { return ['g', 'c', 'h', 'gd'].indexOf(c[0]) < 0; });
    ms.sort(function(a, b) { var x = a[S.sort], y = b[S.sort]; return (typeof x === 'string' ? x.localeCompare(y) : x - y) * S.dir || b.x - a.x; });
    var cell = { n: function(m) { return '<div class="sg-do">' + pic(m.main, m.n) + '<div>' + esc(m.n) + '<small>' + m.p + (m.sub ? ', ' + m.sub : '') + (m.thin ? '. Rarely traded' : '') + '</small></div></div>'; }, l: function(m) { return m.l; }, x: function(m) { return num(m.x); }, xd: function(m) { return num(m.xd); }, gd: function(m) { return money(m.gd); }, g: function(m) { return money(m.g); },
      c: function(m) { return (m.c < 0 ? '−' : '') + Math.abs(m.c).toFixed(1); }, e: function(m) { return EFF[m.e]; }, h: function(m) { return m.h >= 4 ? 'No limit' : m.h.toFixed(1) + 'h in 4h'; } };
    $('sg-mcount').innerHTML = 'Showing ' + ms.length + ' of ' + all.length + (ms.length < all.length ? ' <button type="button" class="ps-link" data-reset="m">Clear filters</button>' : '');
    $('sg-methods').innerHTML = ms.length ? '<table><thead><tr>' + cols.map(function(c) {
      return '<th class="' + (c[2] || '') + '"' + (S.sort === c[0] ? ' aria-sort="' + (S.dir < 0 ? 'descending' : 'ascending') + '"' : '') + '><button type="button" data-sort="' + c[0] + '">' + c[1] + '</button></th>'; }).join('') +
      '</tr></thead><tbody>' + ms.map(function(m) { return '<tr' + (m.l > lv && hasLevel() ? ' class="no"' : '') + '>' + cols.map(function(c) { return '<td class="' + (c[2] || '') + '">' + cell[c[0]](m) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' : '<p class="sg-empty">Nothing matches those filters.</p>';
    fold('sg-methods', $('sg-methods').querySelectorAll('tbody tr'), 8, 'methods'); filterCount('m');
    if (toTop) $('sg-methods').scrollTop = 0;
  }

  // ---- calculator ----
  function recipes(lv) { return G.recipes(opts(lv)); }
  function each(c) { return ((c.sells || c.made) * sell(c.id, c.alch) - (c.extra || 0) - c.mats.reduce(function(a, r) { return a + r[1] * price(r[0]); }, 0)); }
  // Actions an hour for a calculator item: its own rate, or that of the training method that makes it. ph: rate, est: borrowed, also: slower ways to do the same thing
  function pace(c, lv) {
    if (c.ph) return { ph: c.ph, own: 1 };
    var p = G.pace && G.pace(c, opts(lv)); if (p) return { ph: p[0], est: p[1], how: p[2] };
    var ms = methods(Math.max(lv, c.l)).filter(function(m) { return (m.main === c.id || m.out[0] && m.out[0][0] === c.id) && !m.hide && !m.tick; });
    var same = ms.filter(function(m) { return !m.vague && Math.abs(m.xa - c.xa) < c.xa * .01; }).sort(function(a, b) { return b.x - a.x; }), m = same[0];
    if (m) return { ph: m.x / m.xa, day: m.day, how: same.length > 1 ? low(m.p) : '', also: same.slice(1).filter(function(k) { return k.p !== m.p; }).map(function(k) { return [k.p, k.x / k.xa]; }) };
    m = G.xpPace && ms.find(function(k) { return k.vague; }); return m ? { ph: m.x / c.xa } : { ph: 0 };
  }
  function drawTiles(toTop) {
    var q = S.cq.toLowerCase(), lv = start(), all = recipes();
    var rs = all.filter(function(c) { var n = c.n || G.items[c.id][0]; return (!q || n.toLowerCase().indexOf(q) >= 0) && (!S.cm || G.group(n) === S.cm) && (!S.ck || G.kind(n) === S.ck) && (!S.cgp || each(c) > 0); });
    rs.sort(function(a, b) { return a.l - b.l || a.id - b.id; });
    $('sg-ccount').innerHTML = rs.length + ' of ' + all.length + ' items' + (rs.length < all.length ? ' <button type="button" class="ps-link" data-reset="c">Clear filters</button>' : '');
    $('sg-tiles').innerHTML = rs.map(function(c) { var n = c.n || G.items[c.id][0]; return '<button type="button" class="sg-tile' + (c.l > lv && hasLevel() ? ' no' : '') + '" data-item="' + c.id + '" aria-pressed="' + (c.id === S.item) + '" style="--t:' + G.tints[G.group(n)] + '">' + pic(c.id, c.n) + '<span>' + esc(c.n || n) + '<small>Level ' + c.l + '</small></span></button>'; }).join('') || '<p class="sg-empty">Nothing matches those filters.</p>';
    fold('sg-tiles', $('sg-tiles').querySelectorAll('.sg-tile'), small() ? 6 : 12, 'items'); filterCount('c');
    if (toTop) $('sg-tiles').scrollTop = 0;
  }
  function drawCalc() {
    var all = recipes(), c = all.find(function(k) { return k.id === S.item; }) || all[0], n = c.n || G.items[c.id][0], have = startXp(), lv = start();
    var bait = c.mats[0], P = pace(c, lv), matName = bait ? G.items[bait[0]][0].toLowerCase() : 'bait', by = S.by === 'mat' && !bait ? 'n' : S.by, hours = 0, goal = XP[S.goal - 1] - have;
    $('sg-by').options[2].textContent = 'I have this many ' + matName + (/[a-rt-z]$/.test(matName) ? 's' : ''); $('sg-by').options[1].textContent = 'Reach level ' + S.goal; $('sg-by').options[2].disabled = !bait; $('sg-qtyl').hidden = by === 'goal';
    var acts, out, xp;
    if (G.curved) {   // success improves as you level, so walk through the levels
      var pc, was = 0, gap = 0, x = have, left = by === 'goal' ? Infinity : S.qty / (by === 'mat' ? c.mats[0][1] : 1), end = by === 'goal' ? XP[S.goal - 1] : Infinity; acts = out = 0;
      while (left > 1e-9 && x < end) {
        var l = psLevelFromXp(x), k = recipes(l).find(function(q) { return q.id === c.id; }), most = l < 99 ? Math.ceil((Math.min(end, XP[l]) - x) / k.xa - 1e-9) : Infinity;
        var n1 = Math.min(most, by === 'n' ? Math.ceil(left / k.made - 1e-9) : left); acts += n1; out += n1 * k.made; x += n1 * k.xa; pc = l === lv ? P : l <= c.l || k.ph ? k : null; pc = pc && pc.ph ? pc : pace(k, l); if (pc.ph) was = pc.ph; else if (!was) was = pace(recipes(Math.max(l, c.l)).find(function(q) { return q.id === c.id; }), Math.max(l, c.l)).ph; if (was) hours += n1 / was; else gap = 1; left -= by === 'n' ? n1 * k.made : n1;
      }
      xp = x - have; out = by === 'n' ? S.qty : Math.floor(out); if (gap) hours = 0;
    } else { acts = by === 'goal' ? Math.max(0, Math.ceil(goal / c.xa - 1e-9)) : by === 'mat' ? Math.floor(S.qty / c.mats[0][1]) : Math.ceil(S.qty / c.made); out = acts * c.made; xp = acts * c.xa; hours = P.ph ? acts / P.ph : 0; }
    if (by === 'goal' && /^Plus 2 XP/.test(c.note || '')) hours = 0;   // damage XP isn't in the count, so the time would be far too long
    var rate = hours ? out / hours : 0, wait = 0, tn = '', runs = G.daily && P.day;
    if (!ironmanMode && !c.gather) c.mats.forEach(function(r) { var l = (G.items[r[0]] || [])[3]; if (l) wait = Math.max(wait, Math.ceil(r[1] * acts / l) * 4 - 4); });
    if (hours && runs) tn = 'The time includes growing, at your usual number of runs a day. You play about ' + (P.day * 60 < 1.5 ? 'a minute' : Math.round(P.day * 60) + ' minutes') + ' a day.';
    else if (hours && !P.own) tn = (P.est ? 'The time is an estimate, at ' : 'The time counts ') + num(rate) + ' an hour' + (P.how ? ', ' + P.how : '') + '.' + (P.also || []).map(function(k) { return ' ' + k[0] + ' takes about ' + hrs(acts / k[1]) + '.'; }).join('');
    else if (!hours && !/rate|damage/.test(c.note || '')) tn = 'We don\'t have an hourly rate for this one yet, so there\'s no time.';
    if (wait > hours && wait >= 4) tn += ' Buy limits mean it takes at least ' + days(wait) + ' to buy everything.';
    var cost = c.mats.reduce(function(a, r) { return a + r[1] * acts * price(r[0]); }, 0) + acts * (c.extra || 0), val = (G.curved ? out : acts * (c.sells || c.made)) * sell(c.id, c.alch), alched = S.alch && c.alch && val > out * (price(c.id));
    function big(l, v) { return '<div>' + l + '<strong>' + v + '</strong></div>'; }
    $('sg-calc').innerHTML = '<div class="sg-do sg-pickd">' + pic(c.id, c.n) + '<div><strong>' + num(out) + ' × ' + esc(c.n || n) + '</strong>Level ' + c.l + (c.l > lv && hasLevel() ? ', you are ' + lv : '') + ', ' + +(c.each || c.xa).toFixed(1) + ' XP ' + (c.made > 1 ? 'for ' + c.made : 'each') + '</div></div><div class="sg-big">' + big('XP', num(xp)) + big('You end up', 'Level ' + psLevelFromXp(have + xp) + '<small>' + num(have + xp) + ' XP</small>') + (hours ? big('Time', runs ? whole24(hours / P.day) + '<small>' + long(hours / P.day) + '</small>' : hrs(hours)) : '') +
      (ironmanMode ? '' : (c.gather ? (bait ? big('Bait', gp(cost)) : '') + (price(c.id) ? big('Worth', gp(val)) : '') : c.used ? big('Cost', gp(cost)) + big('gp per XP', xp ? (cost / xp).toFixed(1) : 0) : big('Materials', gp(cost)) + big(alched ? 'Alched' : 'Sold', gp(val)) + big('Profit', money(val - cost)))) + (alched ? big('Magic XP', num(out * 65)) : '') + '</div><ul class="sg-shop">' + c.mats.map(function(r) { return '<li>' + pic(r[0]) + '<span><b>' + num(r[1] * acts) + '</b> ' + esc(plural(r[1] * acts, G.items[r[0]][0])) + '</span></li>'; }).join('') + '</ul>' + (c.note ? '<p class="sg-note">' + c.note + '</p>' : '') + (tn ? '<p class="sg-note">' + tn + '</p>' : '');
  }

  // ---- parts that follow the player ----
  function drawPlayer() {
    var lv = myLevel(), xp = myXp(), nx = XP[lv], pc = lv < 99 ? (xp - XP[lv - 1]) / (nx - XP[lv - 1]) * 100 : 100;
    $('sg-you').innerHTML = known() ? '<b>' + lv + '</b><span><strong>' + num(xp) + ' XP</strong>' + (lv < 99 ? num(nx - xp) + ' XP to ' + (lv + 1) : 'Maxed') + '<i><u style="width:' + pc + '%"></u></i></span>' : '<button type="button" class="ps-link" onclick="psOpenLookup()">Look up your name to fill this in</button>';
    var f = walk(G.routes[0], 0, XP[98], true, early), q1 = f.steps.find(function(s) { return s.quests; }), ms = methods(99);
    // Live facts for the intro and the info box, so nothing about prices is typed by hand
    var r = { o: opts(), quest: q1 ? q1.b : 1, hours: took(f), cost: gp(Math.abs(f.g || 0)),
      top: function(k) { var b = ms.filter(function(m) { return m[k] != null && !m.hide && !m.run && !m.nobuy && !(k !== 'x' && m.thin); }).sort(function(a, c) { return c[k] - a[k]; })[0]; return b ? b.n + (G.topPlace ? ', ' + low(b.p) : '') : ''; },
      of: function(id) {
        var w = walk(G.routes.find(function(x) { return x.id === id; }), 0, XP[98], true, early), t = w.steps.filter(function(x) { return x.m; });
        var main = t.slice().sort(function(a, b) { return b.h - a.h; }).filter(function(x, i, all) { return all.findIndex(function(y) { return y.m.n === x.m.n; }) === i; }).slice(0, 2).sort(function(a, b) { return a.a - b.a; }).map(function(x) { return low(x.m.n); });
        return { hours: took(w), play: hrs(w.h), cost: gp(Math.abs(w.g || 0)), word: w.g < 0 ? 'loses' : 'makes', main: main };
      } };
    if (!ironmanMode || !$('sg-intro').textContent) $('sg-intro').textContent = G.intro(r);
    $('sg-facts').innerHTML = G.facts.map(function(k) { var v = typeof k[1] === 'function' ? k[1](r) : k[1]; return v ? '<dt>' + k[0] + '</dt><dd>' + esc(v) + '</dd>' : ''; }).join('');
    var ts = PR.ts;
    $('sg-when').textContent = ts ? 'Prices from ' + new Date(ts).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }) + '. ' : '';
    var seen = {}, rows = [];
    SPINE_DATA.forEach(function(e) { parseSkillReqs(e.skillReqs || '').forEach(function(r) { if (r.skill.toLowerCase() === key() && !/^Base /.test(e.name) && !seen[e.order]) { seen[e.order] = 1; rows.push([r.level, e]); } }); });
    rows.sort(function(a, b) { return a[0] - b[0]; });
    var by = {}; rows.forEach(function(r) { (by[r[0]] = by[r[0]] || []).push(r[1]); });
    $('sg-opens').innerHTML = Object.keys(by).map(function(l) { return '<li class="' + (lv >= l ? 'met' : '') + '"><b>' + l + '</b><span>' + by[l].map(function(e) { return completedSet.has(e.order) ? '<s>' + link(e.order) + '</s>' : link(e.order); }).join(', ') + '</span></li>'; }).join('');
    var lis = [].slice.call($('sg-opens').children), at = Math.max(0, Math.min(lis.length - 6, lis.findIndex(function(e) { return !e.classList.contains('met'); })));   // folded, it shows the next six from the player's level
    fold('sg-opens', lis, 6, 'levels', function(e, i) { return i >= at && i < at + 6; });
  }
  function drawQuests() {
    var sum = 0;
    $('sg-qtable').innerHTML = '<table><thead><tr><th>Quest</th><th class="r">XP</th><th class="r">' + skill() + '</th><th>Count it</th></tr></thead><tbody>' + G.quests.map(function(q) {
      var d = completedSet.has(q[0]), miss = known() ? missing(q[0]) : [], on = counted(q[0]); if (!d && on) sum += q[1];
      var need = others(q[0]).map(function(r) { var t = r.isQP ? r.level + ' quest points' : r.skill + ' ' + r.level; return miss.indexOf(r) >= 0 ? '<span class="neg">' + t + '</span>' : t; }).join(', ');
      return '<tr' + (d ? ' class="no"' : '') + '><td>' + link(q[0]) + (need ? '<small>' + need + '</small>' : '') + '</td><td class="r">' + num(q[1]) + '</td><td class="r">' + (q[2] > 1 ? q[2] : 'Any') + '</td><td>' + (d ? 'Done' : '<input type="checkbox" data-quest="' + q[0] + '" id="sg-q' + q[0] + '" aria-label="Count ' + esc(entry(q[0]).name) + ' in my route"' + (on ? ' checked' : '') + '>') + '</td></tr>'; }).join('') + '</tbody></table>';
    fold('sg-qtable', $('sg-qtable').querySelectorAll('tbody tr'), 5, 'quests');
    $('sg-qsum').textContent = num(sum) + ' XP is counted in your route above. Tick or untick quests to change it.' + (known() ? ' Quests you don\'t have the levels for start unticked, with the missing level in red.' : ' Late quests start unticked.');
  }
  function drawExtra() { XS.forEach(function(X, n) {
    var at0 = 'sg-extra' + (n ? n + 1 : '');
    
    $(at0).innerHTML = '<table><thead><tr>' + X.head.map(function(h) { return '<th class="' + (h[1] || '') + '">' + h[0] + '</th>'; }).join('') + '</tr></thead><tbody>' + X.rows.call(G, opts()).map(function(w) {
      return '<tr' + (w.no && hasLevel() ? ' class="no"' : '') + '><td><div class="sg-do">' + pic(w.id) + '<div>' + esc(w.n || G.items[w.id][0]) + (w.l ? '<small>Level ' + w.l + '</small>' : '') + '</div></div></td>' + w.c.map(function(v, i) { return '<td class="' + (X.head[i + 1][1] || '') + '">' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    var ws = $(at0).querySelectorAll('tbody tr'), hi = hasLevel() ? [].findIndex.call(ws, function(e) { return e.classList.contains('no'); }) : 12, at = X.top ? 0 : Math.max(0, Math.min(ws.length - 8, (hi < 0 ? ws.length : hi) - 5));   // folded, it opens around the player's level
    fold(at0, ws, 8, X.noun, function(e, i) { return i >= at && i < at + 8; });
    }); }
  function draw() { drawRoute(); drawMethods(); drawTiles(); drawCalc(); drawExtra(); save(); }
  function drawAll() { root.querySelectorAll('.im').forEach(function(e) { e.hidden = ironmanMode; }); $('sg-imn').hidden = !ironmanMode; drawPlayer(); drawQuests(); draw(); drawFolds(); }
  function drawFolds() { fold('sg-with', $('sg-with').children, small() ? 2 : 4, 'pairings'); fold('sg-gear', $('sg-gear').children, 4, 'items'); fold('sg-iron', $('sg-iron').children, ironmanMode ? 99 : 2, 'notes'); }

  // ---- page ----
  var XS = [].concat(G.extra || []);   // sections only this skill has (top: 1 = folded, it shows the first rows): { id, title, intro, head, rows(settings) }
  var secs = [['route', 'Route to 99'], ['methods', 'Methods by profit and XP rates'], ['calc', 'Calculator']].concat(XS.map(function(X) { return [X.id, X.title]; }), [['quests', 'Quest XP'], ['opens', 'What each level opens'], ['with', 'Works well with'], ['gear', 'Gear and boosts'], ['iron', 'Ironman notes'], ['src', 'Sources']]);
  function sec(id) { return '<h2 id="' + id + '">' + secs.find(function(s) { return s[0] === id; })[1] + '</h2>'; }
  function field(k, label, attrs, id) { return '<label' + (id ? ' id="' + id + '"' : '') + '>' + label + '<input id="sg-' + k + '" data-k="' + k + '" type="number" ' + attrs + ' value="' + S[k] + '"></label>'; }
  function check(k, label, cls) { return '<label class="c ' + (cls || '') + '"><input type="checkbox" id="sg-' + k + '" data-k="' + k + '"' + (S[k] ? ' checked' : '') + '>' + label + '</label>'; }
  function search(k, label) { return '<label>' + label + '<input id="sg-' + k + '" data-k="' + k + '" type="search" autocomplete="off" class="w"></label>'; }
  function sel(k, label, opts) { return '<label>' + label + '<select id="sg-' + k + '" data-k="' + k + '">' + opts.map(function(o) { return '<option value="' + esc(o[0]) + '"' + (String(S[k]) === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
  function any(l, a) { return [['', l]].concat(a.map(function(x) { return [x, x]; })); }
  var groups = Object.keys(G.tints);
  // Settings from the data file: [key, label, default, { im: hide for ironmen, opts: choices, num: [min, max], at: 'methods' or 'calc' }]
  function settings(at) {
    return G.settings.filter(function(s) { return ((s[3] || {}).at || 'route') === at; }).map(function(s) {
      var x = s[3] || {}, h = x.opts ? sel(s[0], s[1], x.opts) : x.num ? field(s[0], s[1], 'class="n" min="' + x.num[0] + '" max="' + x.num[1] + '"') : check(s[0], s[1], x.im ? 'im' : '');
      return x.im ? h.replace('<label>', '<label class="im">') : h;
    }).join('');
  }
  if (G.daily && S.sort === 'x') S.sort = 'xd';
  root.innerHTML = '<h1><img src="' + WIKI + 'images/' + (G.icon || G.skill + '_icon') + '.png" alt="" onerror="this.remove()">' + G.skill + '</h1><div class="sg-top"><div><p id="sg-intro"></p>' +
    '<nav class="sg-toc" aria-label="Contents"><details' + (small() ? '' : ' open') + '><summary>Contents</summary><ol>' + secs.map(function(s) { return '<li><a href="#' + s[0] + '">' + s[1] + '</a></li>'; }).join('') + '</ol></details></nav></div>' +
    '<aside class="sg-info"><div class="sg-me" id="sg-you"></div><dl id="sg-facts"></dl></aside></div>' +
    sec('route') + '<p id="sg-imn" hidden>Ironman mode is on. These are ironman rates, and nothing here uses the Grand Exchange.' + (G.imNote ? ' ' + G.imNote : '') + '</p>' +
    '<form class="sg-form"><label>From level<input id="sg-cur" data-k="cur" class="n" type="number" min="1" max="98" value="' + myLevel() + '"></label>' + field('goal', 'To level', 'class="n" min="2" max="99"') + check('quests', 'Quest XP') + settings('route') + '</form>' +
    '<div class="sg-cards" id="sg-cards"></div><div id="sg-steps" aria-live="polite"></div>' +
    sec('methods') + '<div class="sg-bar"><form class="sg-form">' + search('mq', 'Search') + '</form><details class="sg-filt" data-det="fm"' + (S.open.fm ? ' open' : '') + '><summary id="sg-fm"></summary><form class="sg-form">' + sel('mp', 'Where', any('Anywhere', G.places)) + sel('mm', G.groupLabel, any('Any', groups.filter(function(m) { return m !== 'Other'; }))) + sel('me', 'Effort', [['', 'Any'], ['1', 'Low only'], ['2', 'Medium or less']]) +
    '</form><form class="sg-form">' + check('mlv', 'At my level') + (G.noProfit ? '' : check('mgp', 'Makes money', 'im')) + (G.f2p ? check('mf', 'Free to play', 'im') : '') + (G.noGp ? '' : check('mbest', 'Hide methods beaten on both XP and gp', 'im')) + '</form></details></div><form class="sg-form">' + settings('methods') + '</form>' +
    '<p class="sg-note" id="sg-mcount"></p><div class="sg-scroll tall" id="sg-methods" tabindex="0"></div><p class="sg-note im" style="margin-top:.5rem"><span id="sg-when"></span>After the 2% tax. "Rarely traded" means four hours of buying or selling is more than all players trade in a day, so profit routes skip it. "1.5h in 4h" means the buy limit on materials runs out after an hour and a half of play. ' + (G.methodNote || '') + '</p>' +
    sec('calc') + '<div class="sg-calc"><div><div class="sg-bar"><form class="sg-form">' + search('cq', 'Search') + '</form><details class="sg-filt" data-det="fc"' + (S.open.fc ? ' open' : '') + '><summary id="sg-fc"></summary><form class="sg-form">' + sel('cm', G.groupLabel, any('Any', groups)) + sel('ck', G.kindLabel, any('Any', G.kinds)) + (G.noProfit ? '' : check('cgp', 'Makes money', 'im')) + '</form></details></div><p class="sg-note" id="sg-ccount"></p><div class="sg-tiles" id="sg-tiles"></div></div>' +
    '<div class="sg-side"><form class="sg-form">' + sel('by', 'Work out', [['n', G.makeLabel || 'Make this many'], ['goal', 'Reach level 99'], ['mat', 'I have this many']]) + field('qty', 'Amount', 'class="w" min="1" max="100000000"', 'sg-qtyl') + settings('calc') + '</form><div class="sg-out" id="sg-calc" aria-live="polite"></div></div></div>' +
    XS.map(function(X, n) { return sec(X.id) + '<p>' + X.intro + '</p><form class="sg-form">' + settings(X.id) + '</form><div class="sg-scroll" id="sg-extra' + (n ? n + 1 : '') + '"></div>'; }).join('') +
    sec('quests') + '<p id="sg-qsum"></p><div class="sg-scroll" id="sg-qtable"></div>' +
    sec('opens') + '<ul class="sg-opens" id="sg-opens"></ul>' +
    sec('with') + '<div class="sg-with" id="sg-with">' + G.combos.map(function(c) { return '<div><h3><img src="' + WIKI + 'images/' + c[0] + '_icon.png" alt="" onerror="this.remove()">' + c[0] + ': ' + c[1] + '</h3><p>' + c[2] + (c[3].length ? ' ' + c[3].map(link).join(', ') : '') + '</p></div>'; }).join('') + '</div>' +
    sec('gear') + '<ul class="sg-gear" id="sg-gear">' + G.gear.map(function(r) { return '<li>' + pic(r[0]) + '<div><b>' + esc(r[4] || G.items[r[0]][0]) + '</b>' + r[1] + '<small>' + (r[3] ? (r[2].indexOf(entry(r[3]).name) >= 0 ? r[2].replace(entry(r[3]).name, link(r[3])) : r[2] + ', ' + link(r[3])) : r[2]) + '</small></div></li>'; }).join('') + '</ul>' +
    sec('iron') + '<ul id="sg-iron">' + G.ironman.map(function(t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
    sec('src') + '<p class="sg-note">Levels, XP and rates: OSRS Wiki pages ' + G.sources.map(function(s) { return '<a href="' + WIKI + 'w/' + s[1] + '">' + s[0] + '</a>'; }).join(', ') + '. Prices: the wiki\'s price feed, averaged over the last hour, or the last day for things that rarely trade. Effort ratings are ProgressScape\'s own.</p>';

  window.addEventListener('hashchange', function() {
    var n = fromHash(), el = root.querySelector('[data-k=sk]'); if (!n || !el) return;
    el.value = n; el.dispatchEvent(new Event('input', { bubbles: true })); scrollTo(0, 0);
  });
  root.addEventListener('submit', function(e) { e.preventDefault(); });
  root.addEventListener('input', function(e) {
    var t = e.target, k = t.dataset.k;
    if (t.dataset.quest) { S.pickq[t.dataset.quest] = t.checked; drawQuests(); var again = $(t.id); if (again) again.focus(); drawRoute(); save(); return; }
    if (!k) return;
    if (t.type === 'checkbox') S[k] = t.checked;
    else if (t.type !== 'number') S[k] = t.value;
    else { var v = parseInt(t.value); if (isNaN(v)) return; v = Math.min(+t.max || 1e12, Math.max(+t.min || 0, v)); S[k] = v; if (k === 'cur' && v === myLevel()) S.cur = 0; }
    if (k === 'sk') { G.quests = G.questsBy[S.sk]; S.cur = 0; $('sg-cur').value = myLevel(); drawAll(); }
    else if (/^(mq|mp|mm|me|mlv|mgp|mf|mbest)$/.test(k)) { drawMethods(true); save(); }
    else if (/^(cq|cm|ck|cgp)$/.test(k)) { drawTiles(true); save(); }
    else if (/^(by|qty)$/.test(k)) { drawCalc(); save(); }
    else draw();
  });
  root.addEventListener('change', function(e) { var k = e.target.dataset.k; if (e.target.type === 'number') e.target.value = k === 'cur' ? start() : S[k]; });
  root.addEventListener('click', function(e) {
    var b = e.target.closest('button'), d = b && b.dataset; if (!b) return;
    if (d.sort) { if (S.sort === d.sort) S.dir = -S.dir; else { S.sort = d.sort; S.dir = 'nle'.indexOf(d.sort) >= 0 ? 1 : -1; } drawMethods(true); save(); root.querySelector('[data-sort=' + d.sort + ']').focus({ preventScroll: true }); }
    else if (d.route) { psTrack('skill_route', { skill: key(), route: d.route }); S.route = d.route; drawRoute(); save(); root.querySelector('[data-route=' + d.route + ']').focus({ preventScroll: true }); }
    else if (d.item) { psTrack('skill_calc_item', { skill: key() }); S.item = +d.item; root.querySelectorAll('[data-item]').forEach(function(x) { x.setAttribute('aria-pressed', x === b); }); drawCalc(); save(); if (innerWidth < 900) $('sg-calc').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
    else if (d.fold) {
      var id = d.fold; S.open[id] = !S.open[id]; save();
      if (id === 'sg-ol' || id === 'sg-buy') drawRoute(); else if (id === 'sg-methods') drawMethods(true); else if (id === 'sg-tiles') drawTiles(true); else if (id === 'sg-qtable') drawQuests(); else if (/^sg-extra/.test(id)) drawExtra(); else if (id === 'sg-opens') drawPlayer(); else drawFolds();
      $(id + '-more').focus({ preventScroll: S.open[id] }); if (!S.open[id]) $(id + '-more').scrollIntoView({ block: 'nearest' });
    }
    else if (d.reset) { (d.reset === 'm' ? ['mq', 'mp', 'mm', 'me', 'mlv', 'mgp', 'mf', 'mbest'] : ['cq', 'cm', 'ck', 'cgp']).forEach(function(k) { var t = $('sg-' + k); if (!t) return; if (t.type === 'checkbox') S[k] = t.checked = false; else S[k] = t.value = ''; }); if (d.reset === 'm') drawMethods(true); else drawTiles(true); save(); }
  });
  root.addEventListener('toggle', function(e) { var k = e.target.dataset && e.target.dataset.det; if (k && !!S.open[k] !== e.target.open) { S.open[k] = e.target.open; save(); } }, true);
  // Redraw when the player, a tick, Ironman mode or live prices change
  function sig() { return [ironmanMode, JSON.stringify(playerStats), playerXP && JSON.stringify(playerXP), playerQP, completedSet.size, PR.ts, Object.keys(window.GE_PRICES || {}).length].join(); }
  var was = sig(); drawAll(); loadPrices();
  setInterval(function() { var n = sig(); if (n === was) return; was = n; if (!S.cur) $('sg-cur').value = myLevel(); drawAll(); }, 400);
})();
