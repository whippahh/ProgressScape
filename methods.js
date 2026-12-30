// ============================================================
// methods.js — ProgressScape
// Works out live gp and XP for the rows in methods_data.js, and whether a player can do them.
// Load after shared.js and methods_data.js. Changes no saved progress: it only keeps its own copy of prices.
//
//   PSMethods.load(done)          get prices, then call done(true or false)
//   PSMethods.at(m, opts)         the numbers for one method: see below
//   PSMethods.can(m, opts)        what the loaded player is missing: { ok, skills: [[skill, have, need]], quests: [entry id],
//                                 low: [[skill, have, recommended]] }. Leave out bosses with anything in low: the wiki seldom lists a hard minimum
//   PSMethods.list(opts, keep)    every method the opts allow, as [{ m, v, can }]. keep(m, v, can) can drop more
//   opts: { level: skill level to work at (default the player's), ironman: true or false (default the site's setting),
//           alch: true if they alch while they play, so ironman alching takes no extra time (skilling only) }
// ============================================================
var PSMethods = (function() {
  var KEY = 'ps_method_prices2', HOUR = 3600000, PR = { ts: 0, p: {} }, byId = {};
  METHODS.forEach(function(m) { byId[m.id] = m; });

  // ---- prices: the last hour's average if enough traded, else the last day's. Kept for an hour ----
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
  function setPrices(got, ts) {
    var p = {};
    Object.keys(METHOD_ITEMS).forEach(function(id) { p[id] = fair(got.hour[id], got.six[id], got.days.map(function(d) { return d[id]; })); });
    PR = { ts: ts, p: p };
  }
  function load(done) {
    var old = null; try { old = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (old && old.p && Date.now() - old.ts < HOUR && Object.keys(METHOD_ITEMS).every(function(id) { return id in old.p; })) { PR = old; done(true); return; }
    getPrices().then(function(got) {
      setPrices(got, Date.now());
      try { localStorage.setItem(KEY, JSON.stringify(PR)); } catch (e) {}
      return true;
    }).catch(function() { if (old && old.p) PR = old; return !!(old && old.p); }).then(done);   // offline: an older copy if there is one
  }
  function price(id) { return PR.p[id] ? PR.p[id][0] : 0; }
  function sell(id) { var p = price(id); return METHOD_ITEMS[id][3] ? p : p - Math.min(5000000, Math.floor(p * .02)); }   // after the 2% tax

  // ---- the player ----
  function iron(o) { return o && o.ironman != null ? o.ironman : typeof ironmanMode !== 'undefined' && ironmanMode; }
  function have(skill) {
    if (skill === 'Quest points') return typeof playerQP !== 'undefined' ? playerQP || 0 : 0;
    if (skill === 'Combat') return getCombatLevel();
    return parseInt(playerStats[skill.toLowerCase()]) || 1;
  }
  function needs(m, o) { return iron(o) && m.iml != null ? m.iml : m.l || 1; }

  // XP an hour, fixed gp and item amounts at a level: a straight line between the two nearest levels in the row
  function row(m, o) {
    var im = iron(o) && m.im, it = im && m.im[0] ? m.im[0] : m.it || [], R = im ? m.im[1] : m.r;
    var lv = Math.max(needs(m, o), Math.min(99, o && o.level || (m.s ? have(m.s) : 1))), a = R[0], b = null;
    R.forEach(function(r) { if (r[0] <= lv) a = r; else if (!b) b = r; });
    var f = b && lv > a[0] ? (lv - a[0]) / (b[0] - a[0]) : 0;
    return { it: it, v: a.map(function(x, i) { return f ? x + (b[i] - x) * f : x; }) };
  }

  // The numbers for one method.
  //   xp     XP an hour in m.s          items  [[item id, amount an hour]], below zero is used up
  //   gp     profit an hour, or null when it can't be known (own supplies or a missing price). Ironmen: see ironGp
  //   real   profit an hour once buy limits are spread over the day. Rank by this, not gp
  //   hours  hours you can keep going in every 4 before a buy limit stops you      stop  the item that does it
  //   cost   gp of supplies used in an hour
  //   nobuy  uses more than players trade      thin  makes more than players trade (only counts items that matter to the profit)
  //   tight  a 3% move in prices would change the profit by half or more, so treat gp as a guess
  //   each   recurring methods: profit for one go. gp is then an hour of doing it, and perDay the most you could make in a day
  function at(m, o) {
    var x = row(m, o), im = iron(o), sold = 0, cost = 0, lost = false, every = m.ev ? 60 / m.ev[1] : 1;
    var v = { xp: x.v[1], items: x.it.map(function(id, i) { return [id, x.v[i + 3]]; }).filter(function(q) { return q[1]; }), hours: 4, stop: 0, nobuy: false, thin: false };
    v.items.forEach(function(q) {
      if (!price(q[0])) { if (Math.abs(q[1]) >= .5) lost = true; return; }
      if (q[1] > 0) sold += q[1] * sell(q[0]); else cost -= q[1] * price(q[0]);
    });
    var day = m.day || (m.ev ? 1440 / Math.max(m.ev[0], m.ev[1]) : 4);   // hours, or goes, a day
    v.items.forEach(function(q) {
      var n = Math.abs(q[1]), worth = n * price(q[0]), trade = PR.p[q[0]] ? PR.p[q[0]][1] : 0, limit = METHOD_ITEMS[q[0]][1];
      if (n * day > trade) { if (q[1] < 0) v.nobuy = v.nobuy || worth > 1000; else v.thin = v.thin || worth > sold * .1; }
      if (q[1] < 0 && limit && !m.ev && !m.day && limit / n < v.hours) { v.hours = limit / n; v.stop = q[0]; }
    });
    v.cost = cost; v.coins = x.v[2];
    var g = im ? ironGp(m, x, v, o) : m.own || lost || !PR.ts && v.items.length ? null : sold - cost + x.v[2];
    v.tight = !im && g != null && (sold + cost) * .03 > Math.abs(g) / 2;
    if (m.ev) { v.each = g; v.perDay = g == null ? null : g * day; }
    v.gp = g == null ? null : g * every; v.real = v.gp > 0 ? v.gp * v.hours / 4 : v.gp;
    return v;
  }

  // Ironmen can't sell to players. The wiki's ironman figure if it has one, else coins plus the high alch value of what
  // the method makes, at 1,200 casts an hour on top of the method itself. Dearest first, and it stops once casting on the
  // next item would earn less than going back to the method. Nothing under 200 counts.
  // Sets v.how: 'wiki' or 'alch', and v.supplies when it uses up materials you'd have to gather first (their time isn't counted)
  function ironGp(m, x, v, o) {
    v.cost = 0; v.hours = 4; v.stop = 0; v.nobuy = v.thin = false;
    if (m.ig) { v.how = 'wiki'; return m.ig; }
    var top = m.r[m.r.length - 1][1], coins = m.ic == null ? x.v[2] : m.ic * (m.s && top ? x.v[1] / top : 1), total = coins, casts = 0, stock = [];
    v.items.forEach(function(q) {
      var a = METHOD_ITEMS[q[0]][2];
      if (q[1] > 0 && a >= 200) stock.push([a, q[1]]);
      if (q[1] < 0 && (!PR.ts || -q[1] * price(q[0]) > 50000)) v.supplies = true;   // no prices yet: assume they cost something
    });
    v.how = 'alch';
    if (o && o.alch && m.c === 'Skilling' && !v.supplies && !m.ev) {   // up to 1,200 casts fitted in around the method
      stock.sort(function(a, b) { return b[0] - a[0]; }).forEach(function(k) { var n = Math.min(k[1], 1200 - casts); total += k[0] * n; casts += n; });
      return total || null;
    }
    stock.sort(function(a, b) { return b[0] - a[0]; }).forEach(function(k) { if (m.ev || k[0] * 1200 > total / (1 + casts / 1200)) { total += k[0] * k[1]; casts += k[1]; } });
    return total ? total / (m.ev ? 1 : 1 + casts / 1200) : null;
  }

  function can(m, o) {
    var out = { ok: true, skills: [], quests: [], low: [] }, k = Object.assign({}, m.k);
    if (m.s) k[m.s] = Math.max(k[m.s] || 0, needs(m, o));
    Object.keys(k).forEach(function(s) { var h = have(s); if (h < k[s]) out.skills.push([s, h, k[s]]); });
    Object.keys(m.kr || {}).forEach(function(s) { var h = have(s); if (h < m.kr[s] && s !== m.s) out.low.push([s, h, m.kr[s]]); });
    (m.q || []).forEach(function(id) { if (!completedSet.has(id)) out.quests.push(id); });
    out.ok = !out.skills.length && !out.quests.length;
    return out;
  }

  function list(o, keep) {
    var im = iron(o), out = [];
    METHODS.forEach(function(m) {
      if (m.only === (im ? 'main' : 'im')) return;
      var w = { m: m, v: at(m, o), can: can(m, o) };
      if (!keep || keep(m, w.v, w.can)) out.push(w);
    });
    return out;
  }
  return { load: load, at: at, can: can, list: list, get: function(id) { return byId[id]; }, price: price, setPrices: setPrices, stamp: function() { return PR.ts; } };
})();
