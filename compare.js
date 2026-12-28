// COMPARE (compare.html). The players are in the address (?names=A,B), so a match-up can be shared.
// Names must not reach analytics: see the page_location line in compare.html.
var _cp = { list: [], busy: '', err: '', only: 0, all: {}, metric: 'total_xp', range: 30, skills: 'chart' };
var $cp = function(id) { return document.getElementById('cp-' + id); };
var CP_MAX = 6;
function cpMe() { var r = psGetLastRsn(); if (!r) return null;
  return { rsn: r, me: true, plugin: true, stats: Object.assign({}, playerStats), kc: Object.assign({}, bossKC), xp: Object.assign({}, playerXP), done: completedSet.size ? new Set(completedSet) : null, clog: Object.keys(clogObtained).length ? Object.assign({}, clogObtained) : null }; }
function cpAdd(name) {
  name = String(name || $cp('in').value).trim(); if (!name || _cp.busy) return;
  _cp.err = !/^[A-Za-z0-9 _-]{1,12}$/.test(name) ? 'That isn\'t a valid OSRS name.' : _cp.list.some(function(p) { return psNameKey(p.rsn) === psNameKey(name); }) ? name + ' is already here.' : ''; if (_cp.err) return cpBar();
  _cp.busy = name; cpBar();
  psTrack('compare_add_player', { players: _cp.list.length + 1 });
  var mine = cpMe(); if (mine && psNameKey(mine.rsn) !== psNameKey(name)) mine = null;      // your own progress is already here, hand ticks included
  return (mine ? Promise.resolve(mine) : psLoadMember(name)).then(function(m) { if (m.error) throw 0; if (!m.plugin) m.done = null; if (!Object.keys(m.clog || {}).length) m.clog = null; cpJoin(m); $cp('in').value = ''; }).catch(function() { _cp.err = 'Couldn\'t find ' + name + ' on the hiscores.'; }).then(function() { _cp.busy = ''; cpUrl(); cpDraw(); }); }
function cpJoin(m, first) {
  for (m.c = 1; _cp.list.some(function(p) { return p.c === m.c; });) m.c++;
  _cp.list[first ? 'unshift' : 'push'](m);
  psFetchHistory(m.rsn).then(function(h) { m.days = h.days || []; }).catch(function() { m.days = []; }).then(cpDraw); }
function cpDrop(i) { _cp.list.splice(i, 1); _cp.only = 0; cpUrl(); cpDraw(); }
function cpUrl() { try { history.replaceState(null, '', location.pathname + (_cp.list.length > 1 ? '?names=' + _cp.list.map(function(p) { return encodeURIComponent(p.rsn); }).join(',') : '')); } catch (e) {} }
function cpAddMe() { var m = cpMe(); if (m) { cpJoin(m, true); cpUrl(); cpDraw(); } }
function cpNum(v, f) { return v == null ? '<span class="cp-na" title="Not synced with the plugin">?</span>' : f ? f(v) : v.toLocaleString(); }
function cpImg(u, cls) { return '<img class="' + (cls == null ? 'cp-ic' : cls) + '" src="' + (/^(https?:|img\/|data:)/.test(u) ? u : PS_WIMG + u) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">'; }
function cpBossPic(e) { var r = bossFor(e); return r && r.image ? psBossImg(r.image) : ''; }
function cpDot(p) { return '<i class="cp-dot" style="background:var(--p' + p.c + ')"></i>'; }
function cpTh(p) { return '<th scope="col">' + cpDot(p) + _psEsc(p.rsn) + '</th>'; }
function cpWin(v) { var k = v.filter(function(x) { return x != null; }), hi = Math.max.apply(null, k), n = k.filter(function(x) { return x === hi; }).length; return v.map(function(x) { return x != null && k.length > 1 && x === hi && n < k.length; }); }

// One table style for everything. row = [picture, label, values, format, small text under each value]
function cpTable(rows, head) {
  return '<div class="cp-scroll"><table class="cp-t"><thead><tr><th scope="col"><span class="ps-sr">What</span></th>' + _cp.list.map(cpTh).join('') + '</tr></thead><tbody>' + rows.map(function(r) {
    var w = r[5] || cpWin(r[2]), hi = Math.max.apply(null, r[2].map(function(v) { return v || 0; })) || 1; return '<tr><th scope="row"><span>' + (r[0] ? cpImg(r[0], r[6]) : '') + '<span>' + r[1] + '</span></span></th>' + r[2].map(function(v, i) { return '<td class="' + (w[i] ? 'win' : '') + '">' + cpNum(v, r[3]) + (r[4] ? '<small>' + r[4][i] + '</small>' : '') + (r[7] ? '<span class="cp-b"><i style="width:' + ((v || 0) / hi * 100).toFixed(1) + '%;background:var(--p' + _cp.list[i].c + ')"></i></span>' : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
function cpCard(title, body, note, act) { return '<section class="hm-card"><div class="cp-h"><h2 class="hm-h">' + title + '</h2>' + (act || '') + '</div>' + (note ? '<p class="hm-muted cp-note">' + note + '</p>' : '') + body + '</section>'; }

function cpBar() {
  var full = _cp.list.length >= CP_MAX, hasMe = _cp.list.some(function(p) { return p.me; });
  $cp('form').hidden = full; $cp('go').disabled = !!_cp.busy; $cp('go').textContent = _cp.busy ? 'Looking up…' : 'Add player';
  $cp('me').hidden = hasMe || !psGetLastRsn() || full; $cp('err').textContent = _cp.err; }

function cpData() {
  var P = _cp.list, sk = SKILLS.map(function(s) { var k = s.name.toLowerCase(), xp = P.map(function(p) { return p.xp[k]; }), allXp = xp.every(function(x) { return x != null; }), lv = P.map(function(p) { return p.stats[k] || 1; }); return { s: s, lv: lv, xp: xp, win: cpWin(allXp ? xp.map(Math.floor) : lv) }; });
  var seen = {}, bs = SPINE_DATA.filter(function(e) { if (e.type !== 'Boss' || seen[e.order]) return false; seen[e.order] = 1; return true; }).map(function(e) { return { e: e, v: P.map(function(p) { return (p.kc[e.order] || 0) + (p.kc[e.order + '_b'] || 0); }) }; }).filter(function(b) { return b.v.some(function(x) { return x > 0; }); });
  bs.forEach(function(b) { b.t = Math.max.apply(null, b.v); b.win = cpWin(b.v); }); bs.sort(function(a, b) { return b.t - a.t; }); return { sk: sk, bs: bs }; }

function cpPlayers(d, R) {
  var P = _cp.list, won = P.map(function(p, i) { return R ? R.filter(function(r) { return cpWin(r[2])[i]; }).length : 0; }), hi = Math.max.apply(null, won), solo = won.filter(function(x) { return x === hi; }).length === 1;
  return '<div class="cp-players">' + P.map(function(p, i) {
    var top = d.bs.filter(function(b) { return b.v[i] > 0; }).sort(function(a, b) { return b.v[i] - a.v[i]; })[0], pic = top && cpBossPic(top.e), s = d.sk.filter(function(x) { return x.win[i]; }).length, b = d.bs.filter(function(x) { return x.win[i]; }).length, lead = R && solo && won[i] === hi;
    return '<div class="hm-card cp-p' + (lead ? ' lead' : '') + '">' + (pic ? '<span class="cp-pic">' + cpImg(pic, '') + '</span>' : '') + '<div class="cp-who"><h2>' + cpDot(p) + _psEsc(p.rsn) + '</h2><p>' + (R ? psPlural(s, 'skill') + ' and ' + psPlural(b, 'boss', 'bosses') + ' ahead' : 'Add someone to compare with') + '</p>' + (p.done ? '' : '<p>' + (p.down ? 'Plugin data can\'t be reached right now' : 'Hiscores only') + '</p>') + '</div>' + (R ? '<div class="cp-score"><b>' + won[i] + '</b><small>' + (lead ? 'winning' : won[i] === 1 ? 'round' : 'rounds') + '</small></div>' : '') + '<button type="button" class="cp-x" aria-label="Remove ' + _psEsc(p.rsn) + '" onclick="cpDrop(' + i + ')">×</button></div>'; }).join('') + '</div>'; }

// Rounds: whoever is clearly ahead takes the point. A tie, or a number we don't have, scores nobody.
function cpGained(p, f, n) {
  var cut = new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), h = (p.days || []).filter(function(d) { return psHistValue(d, f) != null; }); if (h.length < 2 || h[h.length - 1].day < cut) return null;
  var from = h[0]; h.forEach(function(d) { if (d.day <= cut) from = d; }); return Math.max(0, psHistValue(h[h.length - 1], f) - psHistValue(from, f)); }
function cpRounds() {
  var P = _cp.list, f = function(fn, need) { return P.map(function(p) { return need && !p[need] ? null : fn(p); }); }, di = SPINE_DATA.filter(function(e) { return e.type === 'Diary'; }), u = {}; CLOG_DATA.forEach(function(i) { u[i.name.toLowerCase() + '|' + (i.slotNo || 1)] = i.name.toLowerCase(); }); u = Object.values(u);
  var of = function(n, t) { return n + ' <small>of ' + t.toLocaleString() + '</small>'; };
  return [
    ['Stats_icon.png', 'Total level', f(function(p) { return cmpTotalLevel(p.stats); })],
    ['Stats_icon.png', 'Total XP', f(function(p) { return p.xp.overall || SKILLS.reduce(function(a, s) { return a + (p.xp[s.name.toLowerCase()] || 0); }, 0) || null; }), psFmtXp],
    ['Stats_icon.png', 'XP this week', f(function(p) { return cpGained(p, 'total_xp', 7); }), psFmtXp],
    ['Combat_icon.png', 'Combat level', f(function(p) { return cmpCombatLevel(p.stats); })],
    ['Skull_%28status%29_icon.png', 'Boss kills', f(function(p) { return Object.keys(p.kc).reduce(function(a, k) { return a + (p.kc[k] || 0); }, 0); })],
    ['Quest_point_icon.png', of('Quests', psQuestCount(new Set()).total), f(function(p) { return psQuestCount(p.done).done; }, 'done')],
    ['Achievement_Diaries.png', of('Diaries', di.length), f(function(p) { return di.filter(function(e) { return p.done.has(e.order); }).length; }, 'done')],
    ['Collection_log.png', of('Collection log', u.length), f(function(p) { return u.filter(function(n) { return p.clog[n]; }).length; }, 'clog')],
    ['Member_icon.png', of('Entries unlocked by level', getActiveData().length), f(function(p) { return cmpUnlockCount(p.stats, 1, Infinity); })]].map(function(r) { r[7] = true; return r; }); }

function cpRaceData() {
  var s = _cp, cut = new Date(Date.now() - s.range * 864e5).toISOString().slice(0, 10), L = s.list.map(function(p) {
    var h = (p.days || []).map(function(d) { return { day: d.day, v: psHistValue(d, s.metric) }; }).filter(function(d) { return d.v != null; }), base = null; h.forEach(function(d) { if (d.day <= cut) base = d; });
    var a = h.filter(function(d) { return d.day > cut; }); if (base) a.unshift({ day: cut, v: base.v }); var b0 = a.length ? a[0].v : 0; a = a.map(function(d) { return { day: d.day, v: Math.max(0, d.v - b0) }; });
    return { p: p, pts: a, end: a.length ? a[a.length - 1].v : 0 }; });
  return { cut: cut, ok: L.filter(function(l) { return l.pts.length > 1; }), none: L.filter(function(l) { return l.pts.length < 2; }) }; }

// Race: what each player has gained since the start of the window, so a new account can beat an old one
function cpRace() {
  var P = _cp.list, s = _cp, isXp = s.metric === 'total_xp' || s.metric.indexOf('xp:') === 0, fmt = function(v) { return isXp ? psFmtXp(v) : Math.round(v).toLocaleString(); }, el = $cp('race'); if (!el) return;
  var opt = function(v, l) { return '<option value="' + v + '"' + (s.metric === v ? ' selected' : '') + '>' + l + '</option>'; };
  var ctl = '<div class="cp-ctl"><select aria-label="What to race" onchange="_cp.metric=this.value;cpRace()">' + PS_HIST_METRICS.map(function(m) { return opt(m[0], m[0] === 'quests' ? 'Quests' : m[1]); }).join('') + '<optgroup label="Skill XP">' + SKILLS.map(function(k) { return opt('xp:' + k.name, k.name); }).join('') + '</optgroup></select><div class="cp-tabs">' + [[7, '7 days'], [30, '30 days'], [90, '90 days']].map(function(x) { return '<button type="button" aria-pressed="' + (s.range === x[0]) + '" onclick="_cp.range=' + x[0] + ';cpRace()">' + x[1] + '</button>'; }).join('') + '</div></div>';
  if (P.some(function(p) { return !p.days; })) { el.innerHTML = ctl + '<p class="hm-muted">Loading history…</p>'; return; }
  var R = cpRaceData(), cut = R.cut, ok = R.ok, none = R.none;
  var miss = none.length ? '<p class="hm-muted cp-note">No saved history yet for ' + psNiceList(none.map(function(l) { return _psEsc(l.p.rsn); })) + '. It starts the first time they\'re looked up on ProgressScape or sync the plugin.</p>' : '';
  if (!ok.length) { el.innerHTML = ctl + miss; return; }
  var rk = ok.slice().sort(function(a, b) { return b.end - a.end; }), hi = rk[0].end;
  var W = Math.max(280, el.clientWidth || 600), H = innerWidth < 701 ? 220 : 280, lf = 46, rt = 10, t = 12, b = 26, t0 = Date.parse(cut), t1 = Math.max.apply(null, ok.map(function(l) { return Date.parse(l.pts[l.pts.length - 1].day); }));
  var raw = (hi || 4) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 2.5, 5, 10].map(function(m) { return m * mag; }).filter(function(x) { return x >= raw; })[0]; if (!isXp) step = Math.max(1, Math.ceil(step)); var top = Math.max(step, Math.ceil(hi / step) * step);
  var X = function(d) { return lf + (Date.parse(d) - t0) / Math.max(1, t1 - t0) * (W - lf - rt); }, Y = function(v) { return t + (1 - v / top) * (H - t - b); }, nice = function(d) { return new Date(typeof d === 'number' ? d : d + 'T12:00:00Z').toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); }, g = '';
  for (var v = 0; v <= top + step / 2; v += step) g += '<path d="M' + lf + ' ' + Y(v) + 'H' + (W - rt) + '" stroke="var(--stone-light)"/><text x="' + (lf - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + (v ? '+' + fmt(v) : '0') + '</text>';
  [0, .5, 1].forEach(function(q) { g += '<text x="' + (lf + q * (W - lf - rt)) + '" y="' + (H - 4) + '" text-anchor="' + (q ? q === 1 ? 'end' : 'middle' : 'start') + '">' + nice(t0 + q * (t1 - t0) + 432e5) + '</text>'; });
  var lines = ok.map(function(l) { var e = l.pts[l.pts.length - 1], c = 'var(--p' + l.p.c + ')'; return '<path d="M' + l.pts.map(function(q) { return X(q.day).toFixed(1) + ' ' + Y(q.v).toFixed(1); }).join('L') + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' + X(e.day) + '" cy="' + Y(e.v) + '" r="5" fill="' + c + '" stroke="var(--stone-mid)" stroke-width="2"/>'; }).join('');
  var stand = '<ol class="cp-stand">' + rk.map(function(l, i) { return '<li><b>' + (i + 1) + '</b><span>' + cpDot(l.p) + _psEsc(l.p.rsn) + '</span><strong class="' + (i === 0 && hi > 0 && (rk.length < 2 || rk[1].end < hi) ? 'win' : '') + '">+' + fmt(l.end) + '</strong></li>'; }).join('') + '</ol>';
  el.innerHTML = ctl + '<div class="cp-race"><div class="cp-chart"><svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" role="img" aria-label="Gained since ' + nice(cut) + ': ' + rk.map(function(l) { return _psEsc(l.p.rsn) + ' ' + fmt(l.end); }).join(', ') + '">' + g + '<path class="cp-x-line" d="" stroke="var(--text-muted)" visibility="hidden"/>' + lines + '</svg><div class="cp-tip" hidden></div></div></div>' + stand + miss;
  var box = el.querySelector('.cp-chart'), tip = box.querySelector('.cp-tip'), xl = box.querySelector('.cp-x-line'), days = [], seen = {}; ok.forEach(function(l) { l.pts.forEach(function(q) { if (!seen[q.day]) { seen[q.day] = 1; days.push(q.day); } }); });
  box.onpointermove = box.onpointerdown = function(e) { var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, d = days.reduce(function(a, q) { return Math.abs(X(q) - x) < Math.abs(X(a) - x) ? q : a; });
    xl.setAttribute('d', 'M' + X(d) + ' ' + t + 'V' + (H - b)); xl.setAttribute('visibility', 'visible'); tip.hidden = false;
    tip.innerHTML = nice(d) + ok.map(function(l) { var q = null; l.pts.forEach(function(y) { if (y.day <= d) q = y; }); return q ? { l: l, v: q.v } : null; }).filter(Boolean).sort(function(a, b) { return b.v - a.v; }).map(function(z) { return '<span>' + cpDot(z.l.p) + _psEsc(z.l.p.rsn) + ' <b>+' + fmt(z.v) + '</b></span>'; }).join('');
    var px = X(d) / W * r.width; tip.style.left = Math.max(0, Math.min(r.width - tip.offsetWidth, px > r.width / 2 ? px - tip.offsetWidth - 10 : px + 10)) + 'px'; };
  box.onpointerleave = function() { tip.hidden = true; xl.setAttribute('visibility', 'hidden'); }; }

// Skills: one line per skill, a dot per player. The further apart the dots, the bigger the gap
function cpSkills(d) {
  var P = _cp.list, tabs = '<div class="cp-tabs"><button type="button" aria-pressed="' + (_cp.skills === 'chart') + '" onclick="_cp.skills=\'chart\';cpDraw()">Chart</button><button type="button" aria-pressed="' + (_cp.skills === 'nums') + '" onclick="_cp.skills=\'nums\';cpDraw()">Levels and XP</button></div>';
  if (_cp.skills === 'nums') return tabs + cpTable(d.sk.map(function(x) { return [x.s.icon, x.s.name, x.lv, null, x.xp.map(function(v) { return v == null ? '' : psFmtXp(v); }), x.win]; }));
  var lo = Math.max(1, Math.floor((Math.min.apply(null, d.sk.map(function(x) { return Math.min.apply(null, x.lv); })) - 1) / 10) * 10), pos = function(l) { return (l - lo) / (99 - lo) * 100; }, ticks = [lo]; for (var k = Math.ceil((lo + 8) / 20) * 20; k < 95; k += 20) ticks.push(k); ticks.push(99);
  return tabs + '<div class="cp-sk"><div class="cp-ax"><span></span><span>' + ticks.map(function(l) { return '<i style="left:' + pos(l) + '%">' + l + '</i>'; }).join('') + '</span>' + (P.length === 2 ? '<span></span>' : '') + '</div>' + d.sk.map(function(x) {
    var mn = Math.min.apply(null, x.lv), mx = Math.max.apply(null, x.lv), o = P.map(function(p, i) { return i; }).sort(function(a, b) { return (x.win[a] ? 1 : 0) - (x.win[b] ? 1 : 0); });
    return '<div class="cp-sr" title="' + _psEsc(x.s.name + ': ' + P.map(function(p, i) { return p.rsn + ' ' + x.lv[i]; }).join(', ')) + '"><span>' + cpImg(x.s.icon) + x.s.name + '</span><span class="cp-tr"><i class="cp-gap" style="left:' + pos(mn) + '%;width:' + (pos(mx) - pos(mn)) + '%"></i>' + o.map(function(i) { return '<i class="cp-d" style="left:' + pos(x.lv[i]) + '%;background:var(--p' + P[i].c + ')"></i>'; }).join('') + '</span>' + (P.length === 2 ? '<span class="cp-ln"><b class="' + (x.win[0] ? 'win' : '') + '">' + x.lv[0] + '</b><b class="' + (x.win[1] ? 'win' : '') + '">' + x.lv[1] + '</b></span>' : '<span class="ps-sr">' + x.lv.join(', ') + '</span>') + '</div>'; }).join('') + '</div>'; }

function cpDiary() {
  var T = ['Easy', 'Medium', 'Hard', 'Elite'], reg = {}; SPINE_DATA.forEach(function(e) { var m = e.type === 'Diary' && /^(Easy|Medium|Hard|Elite) (.+) Diary$/.exec(e.name); if (m) (reg[m[2]] = reg[m[2]] || {})[m[1]] = e.order; });
  var C = function(p, k) { return T.map(function(t) { return p.done.has(reg[k][t]); }); };
  return '<div class="cp-scroll"><table class="cp-t"><thead><tr><th scope="col"><span class="ps-sr">Area</span></th>' + _cp.list.map(cpTh).join('') + '</tr></thead><tbody>' + Object.keys(reg).sort().map(function(k) {
    return '<tr><th scope="row">' + _psEsc(k) + '</th>' + _cp.list.map(function(p) { if (!p.done) return '<td>' + cpNum(null) + '</td>'; var c = C(p, k), n = c.lastIndexOf(true); return '<td><span class="cp-pips" title="' + T.filter(function(t, i) { return c[i]; }).join(', ') + '">' + c.map(function(x) { return '<i class="' + (x ? 'on' : '') + '"></i>'; }).join('') + '</span><small>' + (n < 0 ? 'None' : c.every(Boolean) ? 'All' : T[n]) + '</small></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }

// What one player has that nobody else here does
function cpOnly() {
  var P = _cp.list, i = Math.min(_cp.only, P.length - 1), me = P[i], oth = P.filter(function(p) { return p !== me; }), h = '';
  var tabs = '<div class="cp-tabs">' + P.map(function(p, n) { return '<button type="button" aria-pressed="' + (n === i) + '" onclick="_cp.only=' + n + ';cpDraw()">' + _psEsc(p.rsn) + '</button>'; }).join('') + '</div>';
  var kd = oth.filter(function(p) { return p.done; }), kl = oth.filter(function(p) { return p.clog; }), seen = {};
  if (me.done && kd.length) { var q = getActiveData().filter(function(e) { if (seen[e.order] || !/^(Quest|Miniquest|Diary)$/.test(e.type)) return false; seen[e.order] = 1; return me.done.has(e.order) && !kd.some(function(p) { return p.done.has(e.order); }); });
    h += '<h3>Quests and diaries <small>' + q.length + '</small></h3>' + (q.length ? cpList(q.map(function(e) { return '<li>' + cpImg(e.type === 'Diary' ? 'Achievement_Diaries.png' : 'Quest_point_icon.png') + _psEsc(e.name) + '</li>'; }), 'q') : '<p class="hm-muted">Nothing the others haven\'t done.</p>'); }
  if (me.clog && kl.length) { var s2 = {}, l = CLOG_DATA.filter(function(x) { var k = x.name.toLowerCase(); if (s2[k]) return false; s2[k] = 1; return me.clog[k] && !kl.some(function(p) { return p.clog[k]; }); });
    h += '<h3>Log items <small>' + l.length + '</small></h3>' + (l.length ? cpList(l.map(function(x) { return '<li>' + cpImg(psItemIcon(x.name)) + _psEsc(x.name) + '</li>'; }), 'l') : '<p class="hm-muted">Nothing the others don\'t have.</p>'); }
  return tabs + (h || '<p class="hm-muted">This fills in once at least two players have synced with the RuneLite plugin.</p>'); }
function cpList(a, k) { var all = _cp.all[k]; return '<ul class="cp-list">' + a.slice(0, all ? 1e4 : 12).join('') + '</ul>' + (a.length > 12 && !all ? '<button type="button" class="hm-link" onclick="_cp.all.' + k + '=true;cpDraw()">Show all ' + a.length.toLocaleString() + '</button>' : ''); }

// The picture: scores on the left, the race on the right. Drawn in the dark theme's colours whatever the page is using
var CP_COL = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23'];
function cpCanvas() {
  var W = 1200, H = 630, cv = document.createElement('canvas'), x = cv.getContext('2d'), serif = 'Cinzel, Georgia, serif', sans = '"Source Sans 3", Arial, sans-serif'; cv.width = W; cv.height = H;
  var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1d1910'); g.addColorStop(1, '#0f0d08'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#8a6d2b'; x.lineWidth = 6; x.strokeRect(18, 18, W - 36, H - 36);
  var fit = function(t, max, size, fam, w) { do { x.font = w + ' ' + size + 'px ' + fam; size -= 2; } while (x.measureText(t).width > max && size > 14); }, txt = function(t, px, py, c, al) { x.fillStyle = c; x.textAlign = al || 'left'; x.fillText(t, px, py); }, dot = function(p, px, py, r) { x.fillStyle = CP_COL[p.c - 1]; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
  var rounds = cpRounds(), L = _cp.list.map(function(p, i) { return { p: p, n: rounds.filter(function(r) { return cpWin(r[2])[i]; }).length }; }).sort(function(a, b) { return b.n - a.n; }), solo = L.length > 1 && L[0].n > L[1].n;
  fit(solo ? L[0].p.rsn + ' is winning' : 'It\'s a tie', W - 140, 54, serif, '700'); txt(solo ? L[0].p.rsn + ' is winning' : 'It\'s a tie', 66, 112, '#e6c065');
  x.font = '400 24px ' + sans; txt('Rounds won, out of ' + rounds.length, 66, 158, '#b9a675');
  var rh = Math.min(92, 350 / L.length); L.forEach(function(l, i) { var y = 186 + rh * i + rh / 2, lead = solo && !i; x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(66, y - rh / 2 + 4, 420, rh - 8); dot(l.p, 94, y, 9); fit(l.p.rsn, 270, Math.min(34, rh * .5), serif, '700'); x.textBaseline = 'middle'; txt(l.p.rsn, 118, y + 1, lead ? '#e6c065' : '#f2e7c9'); x.font = '700 ' + Math.min(52, rh * .66) + 'px ' + serif; txt(l.n, 462, y + 2, lead ? '#e6c065' : '#f2e7c9', 'right'); x.textBaseline = 'alphabetic'; });
  var R = cpRaceData(), isXp = _cp.metric === 'total_xp' || _cp.metric.indexOf('xp:') === 0, name = isXp ? (_cp.metric === 'total_xp' ? 'XP' : _cp.metric.slice(3) + ' XP') : (PS_HIST_METRICS.filter(function(m) { return m[0] === _cp.metric; })[0] || ['', ''])[1].split(',')[0], fmt = function(v) { return '+' + (isXp ? psFmtXp(v) : Math.round(v).toLocaleString()); };
  x.font = '400 24px ' + sans; txt(name + ' gained in the last ' + _cp.range + ' days', 540, 158, '#b9a675');
  var rk = R.ok.slice().sort(function(a, b) { return b.end - a.end; });
  if (!rk.length) txt('No saved history yet', 540, 360, '#b9a675'); else {
    var l = 540, r = 990, t = 194, b = 528, hi = rk[0].end || 1, t0 = Date.parse(R.cut), t1 = Math.max.apply(null, rk.map(function(z) { return Date.parse(z.pts[z.pts.length - 1].day); })), X = function(d) { return l + (Date.parse(d) - t0) / Math.max(1, t1 - t0) * (r - l); }, Y = function(v) { return b - v / hi * (b - t); };
    x.strokeStyle = 'rgba(217,180,90,.18)'; x.lineWidth = 1; for (var i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(l, t + (b - t) * i / 4); x.lineTo(r, t + (b - t) * i / 4); x.stroke(); }
    rk.forEach(function(z) { x.strokeStyle = CP_COL[z.p.c - 1]; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath(); z.pts.forEach(function(q, i) { x[i ? 'lineTo' : 'moveTo'](X(q.day), Y(q.v)); }); x.stroke(); var e = z.pts[z.pts.length - 1]; dot(z.p, X(e.day), Y(e.v), 7); });
    var ly = -1e3; rk.forEach(function(z) { ly = Math.max(ly + 30, Y(z.end) + 8); z.ly = ly; }); var over = Math.max(0, ly - (b + 10)); if (over) { var lim = b + 10; rk.slice().reverse().forEach(function(z) { z.ly = Math.min(z.ly, lim); lim = z.ly - 30; }); }
    rk.forEach(function(z, i) { x.font = '600 26px ' + sans; dot(z.p, 1018, z.ly - 8, 6); txt(fmt(z.end), 1034, z.ly, !i && (rk.length < 2 || rk[1].end < z.end) ? '#e6c065' : '#e8e2d2'); }); }
  x.font = '600 22px ' + serif; txt('progressscape.net', 66, H - 46, '#b9a675'); x.font = '400 20px ' + sans; txt(new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }), W - 66, H - 46, '#b9a675', 'right'); return cv; }
function cpPic(btn) { btn.disabled = true; psShareCard(cpCanvas, _cp.list.map(function(p) { return p.rsn; }).join(' vs '), btn).then(function() { btn.disabled = false; }, function() { btn.disabled = false; }); }
function cpLink(btn) { var done = function(t) { btn.textContent = t; setTimeout(function() { btn.textContent = 'Copy link'; }, 2000); }; navigator.clipboard.writeText(location.href).then(function() { done('Copied'); }, function() { done('Copy it from the address bar'); }); }

function cpDraw() {
  cpBar(); var el = $cp('out'), P = _cp.list, d = cpData(); el.className = 'cp-n' + P.length;
  if (!P.length) { el.innerHTML = '<p class="hm-muted">Add two or more players to see them side by side.</p>'; return; }
  if (P.length < 2) { el.innerHTML = cpPlayers(d); return; }
  var bs = _cp.all.b ? d.bs : d.bs.slice(0, 10), cats = ['Bosses', 'Raids', 'Clues', 'Minigames', 'Other'], pic = { Bosses: 'Skull_%28status%29_icon.png', Raids: 'Twisted_bow.png', Clues: 'Clue_scroll_%28hard%29.png', Minigames: 'Minigame_map_icon.png', Other: 'Collection_log.png' };
  var log = P.some(function(p) { return p.clog; }) ? cpTable(cats.map(function(c) { var u = {}; CLOG_DATA.forEach(function(i) { if (i.category === c) u[i.name.toLowerCase() + '|' + (i.slotNo || 1)] = i.name.toLowerCase(); }); u = Object.values(u); return [pic[c], c, P.map(function(p) { return p.clog ? u.filter(function(n) { return p.clog[n]; }).length : null; }), null, P.map(function() { return 'of ' + u.length; })]; })) : '<p class="hm-muted">Nobody here has synced a collection log yet.</p>';
  var R = cpRounds(); el.innerHTML = cpPlayers(d, R) + cpCard('XP and progress race', '<div id="cp-race"></div>', 'What everyone has gained, starting from zero.', '<span><button type="button" class="hm-link" onclick="cpLink(this)">Copy link</button><button type="button" class="hm-link" onclick="cpPic(this)">Save picture</button></span>') + '<div class="cp-grid"><div>' + cpCard('Scoreboard', cpTable(R), 'One point per row. Most points wins.') +
    cpCard('Skills', cpSkills(d)) + '</div><div>' +
    cpCard('Boss kills', bs.length ? cpTable(bs.map(function(b) { return [cpBossPic(b.e) || 'Skull_%28status%29_icon.png', _psEsc(b.e.name), b.v, function(v) { return v ? v.toLocaleString() : '<span class="cp-na" title="Not ranked on the hiscores">—</span>'; }, null, b.win, 'cp-bp', true]; })) + (d.bs.length > 10 && !_cp.all.b ? '<button type="button" class="hm-link" style="margin-top:.8rem" onclick="_cp.all.b=true;cpDraw()">Show all ' + d.bs.length + ' bosses</button>' : '') : '<p class="hm-muted">No boss kills on the hiscores yet.</p>') +
    cpCard('Collection log', log) + cpCard('Diaries', P.some(function(p) { return p.done; }) ? cpDiary() : '<p class="hm-muted">Nobody here has synced diaries yet.</p>') + '</div></div>' + cpCard('Only they have', cpOnly()); cpRace(); }
var _cpT; addEventListener('resize', function() { clearTimeout(_cpT); _cpT = setTimeout(cpRace, 150); });

// Start with the players in the address, or with you
document.addEventListener('ps:data', function() { var i = _cp.list.findIndex(function(p) { return p.me; }), m = cpMe(); if (i >= 0 && m) { m.c = _cp.list[i].c; m.days = _cp.list[i].days; if (psNameKey(m.rsn) === psNameKey(_cp.list[i].rsn)) _cp.list[i] = m; } else if (!_cp.list.length && m && !_cp.busy) cpJoin(m); cpDraw(); });
(function() {
  var seen = {}, names = (new URLSearchParams(location.search).get('names') || '').split(',').map(function(n) { return n.trim(); }).filter(function(n) { var k = psNameKey(n); if (!n || seen[k]) return false; return seen[k] = 1; }).slice(0, CP_MAX);
  cpDraw(); if (names.length) names.reduce(function(a, n) { return a.then(function() { return cpAdd(n); }); }, Promise.resolve()); else if (cpMe()) cpAddMe(); })();
