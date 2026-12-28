// PROGRESSION (progression.html). The whole list in order: a board of every step, what to do next, then the list.
// Ticks go through toggleDone() in shared.js, so everything else on the site stays in step.
var _pg = { type: '', show: '', q: '', just: 0, here: null, comm: null, L: [] };
var $pg = function(id) { return document.getElementById('pg-' + id); };
var PG_ICON = { 'Quest': 'Quest_point_icon.png', 'Miniquest': 'Quest_start_icon.png', 'Diary': 'Achievement_Diaries.png', 'Activity/Goal': 'Minigame_map_icon.png', 'Unlock': 'Member_icon.png', 'Boss': 'Skull_%28status%29_icon.png' };
var PG_TIER = { early: 'Early game', mid: 'Mid game', late: 'Late game', end: 'End game' };
var pgType = function(t) { return t === 'Activity/Goal' ? 'Activity' : t; };
function pgImg(u, alt) { return '<img src="' + _psEsc(u) + '" alt="" loading="lazy" onerror="' + (alt ? 'this.onerror=null;this.style.visibility=\'\';this.src=\'' + PS_WIMG + alt + '\'' : 'this.style.visibility=\'hidden\'') + '">'; }
function pgItem(o) { var p = PS_ITEM_PIC[o]; return p ? '<i class="pg-it" style="--x:' + p[0] + ';--y:' + p[1] + ';--w:' + p[2] + ';--h:' + p[3] + '"></i>' : ''; }
function pgPic(e, c) {
  var r = e.type === 'Boss' && bossFor(e), it = pgItem(e.order);
  return '<span class="pg-pic ' + (c || '') + (r && r.image ? ' boss' : '') + '">' + (r && r.image ? pgImg(psBossImg(r.image)) : it || pgImg(PS_WIMG + (PG_ICON[e.type] || PG_ICON.Quest))) + '</span>'; }
function pgSkill(name, n, cls, tip) { var i = psSkillIcon(name); return '<span class="pg-sk ' + (cls || '') + '" title="' + _psEsc(tip || name) + '">' + (i ? '<img src="' + i + '" alt="' + _psEsc(name) + '" loading="lazy">' : _psEsc(name.charAt(0).toUpperCase() + name.slice(1)) + ' ') + n + '</span>'; }

// One entry with everything the page needs to know about it. st: done, ready, locked, or todo when we don't know the player
function pgInfo(e, who, known) {
  var done = completedSet.has(e.order), m = done ? null : psMissing(e, who), need = m ? m.skills.length + m.quests.length + m.other : 0;
  return { e: e, pos: e._pos, m: m, st: done ? 'done' : !known ? 'todo' : need ? 'locked' : 'ready', need: need }; }
function pgLoad() {
  var who = psMe(), known = who.hasStats || who.qp > 0, list = getActiveData(), R = psTierRanges(list);
  _pg.who = who; _pg.known = known; _pg.L = list.map(function(e) { return pgInfo(e, who, known); });
  _pg.get = psToCollect();
  _pg.T = TIERS.map(function(t) { return { t: t, name: PG_TIER[t.id] || t.label, all: _pg.L.filter(function(x) { return psInTier(x.e, t, R); }) }; });
  var open = _pg.L.filter(function(x) { return (x.st === 'ready' || x.st === 'todo') && !x.e.isStartMarker; });
  // Where you're up to: the point with most of what's done before it and most of what isn't after it. One forgotten unlock
  // near the start doesn't drag it back. Unlocks, activities and bosses don't tick themselves, so missing ones count for less
  var best = 0, sum = 0, at = 0; _pg.L.forEach(function(x, i) { sum += x.st === 'done' ? 1 : /quest|diary/i.test(x.e.type) ? -1 : -.3; if (sum > best) { best = sum; at = i + 1; } });
  _pg.next = open.filter(function(x) { return x.pos > at; }); _pg.skip = open.filter(function(x) { return x.pos <= at; });
  if (!_pg.next.length) { _pg.next = _pg.skip; _pg.skip = []; } _pg.here = _pg.next[0] || null; }

function pgTop() {
  var seen = {}, U = _pg.L.filter(function(x) { return seen[x.e.order] ? false : seen[x.e.order] = 1; }), d = U.filter(function(x) { return x.st === 'done'; }).length, n = psGetLastRsn(), t = _pg.T.filter(function(t) { return t.all.indexOf(_pg.here) >= 0; })[0];
  $pg('sub').innerHTML = n ? _psEsc(n) + (ironmanMode ? ', Ironman order' : '') : 'Everything worth doing, in the order to do it. <button type="button" class="hm-link" onclick="psOpenLookup()">Look yourself up</button> or <a class="hm-link" href="stats.html">enter your levels</a>.';
  var c = function(l, v, s) { return '<div><small>' + l + '</small><b>' + v + '</b><i>' + s + '</i></div>'; };
  $pg('nums').innerHTML = c('Done', d, 'of ' + U.length) + c('Quest points', playerQP, 'so far') + (_pg.known ? c('Ready now', _pg.next.length + _pg.skip.length, 'to do') : '') + c('You\u2019re in', t ? '<span class="pg-c ' + t.t.id + '">' + t.name.replace(' game', '') + '</span>' : 'Finished', t ? 'game' : 'the lot'); }

// ── The board: one square for every step ──
function pgBoard() {
  var sl = $pg('board').scrollLeft; $pg('board').style.setProperty('--cols', _pg.T.map(function(t) { return Math.ceil(t.all.length / 6) + 'fr'; }).join(' '));
  $pg('board').innerHTML = _pg.T.map(function(t) { var d = t.all.filter(function(x) { return x.st === 'done'; }).length;
    return '<div class="pg-bt ' + t.t.id + (t.all.indexOf(_pg.here) >= 0 ? ' at' : '') + '"><p><b>' + t.name + '</b> <span>' + (d === t.all.length ? 'complete' : d + ' of ' + t.all.length) + '</span></p><div class="pg-cells">' + t.all.map(function(x) {
      return '<i class="' + x.st + (x.e.type === 'Boss' ? ' b' : '') + (x === _pg.here ? ' here' : '') + '" data-p="' + x.pos + '"></i>'; }).join('') + '</div></div>'; }).join(''); $pg('board').scrollLeft = sl; pgCap(); }
// On a phone the tiers sit side by side: start on the one you're in
function pgLand() { var b = $pg('board'), a = b.querySelector('.at'); if (a && b.scrollWidth > b.clientWidth + 5) b.scrollLeft = a.offsetLeft - b.offsetLeft - (b.clientWidth - a.offsetWidth) / 2; }
function pgCap(p) {
  var x = p && _pg.L[p - 1], k = function(c, t) { return '<span><i class="' + c + '"></i>' + t + '</span>'; };
  var at = _pg.T.filter(function(t) { return t.all.indexOf(x || _pg.here) >= 0; })[0]; $pg('cap').className = at ? at.t.id : 'end';
  $pg('cap').innerHTML = x ? '<b>' + _psEsc(x.e.name) + '</b><span>' + pgType(x.e.type) + ', step ' + x.pos + (x.st === 'done' ? ', done' : x.st === 'ready' ? ', ready for you' : x.st === 'locked' ? ', ' + pgNeed(x) : '') + '</span>'
    : k('done', 'Done') + (_pg.known ? k('ready', 'Ready') + k('locked', 'Not yet') : k('todo', 'To do')) + k('ready b', 'Boss') + (_pg.here ? k('here', 'You') : ''); }
function pgNeed(x) { var a = x.m.quests.slice(0, 1).map(function(q) { return q.name; }).concat(x.m.skills.slice(0, 2).map(function(s) { return s.need + ' ' + s.name; })), r = x.need - a.length; return 'needs ' + (a.length ? a.join(', ') + (r > 0 ? ' and ' + r + ' more' : '') : 'a higher combat, total or quest point level'); }
// Opens the right tier  and scrolls to it
function pgGo(p) {
  var x = _pg.L[p - 1], t; if (!x) return; if (_pg.type || _pg.show || _pg.q) { _pg.type = _pg.show = _pg.q = ''; $pg('q').value = ''; $pg('show').value = ''; }
  t = _pg.T.filter(function(t) { return t.all.indexOf(x) >= 0; })[0]; openTiers.add(t.t.id); pgList(); var r = $pg('r-' + p); if (!r) return;
  r.scrollIntoView({ block: 'center' }); r.classList.add('flash'); setTimeout(function() { r.classList.remove('flash'); }, 1600); }

// ── Do next, and one step away: two rows of cards that scroll sideways ──
function pgKind(e) { return '<span class="pg-k k-' + psTypeClass(e.type) + '">' + pgType(e.type) + '</span>'; }
function pgCard(x) {
  var e = x.e, n = psLeadsTo(e.order, _pg.who), q = /quest/i.test(e.type) && typeof QUEST_DATA !== 'undefined' && QUEST_DATA[e.name], bits = [e.qp ? psPlural(e.qp, 'quest point') : '', q && q.length ? q.length.toLowerCase() : e.type === 'Boss' && e.bossTier ? e.bossTier.replace(' tier', '').toLowerCase() : '', e.location].filter(Boolean).slice(0, 2);
  return '<li class="pg-n k-' + psTypeClass(e.type) + '"><button type="button" class="pg-tk" role="checkbox" aria-checked="false" aria-label="Mark ' + _psEsc(e.name) + ' done" title="Mark done" onclick="pgTick(' + e.order + ')"><i></i></button>' + pgPic(e, 'l') + '<div><button type="button" class="pg-nm" onclick="pgWin(' + e.order + ')">' + _psEsc(e.name) + '</button><span class="pg-m">' + pgKind(e) + (bits.length ? ', ' + _psEsc(bits.join(', ')) : '') + '</span><span class="pg-m">' + (n ? 'Leads to <b>' + n + '</b> more' : 'Step ' + x.pos) + '</span></div></li>'; }
function pgAway(u) {
  var k = u.kind === 'skill', nm = u.opens.slice(0, 2).map(function(e) { return _psEsc(e.name); }).join(', ') + (u.opens.length > 2 ? ' +' + (u.opens.length - 2) : '');
  return '<li class="pg-n ' + (k ? 'k-skill' : 'k-Quest') + '">' + (k ? '<span class="pg-pic l">' + pgImg(psSkillIcon(u.skill)) + '</span>' : pgPic(u.quest, 'l')) + '<div>' + (k ? '<b class="pg-nm">' + u.have + ' to ' + u.level + ' ' + _psEsc(u.skill) + '</b><span class="pg-m">' + psFmtXp(u.xp) + ' xp to go</span>' : '<button type="button" class="pg-nm" onclick="pgWin(' + u.quest.order + ')">' + _psEsc(u.quest.name) + '</button><span class="pg-m">You can start it now</span>') + '<span class="pg-m">Opens <b>' + nm + '</b></span></div></li>'; }
function pgLane(id, html) { var u = $pg(id), x = u.scrollLeft; u.innerHTML = html; u.scrollLeft = x; pgEnds(u); }
function pgEnds(u) { var b = u.parentNode.querySelectorAll('.pg-ar button'), more = u.scrollWidth > u.clientWidth + 5; b[0].parentNode.hidden = !more; b[0].disabled = u.scrollLeft < 5; b[1].disabled = u.scrollLeft + u.clientWidth > u.scrollWidth - 5; }
function pgSlide(b, d) { var u = b.closest('section').querySelector('ul'); u.scrollBy({ left: d * u.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
function pgNext() {
  var N = _pg.next.slice(0, 10), sk = _pg.skip.length, o = (_pg.known && psUnlockOptions() || []).slice(0, 8);
  $pg('next').hidden = !N.length; $pg('step').hidden = !o.length; if (N.length) pgLane('nextl', N.map(pgCard).join('')); if (o.length) pgLane('stepl', o.map(pgAway).join(''));
  $pg('skip').hidden = !sk; $pg('skip').textContent = sk + ' skipped earlier';
  var g = Object.keys(_pg.get).length; $pg('get').hidden = !g; $pg('get').innerHTML = g ? '<i class="pg-bang">!</i><span>You\u2019ve unlocked <b>' + psPlural(g, 'thing') + '</b> you still need to go and get.</span> <button type="button" class="hm-link" onclick="pgOnly(\'get\')">Show me</button>' : ''; }
function pgOnly(f) { _pg.type = _pg.q = ''; $pg('q').value = ''; _pg.show = $pg('show').value = f; _pg.L.filter(pgFit).forEach(function(x) { _pg.T.forEach(function(t) { if (t.all.indexOf(x) >= 0) openTiers.add(t.t.id); }); }); pgList(); $pg('types').scrollIntoView({ block: 'start' }); scrollBy(0, -90); }

// ── The list ──
function pgFit(x) { var e = x.e, q = _pg.q; return (!_pg.type || (_pg.type === 'Quest' ? /quest/i.test(e.type) : e.type === _pg.type)) && (!_pg.show || (_pg.show === 'get' ? _pg.get[x.e.order] : _pg.show === 'skip' ? _pg.skip.indexOf(x) >= 0 : _pg.show === 'todo' ? x.st !== 'done' : _pg.show === 'ready' ? x.st === 'ready' || x.st === 'todo' : x.st === _pg.show)) && (!q || (e.name + ' ' + e.location + ' ' + e.type).toLowerCase().indexOf(q) >= 0); }
function pgReqs(x) {
  var e = x.e, all = parseSkillReqs(e.skillReqs), sk = [], short = {}, skill = function(r) { return SKILLS.some(function(s) { return s.name.toLowerCase() === r.skill.toLowerCase(); }); };
  if (x.st === 'done') return '';
  if (x.m) x.m.skills.forEach(function(s) { short[s.k] = s; });
  var L = all.filter(function(r) { return x.st === 'todo' || (skill(r) ? short[r.skill.toLowerCase()] : (r.isQP ? _pg.who.qp : r.skill.toLowerCase() === 'combat' ? _pg.who.cb : _pg.who.total) < r.level); });
  sk = L.slice(0, 5).map(function(r) { var s = short[r.skill.toLowerCase()]; return skill(r) ? pgSkill(r.skill, r.level, x.st === 'locked' ? 'no' : '', s ? s.name + ' ' + s.need + ', you have ' + s.have : r.skill + ' ' + r.level) : '<span class="pg-sk ' + (x.st === 'locked' ? 'no' : '') + '">' + _psEsc(r.isQP ? r.level + ' QP' : r.skill.charAt(0).toUpperCase() + r.skill.slice(1) + ' ' + r.level) + '</span>'; });
  if (L.length > 5) sk.push('<span class="pg-sk">+' + (L.length - 5) + '</span>');
  var q = x.st === 'todo' ? [] : x.m.quests; if (q.length) sk.push('<span class="pg-q">' + pgImg(PS_WIMG + PG_ICON.Quest) + '<em>' + _psEsc(q[0].name) + '</em>' + (q.length > 1 ? '</span><span class="pg-q n">+' + (q.length - 1) : '') + '</span>');
  return sk.join(''); }
function pgRow(x) {
  var e = x.e, mark = e.isStartMarker, kc = bossKC[e.order] || 0, r = kc && bossFor(e), dr = r && r.drops || [], got = dr.filter(function(d) { return obtainedDrops[e.order + '-' + d.name]; }).length, p = _pg.comm && x.st === 'done' ? psOverall(_pg.comm, e.order) : null, need = pgReqs(x);
  var log = kc ? [] : psLogItems(e), lg = log.filter(function(i) { return clogObtained[i.name.toLowerCase()]; }).length, bang = _pg.get[e.order];
  var tag = bang ? '<span class="pg-goget">Unlocked, go and get it</span>' : x === _pg.here ? '<span class="pg-here">You\u2019re here</span>' : p !== null && p <= .15 ? '<span class="pg-rare" title="Share of synced players who have this">' + psSharePct(p * _pg.comm.n, _pg.comm.n) + ' of players</span>' : mark ? '<span class="pg-rare">start here</span>' : userNotes[e.order] ? '<span class="pg-rare">your notes</span>' : '';
  return '<li id="pg-r-' + x.pos + '" class="pg-r ' + x.st + (x === _pg.here ? ' here' : '') + (_pg.just === e.order ? ' just' : '') + (_pg.open === e.order ? ' open' : '') + '" data-e="' + e.order + '"><button type="button" class="pg-tk" role="checkbox" aria-checked="' + (x.st === 'done') + '" aria-label="' + _psEsc(e.name) + '" data-o="' + e.order + '"' + (mark ? ' disabled title="Ticks by itself when the quest is done"' : ' onclick="pgTick(' + e.order + ')"') + '><i></i></button><span class="pg-ps">' + x.pos + '</span>' + (bang ? '<span class="pg-pic">' + pgPic(e) + '<i class="pg-bang" title="You still need to get this">!</i></span>' : pgPic(e)) +
    '<div class="pg-b"><button type="button" class="pg-nm" aria-expanded="' + (_pg.open === e.order) + '">' + _psEsc(e.name) + '</button>' + tag + '</div><span class="pg-ty">' + pgKind(e) + '<span class="pg-lo">' + _psEsc(e.location) + '</span></span><span class="pg-wh">' + _psEsc(e.location) + '</span><div class="pg-rq">' + (need || (kc ? '<span class="pg-sk">' + kc.toLocaleString() + ' kills' + (dr.length ? ', ' + got + '/' + dr.length + ' drops' : '') + '</span>' : lg ? '<span class="pg-sk">' + lg + '/' + log.length + ' log items</span>' : '')) + '</div><span class="pg-qp">' + (e.qp || '') + '</span>' + (x.st === 'done' ? '' : planAddBtn('spine', e.order)) + '<span class="pg-cv" aria-hidden="true"></span></li>' + (_pg.open === e.order ? pgSlot(e.order) : ''); }
function pgTier(id) { var o = openTiers.has(id); if (o) openTiers.delete(id); else openTiers.add(id); saveToStorage(); pgList(); var h = $pg('t-' + id), top = h.parentNode.getBoundingClientRect().top; if (o && top < 0) scrollBy(0, top - 80); h.focus({ preventScroll: true }); }
function pgList() {
  var types = [['', 'Everything'], ['Quest', 'Quests'], ['Boss', 'Bosses'], ['Diary', 'Diaries'], ['Activity/Goal', 'Activities'], ['Unlock', 'Unlocks']], keep = _pg.type;
  $pg('types').innerHTML = types.map(function(t) { _pg.type = t[0]; var a = _pg.L.filter(function(x) { return !x.e.isStartMarker && (!t[0] || (t[0] === 'Quest' ? /quest/i.test(x.e.type) : x.e.type === t[0])); }), d = a.filter(function(x) { return x.st === 'done'; }).length;
    return '<button type="button" aria-pressed="' + (keep === t[0]) + '" onclick="_pg.type=\'' + t[0] + '\';pgList()">' + t[1] + '<small>' + d + '/' + a.length + '</small></button>'; }).join(''); _pg.type = keep;
  var any = false, f = _pg.type || _pg.show || _pg.q;
  pgPark(); $pg('list').innerHTML = _pg.T.map(function(t) { var a = t.all.filter(pgFit); if (!a.length) return ''; any = true;
    var d = a.filter(function(x) { return x.st === 'done'; }).length, op = !!_pg.q || openTiers.has(t.t.id);
    return '<section class="pg-t ' + t.t.id + (op ? ' open' : '') + (d === a.length ? ' full' : '') + '"><div class="pg-th"><button type="button" id="pg-t-' + t.t.id + '" aria-expanded="' + op + '" onclick="pgTier(\'' + t.t.id + '\')"><b>' + t.name + '</b><span class="hm-bar"><i style="width:' + d / a.length * 100 + '%"></i></span><span>' + (d === a.length ? 'Complete' : d + ' of ' + a.length) + '</span></button>' + (op ? '<button type="button" class="hm-link" onclick="pgAll(\'' + t.t.id + '\')">' + (d === a.length ? 'Untick all' : 'Tick all') + '</button>' : '') + '</div>' + (op ? '<ol>' + a.map(pgRow).join('') + '</ol>' : '') + '</section>'; }).join('') || '<p class="hm-muted">' + (_pg.show === 'ready' && !f ? 'Nothing is ready yet.' : 'Nothing matches.') + '</p>'; pgUnpark(); pgUrl(); }
// The filters live in the address, so a filtered list can be linked to
function pgUrl() { var q = []; if (_pg.type || _pg.show) q.push('filter=' + encodeURIComponent([_pg.type, _pg.show === 'ready' ? 'available' : _pg.show].filter(Boolean).join(','))); if (_pg.q) q.push('q=' + encodeURIComponent(_pg.q)); try { history.replaceState(null, '', location.pathname + (q.length ? '?' + q.join('&') : '') + location.hash); } catch (e) {} }
function pgFromUrl() {
  var p = new URLSearchParams(location.search), q = (p.get('q') || '').trim();
  (p.get('filter') || '').split(',').forEach(function(f) { f = f.trim(); if (/^(Mini)?quest$/i.test(f)) _pg.type = 'Quest'; else if (/^(Boss|Diary|Unlock|Activity\/Goal)$/.test(f)) _pg.type = f; else if (f === 'available') _pg.show = 'ready'; else if (/^(todo|ready|skip|get|locked|done)$/.test(f)) _pg.show = f; });
  _pg.q = q.toLowerCase(); $pg('q').value = q; $pg('show').value = _pg.show; }

// ── Opening a step ──
// A row opens in place, one at a time. It borrows the info window's own panel, so the tabs, notes, kill
// counts and buttons are the same code. Links to other steps still use the window, and closing it puts
// the panel back in the row.
var pgBase = window.openDetail, pgPanel = $pgd('panel'), pgOver = $pgd('overlay');
function $pgd(id) { return document.getElementById('detail-' + id); }
function pgSlot(o) { return '<li class="pg-x" id="pg-x"' + (_pg.win ? ' style="min-height:' + _pg.h + 'px"' : '') + '><button type="button" class="hm-link pg-xc" onclick="pgOpen(' + o + ')">Close</button></li>'; }
function pgPark() { _pg.foc = pgPanel.contains(document.activeElement) && document.activeElement; if (pgPanel.parentNode !== pgOver) pgOver.appendChild(pgPanel); }
function pgUnpark() { var s = $pg('x'); if (!s) { if (!_pg.win) _pg.open = 0; return; } if (!_pg.win) { s.insertBefore(pgPanel, s.firstChild); if (_pg.foc && _pg.foc.isConnected) _pg.foc.focus({ preventScroll: true }); } }
function pgTab() { var t = pgPanel.querySelector('.detail-tab.active'); return t && t.textContent.trim().split(/[ (0-9]/)[0]; }
function pgFill(o, tab) {
  if (currentDetailOrder !== o) { $pgd('subtitle').innerHTML = $pgd('actions').innerHTML = ''; $pgd('body').innerHTML = '<p class="hm-muted">Loading\u2026</p>'; }
  pgBase(o); pgOver.classList.remove('open'); currentDetailOrder = o; pgActs();
  if (tab) Array.prototype.some.call(pgPanel.querySelectorAll('.detail-tab'), function(b) { if (b.textContent.trim().indexOf(tab) === 0) { if (!b.classList.contains('active')) b.click(); return true; } }); }
// The row has its own tick box, so the window's Mark done button goes
function pgActs() { var a = $pgd('actions'), b = a.querySelector('.detail-action-primary'); if (b) b.remove(); a.hidden = !a.children.length; }
function pgOpen(o) {
  var old = $pg('x'), row = document.querySelector('#pg-list .pg-r[data-e="' + o + '"]'), y = row.getBoundingClientRect().top, close = _pg.open === o, set = function(r, v) { r.classList.toggle('open', v); r.querySelector('.pg-nm').setAttribute('aria-expanded', v); };
  pgPark(); if (old) { set(old.previousElementSibling, false); old.remove(); } _pg.open = close ? 0 : o; currentDetailOrder = null;
  if (!close) { set(row, true); row.insertAdjacentHTML('afterend', pgSlot(o)); $pg('x').insertBefore(pgPanel, $pg('x').firstChild); pgFill(o); }
  scrollBy(0, row.getBoundingClientRect().top - y); if (y < 110) { scrollBy(0, row.getBoundingClientRect().top - 130); row.querySelector('.pg-nm').focus({ preventScroll: true }); } }
function pgWin(o) { var s = $pg('x'); if (s && !_pg.win) { _pg.h = s.offsetHeight; _pg.tab = pgTab(); s.style.minHeight = _pg.h + 'px'; pgPark(); } _pg.win = 1; pgBase(o); }
window.openDetail = function(o) {
  if (_pg.hash === o) { _pg.hash = 0; var x = _pg.L.filter(function(x) { return x.e.order === o; })[0]; if (x) { pgGo(x.pos); if (_pg.open !== o) pgOpen(o); return; } }
  if (_pg.open === o && !_pg.win) pgFill(o, pgTab()); else if (_pg.win) pgBase(o); else pgWin(o); };
window.closeDetailBtn = function() { if (!_pg.win) return; pgOver.classList.remove('open'); _pg.win = 0; currentDetailOrder = null; var s = $pg('x'); if (s) { s.style.minHeight = ''; pgUnpark(); pgFill(_pg.open, _pg.tab); } };
$pg('list').addEventListener('click', function(e) { var r = e.target.closest('.pg-r'); if (r && !e.target.closest('.pg-tk, .path-add-btn') && !String(getSelection())) pgOpen(+r.dataset.e); });
document.querySelector('.pg-lanes').addEventListener('click', function(e) { var c = e.target.closest('.pg-n'), b = c && !e.target.closest('button') && c.querySelector('button.pg-nm'); if (b) b.click(); });
// Don't redraw the list under someone typing a note or a kill count: wait until they've finished
function pgTyping() { var a = document.activeElement; return !_pg.win && pgPanel.contains(a) && /INPUT|TEXTAREA/.test(a.tagName); }
pgPanel.addEventListener('focusout', function() { setTimeout(function() { if (_pg.stale && !pgTyping()) pgDraw(true); }, 0); });

// ── Ticking ──
function pgTick(o) {
  var e = psEntry(o), was = completedSet.has(o), r = e.type === 'Boss' && bossFor(e), had = r ? (r.drops || []).filter(function(d) { return obtainedDrops[o + '-' + d.name]; }) : [];
  var old = new Set(completedSet); toggleDone(o); var gave = was ? [] : SPINE_DATA.filter(function(x) { return x.order !== o && completedSet.has(x.order) && !old.has(x.order); }).map(function(x) { return x.name; }).filter(function(n, i, a) { return a.indexOf(n) === i; });
  _pg.just = was ? 0 : o; pgDraw(true); clearTimeout(pgTick.t); pgTick.t = setTimeout(function() { _pg.just = 0; }, 900);
  planToast(e.name + (was ? ' unticked' : ' done') + (gave.length ? '. Unlocked ' + psNiceList(gave.slice(0, 3)) : ''), function() { toggleDone(o); had.forEach(function(d) { obtainedDrops[o + '-' + d.name] = true; syncDropToClog(d.name, true); }); if (had.length) saveToStorage(); pgDraw(true); }); }
function pgAll(id) {
  var a = _pg.T.filter(function(t) { return t.t.id === id; })[0].all.filter(pgFit), all = a.every(function(x) { return x.st === 'done'; }), old = new Set(completedSet), set = function() { recalcQPFromCompleted(); saveToStorage(); pgDraw(true); }, n = 0;
  a.forEach(function(x) { var o = x.e.order; if (all) completedSet.delete(o); else if (!completedSet.has(o)) { completedSet.add(o); n++; } }); set(); planToast(all ? a.length + ' unticked' : n + ' ticked', function() { completedSet = old; set(); }); }

function pgDraw(keep) {
  var y = scrollY, f = document.activeElement, fo = f && f.dataset && f.dataset.o; _pg.stale = 0; pgLoad(); var n = psGetLastRsn() + (ironmanMode ? '+' : ''); if (n !== _pg.rsn) { _pg.rsn = n; _pg.set = 0; _pg.land = 1; } if (!_pg.set) { var t0 = _pg.T.filter(function(t) { return t.all.indexOf(_pg.here) >= 0; })[0]; openTiers.clear(); openTiers.add(t0 ? t0.t.id : 'end'); if (_pg.known) _pg.set = 1; } pgTop(); pgBoard(); pgNext(); pgList(); if (_pg.land && _pg.known) { _pg.land = 0; pgLand(); }
  if (keep) scrollTo(0, y); if (fo) { var b = document.querySelector('#pg-list [data-o="' + fo + '"]'); if (b) b.focus({ preventScroll: true }); } }
$pg('board').addEventListener('pointerover', function(e) { if (e.pointerType !== 'touch') pgCap(e.target.dataset.p); });
$pg('board').addEventListener('pointerleave', function() { pgCap(); });
$pg('board').addEventListener('click', function(e) { if (e.target.dataset.p) pgGo(+e.target.dataset.p); });
document.addEventListener('ps:data', function() { if (pgTyping()) _pg.stale = 1; else pgDraw(true); });
_pg.hash = +(location.hash.match(/^#entry-(\d+)$/) || [])[1] || 0;
pgFromUrl(); pgDraw(); pgLand();
['nextl', 'stepl'].forEach(function(id) { $pg(id).addEventListener('scroll', function() { pgEnds(this); }, { passive: true }); });
psCommunity().then(function(d) { if (d) { _pg.comm = d; pgList(); } });
setTimeout(function() { if (_pg.next.slice(0, 10).some(function(x) { return /quest/i.test(x.e.type); })) psLazy('quest', pgNext); }, 300);
document.addEventListener('keydown', function(e) { if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) { e.preventDefault(); $pg('q').focus(); $pg('q').select(); } });
