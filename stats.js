// MY STATS (stats.html). Reads the same saved data and history as the rest of the site.
var _st = { metric: 'total_xp', range: 90, went: 30, sort: '', open: '', days: [], events: [], rsn: '', all: false };
var $st = function(id) { return document.getElementById('st-' + id); };

// Change over the last n days for one number, using the nearest saved days that have it
function stGain(n, f) {
  var cut = new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), has = _st.days.filter(function(d) { return psHistValue(d, f) != null; });
  if (has.length < 2) return null;
  var from = has[0], to = has[has.length - 1]; has.forEach(function(d) { if (d.day <= cut) from = d; });
  return from === to || to.day < cut ? null : psHistValue(to, f) - psHistValue(from, f); }
// Small game pictures. If one fails to load it leaves a gap, so the names stay lined up
function stIc(u) { return '<img class="st-ic" src="' + (/^(https?:|img\/)/.test(u) ? u : PS_WIMG + u) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">'; }
var ST_IC = { quest: 'Quest_point_icon.png', diary: 'Achievement_Diaries.png', boss: 'Skull_%28status%29_icon.png', unlock: 'Member_icon.png', act: 'Minigame_map_icon.png', ca: 'Combat_Achievements_-_hard_tier_icon.png', log: 'Collection_log.png', clue: 'Clue_scroll_%28hard%29.png' };
function stBossPic(e) { var r = e && bossFor(e); return r && r.image ? psBossImg(r.image) : ''; }
function stBar(p) { return '<div class="hm-bar"><i style="width:' + Math.max(0, Math.min(100, p)).toFixed(1) + '%"></i></div>'; }
function stRow(name, done, tot, href, extra) {
  return '<' + (href ? 'a href="' + href + '"' : 'div') + ' class="st-b"><span>' + name + '</span>' + stBar(tot ? done / tot * 100 : 0) + '<span><b>' + done.toLocaleString() + '</b> of ' + tot.toLocaleString() + (extra || '') + '</span></' + (href ? 'a' : 'div') + '>'; }
function stBtns(cur, list, fn) { return '<div class="st-r">' + list.map(function(r) { return '<button type="button" aria-pressed="' + (cur === r[0]) + '" onclick="' + fn + '(' + r[0] + ')">' + r[1] + '</button>'; }).join('') + '</div>'; }

function stTop() {
  var rsn = psGetLastRsn(), list = getActiveData(), seen = {}, u = list.filter(function(e) { if (seen[e.order]) return false; seen[e.order] = 1; return true; });
  var done = u.filter(function(e) { return completedSet.has(e.order); }).length, tl = getTotalLevel(), xp = psTotalXP(), w = stGain(7, 'total_xp'), wl = stGain(7, 'total_level'), rk = playerRanks.overall;
  $st('name').textContent = rsn || 'My Stats';
  $st('sub').innerHTML = rsn ? done + ' of ' + u.length + ' done on <a class="hm-link" href="progression.html">Progression</a>' : 'Look yourself up to fill this in, or edit your levels by hand. <button type="button" class="hm-link" onclick="psOpenLookup()">Look up player</button>';
  var n = function(l, v, s, up, t) { return '<div' + (t ? ' title="' + t + '"' : '') + '><small>' + l + '</small><b>' + v + '</b><i' + (up ? ' class="st-up"' : '') + '>' + s + '</i></div>'; };
  $st('nums').innerHTML = n('Total level', tl.toLocaleString(), wl > 0 ? '+' + wl + ' this week' : (SKILLS.length * 99 - tl) + ' from max', wl > 0) + n('Total XP', xp ? psFmtXp(xp) : '—', w > 0 ? '+' + psFmtXp(w) + ' this week' : '', true, xp ? Math.floor(xp).toLocaleString() + ' XP' : '') +
    n('Combat', getCombatLevel(), '') + n('Quest points', playerQP || 0, 'of 357') + n('Rank', rk ? rk.toLocaleString() : '—', ''); }

function stSkills() {
  var rows = SKILLS.map(function(s, i) {
    var k = s.name.toLowerCase(), xp = playerXP[k], lv = parseInt(playerStats[k]) || 1;
    return { i: i, s: s, k: k, lv: lv, xp: xp == null ? null : xp, wk: stGain(7, 'xp:' + s.name), rank: playerRanks[k] }; });
  if (_st.sort) rows.sort(function(a, b) { return (b[_st.sort] || 0) - (a[_st.sort] || 0) || a.i - b.i; });
  var th = function(f, l) { return '<th scope="col"><button type="button" data-s="' + f + '" aria-pressed="' + (_st.sort === f) + '">' + l + '</button></th>'; };
  $st('skills').innerHTML = '<thead><tr>' + th('', 'Skill') + th('lv', 'Level') + th('xp', 'XP') + th('wk', 'This week') + '</tr></thead><tbody>' + rows.map(function(r) {
    var on = _st.open === r.k, h = '<tr data-k="' + r.k + '"><td><button type="button" aria-expanded="' + on + '"><img src="' + r.s.icon + '" alt="">' + r.s.name + '</button></td><td class="lv' + (r.lv >= 99 ? ' m' : '') + '">' + r.lv + '</td><td class="x">' + (r.xp == null ? '—' : Math.floor(r.xp).toLocaleString()) + '</td><td class="' + (r.wk > 0 ? 'st-up' : 'n') + '">' + (r.wk > 0 ? '+' + psFmtXp(r.wk) : '—') + '</td></tr>';
    if (!on) return h;
    var x = r.xp || PS_XP_TABLE[r.lv - 1], lv = psLevelFromXp(x), a = PS_XP_TABLE[lv - 1], b = lv < 99 ? PS_XP_TABLE[lv] : 2e8;
    return h + '<tr class="st-det"><td colspan="4">' + stBar((x - a) / (b - a) * 100) + '<p><b>' + Math.ceil(b - x).toLocaleString() + ' XP</b> to ' + (lv < 99 ? 'level ' + (lv + 1) : '200M') +
      (lv < 98 ? ', <b>' + Math.ceil(PS_XP_TABLE[98] - x).toLocaleString() + '</b> to 99' : '') + '. ' + (r.rank ? 'Rank <b>' + r.rank.toLocaleString() + '</b>.' : 'Unranked.') + '</p><button type="button" class="hm-link" data-g="xp:' + r.s.name + '">Show on the graph</button></td></tr>'; }).join('') + '</tbody>';
  var L = rows.map(function(r) { return r.lv; }), c = function(f) { return L.filter(f).length; };
  $st('foot').innerHTML = '<span>' + (c(function(l) { return l >= 99; }) ? psPlural(c(function(l) { return l >= 99; }), 'skill') + ' at 99' : 'No 99s yet') + ', ' + c(function(l) { return l >= 80 && l < 99; }) + ' at 80 or more</span><span>' + (SKILLS.length * 99 - L.reduce(function(a, b) { return a + b; }, 0)).toLocaleString() + ' levels from max</span>'; }

function stProg() {
  var el = $st('prog'), s = _st, isXp = s.metric === 'total_xp' || s.metric.indexOf('xp:') === 0, fmt = function(v) { return isXp ? psFmtXp(v) : Math.round(v).toLocaleString(); };
  if (!s.rsn) { el.innerHTML = '<p class="hm-muted">Look yourself up to start a history. One point is saved each day.</p>'; return; }
  var nice = function(d) { return new Date(d + 'T12:00:00Z').toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
  var opt = function(v, l) { return '<option value="' + v + '"' + (s.metric === v ? ' selected' : '') + '>' + l + '</option>'; };
  var ctl = '<div class="st-ctl"><select aria-label="What to graph" onchange="_st.metric=this.value;stProg()">' + PS_HIST_METRICS.map(function(m) { return opt(m[0], m[0] === 'quests' ? 'Quests' : m[1]); }).join('') + '<optgroup label="Skill XP">' + SKILLS.map(function(k) { return opt('xp:' + k.name, k.name); }).join('') + '</optgroup></select>' + stBtns(s.range, [[30, '30 days'], [90, '90 days'], [365, '1 year'], [0, 'All']], 'stRange') + '</div>';
  var cut = s.range ? new Date(Date.now() - s.range * 864e5).toISOString().slice(0, 10) : '';
  var pts = s.days.filter(function(d) { return d.day >= cut; }).map(function(d) { return { day: d.day, v: psHistValue(d, s.metric) }; }).filter(function(p) { return p.v != null; }), chart = '';
  if (pts.length < 2) chart = '<p class="hm-muted" style="margin-top:.8rem">' + (pts.length ? 'One day saved so far. The graph starts on your second day.' : 'Nothing saved for this yet.') + '</p>';
  else {
    var W = Math.max(280, el.clientWidth || 600), H = innerWidth < 701 ? 190 : 230, l = 50, b = 26, t = 10, t0 = Date.parse(pts[0].day), t1 = Date.parse(pts[pts.length - 1].day);
    var lo = Math.min.apply(null, pts.map(function(p) { return p.v; })), hi = Math.max.apply(null, pts.map(function(p) { return p.v; })), raw = (hi - lo || 4) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var step = [1, 2, 2.5, 5, 10].map(function(m) { return m * mag; }).filter(function(x) { return x >= raw; })[0]; if (!isXp) step = Math.max(1, Math.ceil(step));
    lo = Math.floor(lo / step) * step; hi = Math.max(lo + step, Math.ceil(hi / step) * step);
    var X = function(d) { return l + (Date.parse(d) - t0) / Math.max(1, t1 - t0) * (W - l - 6); }, Y = function(v) { return t + (1 - (v - lo) / (hi - lo)) * (H - t - b); }, g = '';
    for (var v = lo; v <= hi + step / 2; v += step) g += '<path d="M' + l + ' ' + Y(v) + 'H' + (W - 6) + '" stroke="var(--stone-light)"/><text x="' + (l - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + fmt(v) + '</text>';
    var n = W < 480 ? 2 : 4, seen = {}; for (var i = 0; i <= n; i++) { var d = new Date(t0 + (t1 - t0) * i / n).toISOString().slice(0, 10); if (seen[d]) continue; seen[d] = 1; g += '<text x="' + X(d) + '" y="' + (H - 4) + '" text-anchor="' + (i === 0 ? 'start' : i === n ? 'end' : 'middle') + '">' + nice(d) + '</text>'; }
    var line = pts.map(function(p) { return X(p.day).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join('L');
    chart = '<div class="st-chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="From ' + fmt(pts[0].v) + ' on ' + nice(pts[0].day) + ' to ' + fmt(pts[pts.length - 1].v) + ' on ' + nice(pts[pts.length - 1].day) + '">' + g + '<path d="M' + line + '" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linejoin="round"/><circle r="4.5" fill="var(--gold)" visibility="hidden"/></svg><div class="st-tip" hidden></div></div>'; }
  var gain = [[7, 'Last 7 days'], [30, 'Last 30 days'], [99999, 'All saved']].map(function(r) { var x = stGain(r[0], s.metric); return x == null ? '' : '<div><span class="st-lab">' + r[1] + '</span><b class="' + (x > 0 ? 'st-up' : '') + '">' + (x > 0 ? '+' + fmt(x) : 'No change') + '</b></div>'; }).join('');
  el.innerHTML = ctl + chart + (gain ? '<div class="st-gain">' + gain + '</div>' : '');
  var box = el.querySelector('.st-chart'); if (!box) return;
  var dot = box.querySelector('circle'), tip = box.querySelector('.st-tip');
  box.onpointermove = function(e) {
    var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, p = pts.reduce(function(a, q) { return Math.abs(X(q.day) - x) < Math.abs(X(a.day) - x) ? q : a; });
    dot.setAttribute('cx', X(p.day)); dot.setAttribute('cy', Y(p.v)); dot.setAttribute('visibility', 'visible'); tip.hidden = false;
    tip.innerHTML = nice(p.day) + ': <b>' + Math.round(p.v).toLocaleString() + '</b>'; tip.style.left = Math.max(70, Math.min(r.width - 70, X(p.day) / W * r.width)) + 'px'; };
  box.onpointerleave = function() { dot.setAttribute('visibility', 'hidden'); tip.hidden = true; }; }
function stRange(n) { _st.range = n; stProg(); }
function stWentSet(n) { _st.went = n; stWent(); }

function stWent() {
  var g = SKILLS.map(function(s) { return [s, stGain(_st.went, 'xp:' + s.name) || 0]; }).filter(function(x) { return x[1] > 0; }).sort(function(a, b) { return b[1] - a[1]; }), tot = g.reduce(function(a, x) { return a + x[1]; }, 0), rest = g.slice(6);
  $st('went').innerHTML = '<div class="st-head"><h2 class="hm-h">Where your XP went</h2>' + stBtns(_st.went, [[7, '7 days'], [30, '30 days'], [99999, 'All']], 'stWentSet') + '</div>' + (g.length ? g.slice(0, 6).map(function(x) {
    return '<div class="st-b"><span><img src="' + x[0].icon + '" alt="">' + x[0].name + '</span>' + stBar(x[1] / g[0][1] * 100) + '<span>' + psFmtXp(x[1]) + '</span></div>'; }).join('') +
    '<p class="hm-muted" style="margin-top:.6rem">' + psFmtXp(tot) + ' in total' + (rest.length ? ', including ' + psFmtXp(rest.reduce(function(a, x) { return a + x[1]; }, 0)) + ' in ' + psPlural(rest.length, 'other skill') : '') + '.</p>' : '<p class="hm-muted">No XP gained in this time yet.</p>'); }

function stMiles() {
  var cb = getCombatLevel(), out = [], add = function(n, have, need, txt, ic) { if (have < need) out.push([n, have / need, txt, ic]); };
  var c = [100, 110, 126].filter(function(x) { return cb < x; })[0]; if (c) add('Combat ' + c, cb, c, psPlural(c - cb, 'level') + ' to go', 'Combat_icon.png');
  var lv = SKILLS.map(function(s) { return [s.name, parseInt(playerStats[s.name.toLowerCase()]) || 1]; }).sort(function(a, b) { return b[1] - a[1]; });
  if (lv[0][1] < 99) add('First 99', lv[0][1], 99, lv[0][0] + ' is closest, at ' + lv[0][1], lv[0][0] + '_icon.png'); else add('Max cape', lv.reduce(function(a, x) { return a + x[1]; }, 0), 99 * SKILLS.length, (99 * SKILLS.length - getTotalLevel()) + ' levels to go', 'Max_cape.png');
  var q = psQuestCount(completedSet); add('Quest cape', q.done, q.total, psPlural(q.total - q.done, 'quest') + ' to go', 'Quest_point_cape.png');
  ['Easy', 'Medium', 'Hard', 'Elite'].some(function(t) { var d = SPINE_DATA.filter(function(e) { return e.type === 'Diary' && e.name.indexOf(t + ' ') === 0; }), n = d.filter(function(e) { return completedSet.has(e.order); }).length; if (n >= d.length) return false; add(t + ' diaries', n, d.length, psPlural(d.length - n, 'area') + ' to go', ST_IC.diary); return true; });
  var pts = CA_DATA.reduce(function(s, t) { return s + (caCompleted[t.id] ? t.points : 0); }, 0), h = psCaThresholds(), i = h.findIndex(function(r) { return pts < r.pts; }); if (i >= 0) add("Ghommal's hilt " + (i + 1), pts, h[i].pts, (h[i].pts - pts).toLocaleString() + ' points to go', 'Ghommal%27s_hilt_' + (i + 1) + '.png');
  $st('miles').innerHTML = out.map(function(m) { return '<div class="st-m">' + stIc(m[3]) + '<div><p><b>' + m[0] + '</b><span>' + m[2] + '</span></p>' + stBar(m[1] * 100) + '</div></div>'; }).join('');
  var all = document.querySelectorAll('#dash-milestones .ms-badge').length, got = document.querySelectorAll('#dash-milestones .ms-earned').length; $st('badges').textContent = got + ' of ' + all + ' earned. See them all'; }

function stBosses() {
  var seen = {}, b = SPINE_DATA.filter(function(e) { if (e.type !== 'Boss' || seen[e.order]) return false; seen[e.order] = 1; return true; })
    .map(function(e) { return [e, (bossKC[e.order] || 0) + getPairedKC(e.order)]; }).filter(function(x) { return x[1] > 0; }).sort(function(a, b) { return b[1] - a[1]; });
  $st('boss').hidden = !b.length;
  $st('bosses').innerHTML = b.slice(0, 6).map(function(x) { var pic = stBossPic(x[0]);
    return '<button type="button" class="st-boss" onclick="psOpenEntry(' + x[0].order + ')"><span class="st-pic">' + (pic ? '<img src="' + pic + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '') + '</span><b>' + x[1].toLocaleString() + '</b><span>' + _psEsc(x[0].name) + '</span></button>'; }).join(''); }

function stDone() {
  var list = getActiveData(), rg = psTierRanges(list), n = function(a) { return a.filter(function(e) { return completedSet.has(e.order); }).length; }, ty = function(t) { return SPINE_DATA.filter(function(e) { return e.type === t && psInMode(e); }); };
  var q = psQuestCount(completedSet), ca = CA_DATA.filter(function(t) { return caCompleted[t.id]; }), cl = psClogTotals(), pts = ca.reduce(function(s, t) { return s + t.points; }, 0), pf = 'progression.html?filter=';
  $st('done').innerHTML = '<div>' + stRow(stIc(ST_IC.quest) + 'Quests', q.done, q.total, pf + 'Quest') + [['Diaries', 'Diary', 'diary'], ['Bosses killed', 'Boss', 'boss'], ['Unlocks', 'Unlock', 'unlock'], ['Activities', 'Activity/Goal', 'act']].map(function(t) { var a = ty(t[1]); return stRow(stIc(ST_IC[t[2]]) + t[0], t[1] === 'Boss' ? a.filter(function(e) { return bossKC[e.order] > 0 || completedSet.has(e.order); }).length : n(a), a.length, t[1] === 'Boss' ? 'bosses.html' : pf + encodeURIComponent(t[1])); }).join('') +
    stRow(stIc(ST_IC.ca) + 'Combat tasks', ca.length, CA_DATA.length, 'combat.html') + stRow(stIc(ST_IC.log) + 'Collection log', cl.got, cl.total, 'clog.html') + '</div><div>' +
    TIERS.map(function(t) { var a = list.filter(function(e) { return psInTier(e, t, rg); }); return stRow(t.label.replace(' Content', ''), n(a), a.length); }).join('') + '<p class="hm-muted" style="margin-top:.6rem">' + pts.toLocaleString() + ' combat achievement points.</p></div>'; }

function stLog() {
  $st('clog').innerHTML = ['Bosses', 'Raids', 'Clues', 'Minigames', 'Other'].map(function(c) { var u = {}; CLOG_DATA.forEach(function(i) { if (i.category === c) u[i.name.toLowerCase()] = 1; }); u = Object.keys(u); return stRow(stIc({ Bosses: ST_IC.boss, Raids: 'Twisted_bow.png', Clues: ST_IC.clue, Minigames: ST_IC.act, Other: ST_IC.log }[c]) + c, u.filter(function(x) { return clogObtained[x]; }).length, u.length); }).join('');
  $st('hs').innerHTML = playerActivities.length ? '<table class="st-hs">' + playerActivities.map(function(a) { return '<tr><td>' + stIc(/^Clue/.test(a.name) ? 'Clue_scroll_%28' + ((/\((beginner|easy|medium|elite|master)\)/.exec(a.name) || [])[1] || 'hard') + '%29.png' : ST_IC.act) + _psEsc(a.name) + '</td><td>' + a.score.toLocaleString() + '</td><td>' + (a.rank > 0 ? 'rank ' + a.rank.toLocaleString() : '') + '</td></tr>'; }).join('') + '</table>' : '<p class="hm-muted">Clue scrolls and minigames show here once you\'re ranked on the hiscores.</p>'; }

function stRecap() {
  var months = psRecapMonths(_st.days, _st.events), el = $st('recap'); el.hidden = !months.length; if (!months.length) return;
  var m = months.indexOf(_st.recapMonth) >= 0 ? _st.recapMonth : months[0], r = psRecap(_st.rsn, _st.days, _st.events, m).card, none = !r.stats.length && !r.lines.length;
  el.innerHTML = '<div class="st-head"><h2 class="hm-h">Monthly recap</h2><div class="st-ctl"><select aria-label="Month" onchange="_st.recapMonth=this.value;stRecap()">' + months.map(function(x) { return '<option value="' + x + '"' + (x === m ? ' selected' : '') + '>' + new Date(x + '-15T00:00:00Z').toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) + '</option>'; }).join('') + '</select>' + (none ? '' : '<button type="button" class="hm-link" onclick="psRecapShare(\'st\',this)">Save card</button>') + '</div></div>' +
    (none ? '<p class="hm-muted">Nothing recorded for this month yet.</p>' : '<div class="st-nums">' + r.stats.map(function(s) { return '<div><small>' + _psEsc(s[1]) + '</small><b>' + _psEsc(String(s[0])) + '</b></div>'; }).join('') + '</div><ul class="hm-lines">' + r.lines.map(function(l) { return '<li>' + _psEsc(l) + '</li>'; }).join('') + '</ul>'); }

function stTime() {
  var K = { quest: 'Quest', diary: 'Diary', ca: 'Combat task', clog: 'Collection log', level: 'Level', kc: 'Kill count' }, f = function(t) { return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); }, by = {}, order = [];
  var pic = function(e) {
    if (e.kind === 'level') { var sk = SKILLS.filter(function(s) { return e.name.indexOf(s.name) >= 0; })[0]; return sk ? sk.icon : ST_IC.unlock; }
    if (e.kind !== 'kc') return ST_IC[e.kind] || ST_IC.unlock;
    var o = parseInt(Object.keys(psKcFromActivities([{ name: e.name.replace(/^[\d,]+ /, ''), score: 1 }]))[0]); return stBossPic(SPINE_DATA.find(function(x) { return x.order === o; })) || ST_IC.boss; };
  _st.events.forEach(function(e) { var d = f(e.at); if (e.since && Date.parse(e.at) - Date.parse(e.since) > 36 * 36e5) d = f(e.since) + ' to ' + d; else if (e.baseline) d = 'By ' + d; if (!by[d]) { by[d] = []; order.push(d); } by[d].push(e); });
  $st('time').innerHTML = order.length ? '<dl class="st-tl">' + order.slice(0, _st.all ? 1e4 : 8).map(function(d) {
    var log = by[d].filter(function(e) { return e.kind === 'clog'; }), o = by[d].filter(function(e) { return e.kind !== 'clog'; }).map(function(e) { return '<dd>' + stIc(pic(e)) + _psEsc(e.name) + (e.kind === 'kc' ? ' kills' : '') + '<small>' + (K[e.kind] || '') + '</small></dd>'; });
    if (log.length) o.push('<dd class="st-lis">' + log.map(function(e) { return '<span class="st-li">' + stIc(psItemIcon(e.name)) + _psEsc(e.name) + '</span>'; }).join('') + '<small>Collection log</small></dd>');
    return '<div><dt>' + d + '</dt><div>' + o.join('') + '</div></div>'; }).join('') + '</dl>' + (order.length > 8 && !_st.all ? '<button type="button" class="hm-link" onclick="_st.all=true;stTime()">Show all ' + order.length + ' days</button>' : '') : '<p class="hm-muted">New quests, diaries, log items, kill counts and 99s show here from your second plugin sync.</p>'; }

function stDraw() {
  // nobody looked up and nothing typed in: just the prompt and the skills, not a page of zeros
  $st('grid').classList.toggle('st-empty', !psGetLastRsn() && !completedSet.size && !psMe().hasStats);
  stTop(); stSkills(); stProg(); stWent(); renderDashboard(); stMiles(); stBosses(); stDone(); stLog(); psRenderPeers(); stRecap(); stTime(); }
function stLoad() {
  var rsn = psGetLastRsn(), sync = localStorage.getItem(PS_LAST_SYNC_KEY) || ''; if (!rsn || _st.key === rsn + sync) return; _st.key = rsn + sync; _st.rsn = rsn;
  $st('share').href = 'history.html?rsn=' + encodeURIComponent(rsn);
  psFetchHistory(rsn).then(function(h) { _st.days = h.days || []; _st.events = h.events || []; _psHist.st = _st; stDraw(); }); }
$st('skills').addEventListener('click', function(e) {
  var s = e.target.closest('[data-s]'), g = e.target.closest('[data-g]'), r = e.target.closest('[data-k]');
  if (s) { _st.sort = s.dataset.s; stSkills(); $st('skills').querySelector('[data-s="' + _st.sort + '"]').focus(); }
  else if (g) { _st.metric = g.dataset.g; stProg(); $st('prog').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  else if (r) { _st.open = _st.open === r.dataset.k ? '' : r.dataset.k; stSkills(); var b = $st('skills').querySelector('[data-k="' + r.dataset.k + '"] button'); if (b) b.focus({ preventScroll: true }); } });
$st('editbtn').addEventListener('click', function() { var x = $st('edit'); x.hidden = !x.hidden; this.setAttribute('aria-expanded', String(!x.hidden)); this.textContent = x.hidden ? 'Edit levels' : 'Close'; if (!x.hidden) buildSkillsGrid(); });
document.addEventListener('ps:data', function() { stDraw(); stLoad(); });
var _stT; addEventListener('resize', function() { clearTimeout(_stT); _stT = setTimeout(stProg, 150); });
buildSkillsGrid(); stDraw(); stLoad();
