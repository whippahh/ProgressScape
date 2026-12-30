// ============================================================
// MONEY MAKER FINDER (money.html)
// Methods come from methods_data.js and their live numbers from methods.js. Levels and quests come from shared.js.
// Saves only its own filters, in 'ps_money'.
// ============================================================
(function() {
  'use strict';
  var WIKI = 'https://oldschool.runescape.wiki/', EFF = ['', 'Low effort', 'Medium effort', 'High effort'], PAGE = 25;
  var BASE = { tab: 'hour', c: '', s: '', e: '', cash: '', goes: '3', sort: 'gp', can: true, safe: true, own: true, nowild: false, f2p: false, alch: false };
  var S = Object.assign({ im: null }, BASE), q = '', open = null, shown = PAGE, ready = false, failed = false, rows = [];
  try { var old = JSON.parse(localStorage.getItem('ps_money') || '{}') || {}; Object.keys(S).forEach(function(k) { if (k in old && (k === 'im' || typeof old[k] === typeof S[k])) S[k] = old[k]; }); } catch (e) {}

  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function(c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function save() { try { localStorage.setItem('ps_money', JSON.stringify(S)); } catch (e) {} }
  function num(n) { return Math.round(n).toLocaleString('en-GB'); }
  function gp(n) { var a = Math.abs(n), t = a >= 1e9 ? (a / 1e9).toFixed(2) + 'B' : a >= 1e6 ? (a / 1e6).toFixed(2) + 'M' : a >= 1e4 ? Math.round(a / 1e3) + 'k' : num(a); return (n < 0 ? '−' : '') + t; }
  function amt(n) { return n >= 100 ? num(n) : n >= 10 ? n.toFixed(0) : n >= 1 ? String(+n.toFixed(1)) : n.toFixed(2); }
  function iron() { return S.im == null ? ironmanMode : S.im; }
  function known() { return Object.keys(playerStats).some(function(k) { return k !== 'hitpoints' && playerStats[k] > 1; }); }
  function quest(id) { var e = SPINE_DATA.find(function(x) { return x.order === id; }); return e ? e.name.replace('Recipe for Disaster/', 'RFD: ') : ''; }
  function mins(m) { return m < 90 ? num(m) + ' minutes' : m < 1440 ? +(m / 60).toFixed(1) + ' hours' : m === 1440 ? 'day' : +(m / 1440).toFixed(1) + ' days'; }
  function timed(m) { return !!m.ev || m.day > 0 && m.day < 4; }
  function text(m) { return (m.n + ' ' + (m.p || '') + ' ' + (m.s || '') + ' ' + (m.it || []).map(function(id) { return METHOD_ITEMS[id][0]; }).join(' ')).toLowerCase(); }
  function title(n) { n = n.replace(/^(Killing|Completing|Slaying) (the )?(?=.)/, ''); return n.charAt(0).toUpperCase() + n.slice(1); }
  function base(w) { return w.m.s && w.m.src !== 'w' ? w.m.id : w.m.n.replace(/ \([^)]*\)/g, '').toLowerCase(); }
  // The number a method is ranked by: gp an hour after buy limits, or gp a day for timed runs
  function worth(w) { return S.tab === 'timed' ? w.day : w.v.real; }

  // ---- work out the list ----
  function build() {
    var im = iron(), me = known(), lost = 0;
    var all = PSMethods.list({ ironman: im, alch: S.alch, level: me ? undefined : 99 }, function(m, v) {
      if (timed(m) !== (S.tab === 'timed') || v.gp == null || v.gp <= 0) return false;
      return !(m.s === 'Farming' && m.src === 'g' && /^Grimy/.test(m.n));   // the wiki's herb runs cover these
    });
    // One activity can sit under two skills: keep the better row
    var best = {}; all.forEach(function(w) { var k = w.m.same; if (k && (!best[k] || w.v.real > best[k].v.real)) best[k] = w; });
    all = all.filter(function(w) { return !w.m.same || best[w.m.same] === w; });
    all.forEach(function(w) { w.goes = w.m.ev ? Math.min(+S.goes, 1440 / Math.max(w.m.ev[0], w.m.ev[1])) : 0; w.day = w.m.ev ? w.v.each * w.goes : w.v.gp * (w.m.day || 0); });
    rows = all.filter(function(w) {
      var m = w.m, v = w.v;
      if (S.c && m.c !== S.c && !(m.ev && S.tab === 'timed')) return false;
      if (S.s && m.s !== S.s && !(m.x2 && m.x2[S.s]) && !(m.ev && m.k && m.k[S.s])) return false;
      if (S.e && !(m.e && m.e <= +S.e)) return false;
      if (S.nowild && m.wild || S.f2p && !m.f) return false;
      if (q && text(m).indexOf(q) < 0) return false;
      if (!im && S.cash && v.cost > +S.cash) return false;
      if (im && S.own && v.supplies) return false;
      if (me && S.can && !(w.can.ok && !(m.c === 'Combat' && w.can.low.length)) || !im && S.safe && risk(w).length) { lost++; return false; }
      return true;
    });
    rows.sort(function(a, b) { return S.sort === 'xp' ? xp(b) - xp(a) : S.sort === 'cost' ? a.v.cost - b.v.cost || worth(b) - worth(a) : worth(b) - worth(a); });
    rows.lost = lost;
    if (S.sort === 'steady') rows.sort(function(a, b) { return worth(b) - rare(b) - worth(a) + rare(a); });
  }
  // Versions of one method, like a raid with 2, 3 or 4 players, share a row. The best placed one leads it
  function group() {
    var by = {}, out = [];
    rows.forEach(function(w) { var k = base(w); if (by[k]) by[k].ways.push(w); else { by[k] = w; w.ways = [w]; out.push(w); } });
    var n = rows.length, lost = rows.lost; rows = out; rows.lost = lost; rows.n = n;
  }
  function xp(w) { return S.s && w.m.s !== S.s ? w.m.x2 && w.m.x2[S.s] || 0 : w.v.xp || 0; }
  // The part of the profit that comes from drops you'd see less than once in 5 hours. Mains only
  function rare(w) {
    if (iron() || w.m.ev || timed(w.m)) return 0;
    return w.v.items.reduce(function(t, k) { return t + (k[1] > 0 && k[1] < .2 ? k[1] * PSMethods.price(k[0]) * .98 : 0); }, 0);
  }
  function risk(w) {
    var v = w.v, r = [];
    if (v.nobuy) r.push('Hard to buy'); if (v.thin) r.push('Slow to sell'); if (v.tight) r.push('Thin margin'); if (w.m.un) r.push('Rate unconfirmed');
    return r;
  }

  // ---- drawing ----
  var ICON = { Combat: 'M4 3l9 9 2-2 2 2-3 3 4 4-2 2-4-4-3 3-2-2 2-2-9-9V3z', Skilling: 'M3 9c5-6 13-6 18 0l-3 2c-1-1-2-2-4-2v12h-4V9C8 9 6 10 5 11z', Collecting: 'M8 3h8l-2 4c5 3 6 7 6 10 0 3-2 4-4 4H8c-2 0-4-1-4-4 0-3 1-7 6-10z', Processing: 'M9 3h6v5l5 9c1 2 0 4-2 4H6c-2 0-3-2-2-4l5-9z', Recurring: 'M12 3a9 9 0 109 9h-3a6 6 0 11-6-6v3l5-4.500L12 0z' };
  // n: an item number, or the name of a picture in img/wiki
  function img(n, cls) { return '<span class="mm-pic ' + (cls || '') + '"><img src="' + (isNaN(n) ? 'img/wiki/' + encodeURIComponent(n.replace(/ /g, '_')) + '.png' : 'img/item/' + n + '.webp') + '" alt="" loading="lazy" onload="this.parentNode.classList.add(\'ok\')" onerror="this.remove()"></span>'; }
  // Items made, worth the most first
  function loot(w) {
    var im = iron();
    return w.v.items.filter(function(k) { return k[1] > 0; }).map(function(k) { return [k[0], k[1] * (im ? METHOD_ITEMS[k[0]][2] : PSMethods.price(k[0])), k[1]]; }).sort(function(a, b) { return b[1] - a[1]; });
  }
  // The monster, or the item that brings in the most. The kind's own symbol sits behind it in case the picture can't load
  function pic(w) {
    var L = loot(w), n = w.m.pic || (L.length ? L[0][0] : 'Coins 10000');
    return img(n, w.m.pic ? 'big' : '').replace('><img', '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICON[w.m.c] || ICON.Skilling) + '"/></svg><img');
  }
  function strip(w) {   // small pictures of what you get
    var L = loot(w); if (!w.m.pic && L.length) { var first = L[0][0]; L = L.filter(function(k) { return k[0] !== first; }); }
    L = L.filter(function(k, i) { return L.findIndex(function(x) { return x[0] === k[0]; }) === i; }).slice(0, 5); if (!L.length) return '';
    return '<span class="mm-loot">' + L.map(function(k) { return '<i title="' + esc(METHOD_ITEMS[k[0]][0]) + '">' + img(k[0], 'sm') + '</i>'; }).join('') + '</span>';
  }
  // How it compares with the best in the list. The striped part comes from rare drops
  function bar(w, top) {
    var x = worth(w), ra = Math.min(x, Math.max(0, rare(w))), a = Math.max(.6, (x - ra) / top * 100), b = ra / top * 100;
    return '<span class="mm-bar2" aria-hidden="true"><i style="width:' + a.toFixed(1) + '%"></i>' + (b > .3 ? '<i class="ra" style="width:' + b.toFixed(1) + '%"></i>' : '') + '</span>';
  }
  function sub(w) {
    var m = w.m, t = [];
    if (m.s) t.push(m.s + (m.l > 1 ? ' ' + (iron() && m.iml != null ? m.iml : m.l) : '')); else t.push(m.c === 'Recurring' ? 'Timed run' : m.c);
    if (w.ways.length > 1) t.push(w.ways.length + ' ways');
    if (m.p) t.push(m.p); if (m.e) t.push(EFF[m.e]);
    if (m.ev) t.push('every ' + mins(m.ev[0]));
    return t.join(' · ');
  }
  function tags(w) {
    var t = risk(w).map(function(x) { return ['w', x]; });
    if (w.m.wild) t.push(['w', 'Wilderness']); if (w.v.supplies && iron()) t.push(['w', 'Needs supplies']);
    if (!iron() && w.v.hours < 3.9 && !timed(w.m)) t.push(['', 'Buy limit: ' + (w.v.hours < 1 ? Math.max(1, Math.round(w.v.hours * 60)) + ' min' : +w.v.hours.toFixed(1) + ' h') + ' in every 4']);
    if (known() && !S.can) { if (!w.can.ok) t.push(['w', 'Not unlocked']); else if (w.can.low.length) t.push(['w', 'Below recommended levels']); }
    return t.map(function(x) { return '<span class="mm-tag ' + x[0] + '">' + x[1] + '</span>'; }).join('');
  }
  function right(w) {
    var x = xp(w), u = S.tab === 'timed' ? 'gp a day' : 'gp an hour';
    return '<span class="mm-gp"><b>' + gp(worth(w)) + '</b><small>' + u + (S.tab !== 'timed' && x ? '<br>' + (x >= 1e4 ? Math.round(x / 1e3) + 'k' : num(x)) + ' XP' : '') + '</small></span>';
  }
  function detail(w) {
    var m = w.m, v = w.v, im = iron(), h = '', per = m.ev ? ' for one go' : ' an hour';
    function side(sign) {
      var L = v.items.filter(function(k) { return k[1] * sign > 0; }).map(function(k) { var n = Math.abs(k[1]); return [METHOD_ITEMS[k[0]][0], n, n * (im ? METHOD_ITEMS[k[0]][2] : PSMethods.price(k[0]))]; }).sort(function(a, b) { return b[2] - a[2]; });
      var fixed = im ? 0 : v.coins * sign > 0 ? Math.abs(v.coins) : 0; if (fixed) L.push([sign < 0 ? 'Coins, fees and charges' : 'Coins and loot you can\'t sell', null, fixed]);
      if (!L.length) return '';
      return '<div><h3>' + (sign < 0 ? 'Used' : 'Made') + per + '</h3><ul>' + L.slice(0, 8).map(function(k) { return '<li><span>' + (k[1] == null ? esc(k[0]) : k[1] < .2 ? esc(k[0]) + ', 1 every ' + num(1 / k[1]) + (m.ev ? ' goes' : ' hours') : amt(k[1]) + ' × ' + esc(k[0])) + '</span><span>' + gp(k[2]) + '</span></li>'; }).join('') + (L.length > 8 ? '<li><span>' + (L.length - 8) + ' more</span><span>' + gp(L.slice(8).reduce(function(t, k) { return t + k[2]; }, 0)) + '</span></li>' : '') + '</ul></div>';
    }
    if (known() && !w.can.ok) h += '<p class="mm-bad">You still need: ' + w.can.skills.map(function(k) { return k[2] + ' ' + k[0] + ' (you have ' + k[1] + ')'; }).concat(w.can.quests.map(quest)).map(esc).join(', ') + '.</p>';
    if (known() && w.can.low.length) h += '<p>The wiki recommends: ' + w.can.low.map(function(k) { return k[2] + ' ' + k[0] + ' (you have ' + k[1] + ')'; }).join(', ') + '.</p>';
    if (!known()) { var need = Object.keys(m.k || {}).map(function(k) { return m.k[k] + ' ' + k; }).concat((m.q || []).map(quest)); if (need.length) h += '<p>Needs: ' + need.map(esc).join(', ') + '.</p>'; }
    if (w.lead && w.lead.ways.length > 1) h += '<div class="mm-ways">' + w.lead.ways.map(function(x) { var t = /\(([^)]*)\)[^(]*$/.exec(x.m.n); return '<button type="button" data-way="' + x.m.id + '" aria-pressed="' + (x === w) + '">' + esc(t ? t[1].charAt(0).toUpperCase() + t[1].slice(1) : 'Standard') + ' <b>' + gp(worth(x)) + '</b></button>'; }).join('') + '</div>';
    if (m.st && !completedSet.has(m.st)) h += '<p>You need to have started ' + esc(quest(m.st)) + '.</p>';
    if (m.ev) h += '<p>' + gp(v.each) + ' gp each go, ' + mins(m.ev[1]) + ' of your time. You can do it again after ' + mins(m.ev[0]) + '. Counted ' + +w.goes.toFixed(1) + (w.goes === 1 ? ' time' : ' times') + ' a day.</p>';
    else if (timed(m)) h += '<p>About ' + mins(m.day * 60) + ' of play a day, checking patches through the day.</p>';
    if (!im && v.stop && v.hours < 3.9) h += '<p>' + esc(METHOD_ITEMS[v.stop][0]) + ' has a buy limit of ' + num(METHOD_ITEMS[v.stop][1]) + ' every 4 hours. It makes ' + gp(v.gp) + ' an hour while your supplies last, or ' + gp(v.real) + ' spread over the 4 hours.</p>';
    var ra = rare(w); if (ra > v.real * .15) h += '<p>' + (ra >= v.real ? 'All of the profit comes from rare drops. Between them you lose about ' + gp(ra - v.real) + ' an hour.' : 'Between rare drops you make about ' + gp(v.real - ra) + ' an hour. The rest is an average over many hours.') + '</p>';
    if (v.nobuy) h += '<p>Players don\'t trade enough of the supplies to keep this going.</p>'; if (v.thin) h += '<p>You would make more than players buy in a day, so expect to sell slowly or for less.</p>';
    if (v.tight) h += '<p>A 3% change in prices would swing this profit by half or more. Check the prices in game first.</p>';
    if (im) h += v.how === 'wiki' ? '<p>The gp is the wiki\'s ironman estimate.</p>' : '<p>Coins plus the high alch value of the best loot. ' + (S.alch && m.c === 'Skilling' && !v.supplies && !m.ev ? 'Alching is counted as done while you play.' : 'Time to cast is included, at 1,200 an hour.') + (v.supplies ? ' You have to gather the supplies yourself, and that time isn\'t counted.' : '') + '</p>';
    var io = side(-1) + side(1); if (io) h += '<div class="mm-io">' + io + '</div>' + (im ? '<p class="mm-n"><small>Values here are high alch values. Cheaper items are listed but not counted in the gp.</small></p>' : '');
    var g = m.s && m.src !== 'w' ? { Attack: 'melee', Strength: 'melee', Defence: 'melee' }[m.s] || m.s.toLowerCase() : '', L = [];
    if (m.w) L.push('<a href="' + WIKI + (m.w.charAt(0) === '/' ? m.w.slice(1) : 'w/Money_making_guide/' + encodeURIComponent(m.w.replace(/ /g, '_'))) + '" target="_blank" rel="noopener">How to do it, on the wiki</a>' + (m.d && m.d < '2025' ? ' (last edited ' + m.d.slice(0, 4) + ')' : ''));
    if (g) L.push('<a href="skill-' + g + '.html">' + (g === 'melee' ? 'Melee' : m.s) + ' guide</a>');
    return '<div class="mm-det">' + h + (L.length ? '<p>' + L.join(' · ') + '</p>' : '') + '</div>';
  }
  function draw() {
    var im = iron(), me = known(), t = S.tab === 'timed';
    document.querySelectorAll('[data-im]').forEach(function(b) { b.setAttribute('aria-pressed', !!+b.dataset.im === im); });
    document.querySelectorAll('.mm-seg [data-tab]').forEach(function(b) { b.setAttribute('aria-pressed', b.dataset.tab === S.tab); });
    $('mm-form').querySelectorAll('[data-main]').forEach(function(e) { e.hidden = im; }); $('mm-form').querySelectorAll('[data-iron]').forEach(function(e) { e.hidden = !im || e.hasAttribute('data-hour') && t; }); $('mm-form').querySelectorAll('[data-timed]').forEach(function(e) { e.hidden = !t; });
    $('mm-can-l').hidden = !me;
    $('mm-sub').textContent = (im ? 'What ironmen can really make, from coins and alching.' : 'Every method ranked by live Grand Exchange prices, after tax and buy limits.') + (me ? ' Set to your levels and quests.' : ' Load your name on the home page to see only what you can do. Until then, rates are for level 99.');
    if (!ready && !im) { $('mm-list').innerHTML = '<li class="mm-none">' + (failed ? 'Couldn\'t load prices. Check your connection and reload the page.' : 'Loading prices…') + '</li>'; $('mm-top').innerHTML = $('mm-count').textContent = ''; $('mm-show').hidden = true; return; }
    build(); group();
    // The picks follow the filters, so they always match the list below
    var by = rows.slice().sort(function(a, b) { return worth(b) - worth(a); }), noncb = by.find(function(w) { return w !== by[0] && w.m.c !== 'Combat'; }), low = by.find(function(w) { return w !== by[0] && w !== noncb && w.m.e === 1; });
    $('mm-top').innerHTML = (t ? [['Best timed run', by[0]], ['Second best', by[1]], ['Third best', by[2]]] : [['Best overall', by[0]], [by[0] && by[0].m.c !== 'Combat' ? 'Next best without combat' : 'Best without combat', noncb], [[by[0], noncb].some(function(w) { return w && w.m.e === 1; }) ? 'Next best low effort' : 'Best low effort', low]]).filter(function(p) { return p[1]; }).map(function(p) {
      return '<button type="button" class="mm-pick k-' + p[1].m.c + '" data-go="' + p[1].m.id + '"><small>' + p[0] + '</small>' + pic(p[1]) + '<span><b>' + esc(title(p[1].m.n)) + '</b><strong>' + gp(worth(p[1])) + '</strong> ' + (t ? 'a day' : 'an hour') + '</span></button>';
    }).join('');
    $('mm-count').textContent = num(rows.n) + (rows.n === 1 ? ' method' : ' methods') + (rows.lost ? ', ' + num(rows.lost) + ' more hidden by ' + (me && S.can && !im && S.safe ? '"Only what I can do" and "Hide risky ones"' : me && S.can ? '"Only what I can do"' : '"Hide risky ones"') : '');
    var top = by.length ? worth(by[0]) : 1;
    $('mm-note').hidden = im; $('mm-key').hidden = im || t || !rows.some(function(w) { return rare(w) > 0; });
    $('mm-list').innerHTML = rows.slice(0, shown).map(function(w, i) {
      var x = w.ways.find(function(k) { return k.m.id === open; }), o = !!x, m = w.m;
      if (x) x.lead = w;
      return '<li id="m-' + m.id + '" class="k-' + m.c + '"><button type="button" class="mm-row" data-id="' + m.id + '" aria-expanded="' + o + '"><span class="mm-rank">' + (i + 1) + '</span>' + pic(w) + '<span class="mm-n"><b>' + esc(title(w.ways.length > 1 ? m.n.replace(/ \([^)]*\)/g, '') : m.n)) + '</b><small>' + esc(sub(w)) + '</small>' + strip(w) + tags(w) + '</span>' + right(w) + bar(w, top) + '</button>' + (o ? detail(x) : '') + '</li>';
    }).join('') || '<li class="mm-none">Nothing matches. Try clearing the filters.</li>';
    $('mm-show').hidden = rows.length <= shown;
  }
  function controls() {
    ['c', 's', 'e', 'cash', 'goes', 'sort'].forEach(function(k) { $('mm-' + k).value = S[k]; });
    ['can', 'safe', 'own', 'nowild', 'f2p', 'alch'].forEach(function(k) { $('mm-' + k).checked = S[k]; });
  }

  // ---- page ----
  var sk = {}; METHODS.forEach(function(m) { if (m.s) sk[m.s] = 1; });
  $('mm-s').innerHTML = '<option value="">Any</option>' + Object.keys(sk).sort().map(function(s) { return '<option>' + s + '</option>'; }).join('');
  $('mm-form').addEventListener('submit', function(e) { e.preventDefault(); });
  $('mm-form').addEventListener('input', function(e) {
    var k = e.target.id.slice(3); shown = PAGE; open = null;
    if (k === 'q') q = e.target.value.trim().toLowerCase(); else S[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    save(); draw();
  });
  document.querySelector('.mm-bar').addEventListener('click', function(e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.im) S.im = !!+b.dataset.im === ironmanMode ? null : !!+b.dataset.im; else S.tab = b.dataset.tab;
    open = null; shown = PAGE; save(); draw();
  });
  $('mm-list').addEventListener('click', function(e) {
    var y = e.target.closest('[data-way]'); if (y) { open = y.dataset.way; draw(); return; }
    var b = e.target.closest('.mm-row'); if (!b) return;
    open = b.getAttribute('aria-expanded') === 'true' ? null : b.dataset.id; if (open) psTrack('money_open', { kind: S.tab }); draw();
    var n = document.querySelector('.mm-row[data-id="' + b.dataset.id + '"]'); if (n) n.focus({ preventScroll: true });
  });
  $('mm-top').addEventListener('click', function(e) {
    var b = e.target.closest('[data-go]'); if (!b) return;
    psTrack('money_open', { kind: 'top_pick' }); open = b.dataset.go; shown = Math.max(shown, rows.findIndex(function(w) { return w.m.id === open; }) + 1); draw();
    var li = $('m-' + open); if (li) li.scrollIntoView({ block: 'center' });
  });
  $('mm-show').addEventListener('click', function() { shown += PAGE * 2; draw(); });
  $('mm-clear').addEventListener('click', function() { var t = S.tab; Object.assign(S, BASE, { tab: t }); q = $('mm-q').value = ''; shown = PAGE; open = null; controls(); save(); draw(); });
  document.addEventListener('ps:data', draw);   // a lookup, a tick or the Ironman switch
  if (innerWidth <= 760) $('mm-more').open = false;
  controls(); draw();
  PSMethods.load(function(ok) { ready = ok; failed = !ok; draw(); });
})();
