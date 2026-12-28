// GROUP (group.html). The players are in the address (?names=A,B), so a group can be shared, and are remembered
// in 'ps_group'. Names must not reach analytics: see the page_location line in group.html.
var _gp = { list: [], busy: '', err: '', pick: 0, filter: 'some', type: 'all', all: {} };
var $gp = function(id) { return document.getElementById('gp-' + id); };
function gpMe() { var r = psGetLastRsn(); if (!r) return null; var m = { rsn: r, me: true, plugin: true, stats: Object.assign({}, playerStats), kc: Object.assign({}, bossKC), xp: Object.assign({}, playerXP), done: new Set(completedSet), clog: Object.assign({}, clogObtained), qp: playerQP || 0, hasStats: true };
  SPINE_DATA.forEach(function(e) { if (e.type === 'Boss' && m.kc[e.order] > 0) m.done.add(e.order); }); m.cb = cmpCombatLevel(m.stats); m.total = cmpTotalLevel(m.stats); return m; }
function gpUrl() { var n = _gp.list.map(function(p) { return p.rsn; }); try { localStorage.setItem('ps_group', n.join(',')); } catch (e) {} try { history.replaceState(null, '', location.pathname + (n.length > 1 ? '?names=' + n.map(encodeURIComponent).join(',') : '')); } catch (e) {} }
function gpJoin(m, first) { for (m.c = 1; _gp.list.some(function(p) { return p.c === m.c; });) m.c++; _gp.list[first ? 'unshift' : 'push'](m); _gp.pick = 0; psFetchHistory(m.rsn).then(function(h) { m.days = h.days || []; }).catch(function() { m.days = []; }).then(gpDraw); }
function gpAdd(name) {
  name = String(name || $gp('in').value).trim(); if (!name || _gp.busy) return Promise.resolve();
  _gp.err = !/^[A-Za-z0-9 _-]{1,12}$/.test(name) ? 'That isn\'t a valid OSRS name.' : _gp.list.some(function(p) { return psNameKey(p.rsn) === psNameKey(name); }) ? name + ' is already here.' : ''; if (_gp.err) { gpBar(); return Promise.resolve(); }
  _gp.busy = name; gpBar();
  psTrack('group_view', { size: _gp.list.length + 1 });
  var mine = gpMe(); if (mine && psNameKey(mine.rsn) !== psNameKey(name)) mine = null;      // your own progress is already here, hand ticks included
  return (mine ? Promise.resolve(mine) : psLoadMember(name)).then(function(m) { if (m.error) throw 0; gpJoin(m); $gp('in').value = ''; }).catch(function() { _gp.err = 'Couldn\'t find ' + name + '.'; }).then(function() { _gp.busy = ''; if (!_gp.start) gpUrl(); gpDraw(); }); }
function gpAddMe() { var m = gpMe(); if (m) { gpJoin(m, true); gpUrl(); } gpDraw(); }
function gpDrop(i) { _gp.list.splice(i, 1); _gp.pick = 0; gpUrl(); gpDraw(); }
function gpBar() { var full = _gp.list.length >= 5; $gp('form').hidden = full; $gp('go').disabled = !!_gp.busy; $gp('go').textContent = _gp.busy ? 'Looking up…' : 'Add player'; $gp('me').hidden = full || !psGetLastRsn() || _gp.list.some(function(p) { return p.me; }); $gp('err').textContent = _gp.err; }
function gpDot(p) { return '<i class="cp-dot" style="background:var(--p' + p.c + ')"></i>'; }
function gpWho(a) { return a.map(function(p) { return '<span class="gp-w">' + gpDot(p) + _psEsc(p.rsn) + '</span>'; }).join(''); }
function gpImg(u, c) { return u ? '<img class="' + (c == null ? 'cp-ic' : c) + '" src="' + (/^(https?:|img\/)/.test(u) ? u : PS_WIMG + u) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : ''; }
function gpPic(e) { var r = bossFor(e); return gpImg(r && r.image ? psBossImg(r.image) : '', ''); }
function gpCard(t, note, body, act) { return '<section class="hm-card"><div class="cp-h"><h2 class="hm-h">' + t + '</h2>' + (act || '') + '</div>' + (note ? '<p class="hm-muted cp-note">' + note + '</p>' : '') + body + '</section>'; }

function gpList() { var s = {}; return getActiveData().filter(function(e) { if (s[e.order] || PS_NO_KC.indexOf(e.name) >= 0) return false; return s[e.order] = 1; }); }
function gpBosses() {
  var ms = _gp.list, ready = [], held = [];
  gpList().filter(function(e) { return e.type === 'Boss'; }).forEach(function(e) {
    var st = ms.map(function(m) { var x = psMissing(e, m), q = x.quests.length; if (q && !m.plugin) return { m: m, ok: false, unknown: true, x: x }; return { m: m, ok: m.done.has(e.order) || (!x.skills.length && !q && !x.other), x: x }; });
    var no = st.filter(function(s) { return !s.ok; }), fresh = ms.filter(function(m) { return !m.done.has(e.order); });
    if (!no.length) { if (fresh.length) ready.push({ e: e, fresh: fresh }); } else if (no.length === 1 && !no[0].unknown) held.push({ e: e, m: no[0].m, x: no[0].x }); });
  ready.sort(function(a, b) { return b.fresh.length - a.fresh.length || b.e._pos - a.e._pos; });
  var eff = function(h) { return h.x.quests.length * 2 + h.x.other * 2 + h.x.skills.reduce(function(a, s) { return a + Math.max(0, PS_XP_TABLE[s.need - 1] - PS_XP_TABLE[s.have - 1]) / 1e5; }, 0); };
  held.sort(function(a, b) { return eff(a) - eff(b); }); return { ready: ready, held: held }; }
function gpNew(r) { return r.fresh.length === _gp.list.length ? 'New for everyone' : 'New for'; }

function gpTonight(R) {
  if (!R.length) return gpCard('Do this tonight', '', '<p class="hm-muted">Nothing new that everyone meets the requirements for. The next section shows what\'s closest.</p>');
  var i = _gp.pick % R.length, r = R[i], b = bossFor(r.e) || {}, bits = [b.location || r.e.location, b.killsPerHour ? 'about ' + b.killsPerHour + ' kills an hour' : ''].filter(Boolean), rest = R.filter(function(x) { return x !== r; }), all = _gp.all.r;
  return '<section class="hm-card gp-hero"><span class="gp-big">' + gpPic(r.e) + '</span><div><p class="gp-k">Do this tonight</p><h2>' + _psEsc(r.e.name) + '</h2><p>' + _psEsc(bits.join(', ')) + '</p><p>' + gpNew(r) + (r.fresh.length === _gp.list.length ? '' : ' ' + gpWho(r.fresh)) + '</p><div class="hm-btns"><button type="button" class="hm-btn" onclick="psOpenEntry(' + r.e.order + ')">See drops</button>' + (R.length > 1 ? '<button type="button" class="hm-skip" onclick="gpPickNext(' + R.length + ')">Pick another</button>' : '') + '</div><p class="gp-share"><button type="button" class="hm-link" onclick="gpLink(this)">Copy link</button><button type="button" class="hm-link" onclick="gpShot(this)">Save picture</button></p></div></section>' +
    (rest.length ? gpCard('You can all do these', 'Everyone meets the requirements, and it\'s new for the players shown.', '<div class="gp-tiles">' + rest.slice(0, all || rest.length < 15 ? 99 : 10).map(function(x) { return '<button type="button" onclick="_gp.pick=' + R.indexOf(x) + ';gpDraw()"><span class="gp-pic">' + gpPic(x.e) + '</span><b>' + _psEsc(x.e.name) + '</b><span class="gp-dots">' + (x.fresh.length === _gp.list.length ? 'Everyone' : x.fresh.map(function(p) { return '<span title="' + _psEsc(p.rsn) + '">' + gpDot(p) + '</span>'; }).join('')) + '</span></button>'; }).join('') + '</div>' + (rest.length > 14 && !all ? '<button type="button" class="hm-link gp-more" onclick="_gp.all.r=true;gpDraw()">Show all ' + rest.length + '</button>' : '')) : ''); }
function gpPickNext(n) { var o = _gp.pick % n; do { _gp.pick = Math.floor(Math.random() * n); } while (n > 1 && _gp.pick === o); gpDraw(); }

// Tonight's boss as a picture, for a clan chat. Player colours are the dark theme's, to suit its background
var GP_COL = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23'];
function gpShot(btn) {
  var R = gpBosses().ready, r = R[_gp.pick % R.length], u = (bossFor(r.e) || {}).image, src = u && psBossImg(u), img = new Image(); btn.disabled = true;
  new Promise(function(ok) { if (!src || !/^img\//.test(src)) return ok(null); img.onload = function() { ok(img); }; img.onerror = function() { ok(null); }; img.src = src; }).then(function(im) {      // only our own pictures: a wiki one can't be saved
    return psShareCard(function() { return gpCanvas(r, im); }, 'Tonight ' + r.e.name, btn); }).then(function() { btn.disabled = false; }, function() { btn.disabled = false; }); }
function gpCanvas(r, im) {
  var W = 1200, H = 630, cv = document.createElement('canvas'), x = cv.getContext('2d'), serif = 'Cinzel, Georgia, serif', sans = '"Source Sans 3", Arial, sans-serif', L = im ? 560 : 70, w = W - L - 70; cv.width = W; cv.height = H;
  var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1d1910'); g.addColorStop(1, '#0f0d08'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#8a6d2b'; x.lineWidth = 6; x.strokeRect(18, 18, W - 36, H - 36);
  if (im) { var k = Math.min(430 / im.width, 430 / im.height); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 24; x.shadowOffsetY = 12; x.drawImage(im, 290 - im.width * k / 2, 310 - im.height * k / 2, im.width * k, im.height * k); x.shadowColor = 'transparent'; }
  var fit = function(t, size, fam, wt) { do { x.font = wt + ' ' + size + 'px ' + fam; size -= 2; } while (x.measureText(t).width > w && size > 20); };
  x.fillStyle = '#d9b45a'; x.font = '600 28px ' + sans; x.fillText('What we\'re doing tonight', L, 150); x.fillStyle = '#e6c065'; fit(r.e.name, 70, serif, '700'); x.fillText(r.e.name, L, 226);
  x.fillStyle = '#b9a675'; x.font = '400 26px ' + sans; x.fillText('We all meet the requirements', L, 276);
  var n = _gp.list.length, gap = Math.min(48, 230 / n); _gp.list.forEach(function(p, i) { var y = 334 + i * gap; x.fillStyle = GP_COL[p.c - 1]; x.beginPath(); x.arc(L + 9, y - 9, 9, 0, 7); x.fill(); x.fillStyle = '#f2e7c9'; x.font = '600 30px ' + sans; x.fillText(p.rsn, L + 34, y); if (r.fresh.indexOf(p) >= 0) { var a = L + 34 + x.measureText(p.rsn).width + 16; x.fillStyle = '#b9a675'; x.font = '400 24px ' + sans; x.fillText('new', a, y); } });
  x.fillStyle = '#b9a675'; x.font = '600 22px ' + serif; x.textAlign = 'right'; x.fillText('progressscape.net/group.html', W - 66, H - 46); return cv; }
function gpLink(btn) { var d = function(t) { btn.textContent = t; setTimeout(function() { btn.textContent = 'Copy link'; }, 2000); }; navigator.clipboard.writeText(location.href).then(function() { d('Copied'); }, function() { d('Copy it from the address bar'); }); }

function gpHeld(H) {
  var lim = _gp.all.h ? 99 : 4;
  return gpCard('One player away', 'Everyone else is ready. Quickest to fix first.', H.length ? '<ul class="gp-held">' + H.slice(0, lim).map(function(h) {
    var need = h.x.skills.map(function(s) { var sk = SKILLS.find(function(k) { return k.name.toLowerCase() === s.name.toLowerCase(); }), a = PS_XP_TABLE[s.have - 1] || 0, b = PS_XP_TABLE[s.need - 1] || 1; return '<li>' + (sk ? gpImg(sk.icon) : '<span class="cp-ic"></span>') + '<span>' + s.name + ' <b>' + s.have + '</b> of ' + s.need + '</span><span class="hm-bar"><i style="width:' + Math.min(100, a / b * 100).toFixed(0) + '%"></i></span></li>'; })
      .concat(h.x.quests.slice(0, 3).map(function(q) { return '<li>' + gpImg(q.type === 'Boss' ? 'Skull_%28status%29_icon.png' : 'Quest_point_icon.png') + '<span>' + _psEsc(q.name) + '</span></li>'; })); if (h.x.quests.length > 3) need.push('<li><span class="cp-ic"></span><span>and ' + (h.x.quests.length - 3) + ' more quests</span></li>'); if (h.x.other) need.push('<li><span class="cp-ic"></span><span>Combat level, total level or quest points</span></li>');
    return '<li><span class="gp-pic">' + gpPic(h.e) + '</span><div><button type="button" class="gp-n" onclick="psOpenEntry(' + h.e.order + ')">' + _psEsc(h.e.name) + '</button><p>' + gpWho([h.m]) + 'needs</p><ul>' + need.join('') + '</ul></div></li>'; }).join('') + '</ul>' + (H.length > lim ? '<button type="button" class="hm-link gp-more" onclick="_gp.all.h=true;gpDraw()">Show all ' + H.length + '</button>' : '') : '<p class="hm-muted">No boss is waiting on just one person.</p>'); }

// The group as one account: what everybody has, and what at least one of you has
function gpTeam() {
  var ms = _gp.list, pl = ms.filter(function(m) { return m.plugin; }), L = gpList(), row = function(ic, l, keys, has, who) { if (who.length < 2) return ''; var any = 0, all = 0; keys.forEach(function(k) { var n = who.filter(function(m) { return has(m, k); }).length; if (n) any++; if (n === who.length) all++; }); var t = keys.length;
    return '<div class="gp-tm"><span>' + gpImg(ic) + l + '</span><span class="gp-2" role="img" aria-label="Everyone has ' + all + ', someone has ' + any + ', of ' + t + '"><i class="any" style="width:' + any / t * 100 + '%"></i><i style="width:' + all / t * 100 + '%"></i></span><span><b>' + all.toLocaleString() + '</b> everyone, <b>' + any.toLocaleString() + '</b> between you <small>of ' + t.toLocaleString() + '</small></span></div>'; };
  var by = function(t) { return L.filter(function(e) { return t.indexOf(e.type) >= 0; }); }, has = function(m, e) { return m.done.has(e.order); }, u = {}; CLOG_DATA.forEach(function(i) { u[i.name.toLowerCase() + '|' + (i.slotNo || 1)] = 1; }); var lg = ms.filter(function(m) { return Object.keys(m.clog || {}).length; });
  var rfd = by(['Quest']).filter(psRfdPart);
  var g = ms.map(function(m) { return gpGained(m); }), tot = g.reduce(function(a, x) { return a + (x || 0); }, 0);
  return gpCard('Your group as one', 'Solid is what everyone has. The lighter part is what at least one of you has.', row('Quest_point_icon.png', 'Quests', by(['Quest']).filter(function(e) { return !psRfdPart(e); }).concat([null]), function(m, e) { return e ? has(m, e) : rfd.every(function(x) { return has(m, x); }); }, pl) + row('Achievement_Diaries.png', 'Diaries', by(['Diary']), has, pl) + row('Skull_%28status%29_icon.png', 'Bosses', by(['Boss']), has, ms) + row('Collection_log.png', 'Log items', Object.keys(u), function(m, k) { return m.clog[k.split('|')[0]]; }, lg) +
    (tot ? '<h3>' + psFmtXp(tot) + ' XP this week</h3><div class="gp-stack">' + ms.map(function(m, i) { return g[i] ? '<i style="flex:' + g[i] + ';background:var(--p' + m.c + ')" title="' + _psEsc(m.rsn) + ': ' + psFmtXp(g[i]) + '"></i>' : ''; }).join('') + '</div><ul class="gp-xp">' + ms.map(function(m, i) { return [m, g[i]]; }).sort(function(a, b) { return (b[1] || 0) - (a[1] || 0); }).map(function(x) { return '<li>' + gpDot(x[0]) + _psEsc(x[0].rsn) + '<b>' + (x[1] == null ? 'No history yet' : '+' + psFmtXp(x[1])) + '</b></li>'; }).join('') + '</ul>' : '')); }
function gpGained(p) { var cut = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10), h = (p.days || []).filter(function(d) { return d.total_xp != null; }); if (h.length < 2 || h[h.length - 1].day < cut) return null; var f = h[0]; h.forEach(function(d) { if (d.day <= cut) f = d; }); return Math.max(0, h[h.length - 1].total_xp - f.total_xp); }

function gpBest() {
  return gpCard('Who to ask', 'The highest level in each skill, and who has it.', '<div class="gp-best">' + SKILLS.map(function(s) { var k = s.name.toLowerCase(), o = _gp.list.slice().sort(function(a, b) { return (b.stats[k] || 1) - (a.stats[k] || 1) || (b.xp[k] || 0) - (a.xp[k] || 0); })[0]; return '<div title="' + _psEsc(_gp.list.map(function(p) { return p.rsn + ' ' + (p.stats[k] || 1); }).join(', ')) + '">' + gpImg(s.icon) + '<span>' + s.name + '<small>' + gpDot(o) + _psEsc(o.rsn) + '</small></span><b>' + (o.stats[k] || 1) + '</b></div>'; }).join('') + '</div>'); }

function gpTable() {
  var ms = _gp.list, F = { some: 'Some have', none: 'Nobody has', every: 'Everyone has', all: 'Everything' }, T = { all: 'All', Quest: 'Quests', Diary: 'Diaries', Boss: 'Bosses' }, rows = gpList().filter(function(e) {
    if (!/^(Quest|Miniquest|Diary|Boss)$/.test(e.type) || (_gp.type !== 'all' && e.type !== _gp.type && !(_gp.type === 'Quest' && e.type === 'Miniquest'))) return false; var kn = e.type === 'Boss' ? ms : ms.filter(function(m) { return m.plugin; }), n = kn.filter(function(m) { return m.done.has(e.order); }).length;
    return _gp.filter === 'all' || (_gp.filter === 'none' && !n) || (_gp.filter === 'every' && n === kn.length && n) || (_gp.filter === 'some' && n && n < kn.length); }), lim = _gp.all.t ? rows.length : 15;
  var tabs = function(o, k) { return '<div class="cp-tabs">' + Object.keys(o).map(function(x) { return '<button type="button" aria-pressed="' + (_gp[k] === x) + '" onclick="_gp.' + k + '=\'' + x + '\';_gp.all.t=false;gpDraw()">' + o[x] + '</button>'; }).join('') + '</div>'; };
  return gpCard('Who has what', '', '<div class="gp-tabs">' + tabs(F, 'filter') + tabs(T, 'type') + '</div>' + (rows.length ? '<div class="cp-scroll"><table class="cp-t gp-t"><thead><tr><th scope="col"><span class="ps-sr">Entry</span></th>' + ms.map(function(m) { return '<th scope="col">' + gpDot(m) + _psEsc(m.rsn) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.slice(0, lim).map(function(e) {
    return '<tr><th scope="row"><span>' + gpImg(TYPE_ICONS[e.type]) + '<button type="button" class="gp-n" onclick="psOpenEntry(' + e.order + ')">' + _psEsc(e.name) + '</button></span></th>' + ms.map(function(m) { var d = m.done.has(e.order), u = !m.plugin && e.type !== 'Boss'; return '<td>' + (d ? '<i class="gp-y" style="background:var(--p' + m.c + ')"></i><span class="ps-sr">done</span>' : u ? '<span title="Not synced with the plugin">?</span>' : '<i class="gp-y no"></i><span class="ps-sr">not done</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' + (rows.length > lim ? '<button type="button" class="hm-link gp-more" onclick="_gp.all.t=true;gpDraw()">Show all ' + rows.length + '</button>' : '') : '<p class="hm-muted">Nothing matches.</p>')); }

function gpDraw() {
  gpBar(); var P = _gp.list, el = $gp('out');
  var chips = '<div class="gp-chips">' + P.map(function(p, i) { return '<div class="hm-card">' + gpDot(p) + '<div><b>' + _psEsc(p.rsn) + '</b><small>' + p.total.toLocaleString() + ' total, ' + p.cb + ' combat' + (p.plugin ? '' : ', hiscores only') + '</small></div><button type="button" class="cp-x" aria-label="Remove ' + _psEsc(p.rsn) + '" onclick="gpDrop(' + i + ')">×</button></div>'; }).join('') + '</div>';
  if (P.length < 2) { el.innerHTML = (P.length ? chips : '') + '<p class="hm-muted">' + (P.length ? 'Add at least one more player.' : 'Add your group to see what you can all do tonight.') + '</p>'; return; }
  var no = P.filter(function(p) { return !p.plugin; }), b = gpBosses();
  var dn = no.filter(function(p) { return p.down; }); no = no.filter(function(p) { return !p.down; });
  el.innerHTML = chips + (dn.length ? '<p class="hm-muted cp-note" style="margin-top:0">Plugin data for ' + _psEsc(psNiceList(dn.map(function(p) { return p.rsn; }))) + ' can\'t be reached right now, so only levels and boss kills are known. Try again in a few minutes.</p>' : '') + (no.length ? '<p class="hm-muted cp-note" style="margin-top:0">' + _psEsc(psNiceList(no.map(function(p) { return p.rsn; }))) + (no.length > 1 ? ' haven\'t' : ' hasn\'t') + ' synced with the plugin, so only levels and boss kills are known.</p>' : '') +
    gpTonight(b.ready) + '<div class="cp-grid"><div>' + gpHeld(b.held) + '</div><div>' + gpTeam() + '</div></div>' + gpBest() + gpTable() + '<p class="hm-muted">Boss kills come from the hiscores, which only list a player after a minimum number of kills. Someone shown as new may still have a few kills.</p>'; }

document.addEventListener('ps:data', function() { var i = _gp.list.findIndex(function(p) { return p.me; }), m = gpMe(); if (i >= 0 && m && psNameKey(m.rsn) === psNameKey(_gp.list[i].rsn)) { m.c = _gp.list[i].c; m.days = _gp.list[i].days; _gp.list[i] = m; } else if (!_gp.list.length && m && !_gp.busy && !_gp.start) gpJoin(m); gpDraw(); });
// Start with the group in the address, then the last one used here, then just you
(function() {
  var q = new URLSearchParams(location.search).get('names'), seen = {}; if (q === null) { try { q = localStorage.getItem('ps_group'); } catch (e) {} } q = q || psGetLastRsn() || '';
  var names = q.split(',').map(function(n) { return n.trim(); }).filter(function(n) { var k = psNameKey(n); if (!n || seen[k]) return false; return seen[k] = 1; }).slice(0, 5);
  _gp.start = true; gpDraw(); names.reduce(function(a, n) { return a.then(function() { return gpAdd(n); }); }, Promise.resolve()).then(function() { _gp.start = false; if (names.length) gpUrl(); gpDraw(); }); })();
