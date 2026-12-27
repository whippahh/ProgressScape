// COMBAT TASKS (combat.html). All tasks by boss, and a route to a reward tier.
// CA_RATES (ca_rates.js) is the share of players who have each task, from the OSRS Wiki.

// ── Route: finds the tasks most players manage first, enough to reach a reward ──
// Tasks with no boss page on Progression: what stands in the way instead (Slayer levels from the wiki)
var RT_NEEDS = {
  'Aberrant Spectre': { slayer: 60 }, 'Bloodveld': { slayer: 50 }, 'Wyrm': { slayer: 62 }, 'Kurask': { slayer: 70 }, 'Skeletal Wyvern': { slayer: 72 },
  'Gargoyle': { slayer: 75 }, 'Brutal Black Dragon': { slayer: 77 }, 'Basilisk Knight': { slayer: 60, done: 'The Fremennik Exiles' },
  'Fragment of Seren': { done: 'Song of the Elves' }, 'Galvek': { done: 'Dragon Slayer II' }, 'Glough': { done: 'Monkey Madness II' }
};
var RT_SPINE = { "TzHaar-Ket-Rak's Challenges": "TzHaar-Ket-Rak's Challenges" };
// Kill counts here add several bosses or modes together, so they can't say which one was killed
var RT_NO_KC = /^(Dagannoth|The Nightmare|Phosani|Tombs of Amascut|Theatre of Blood: Entry)/;
var RT_SKIP = [['raids', 'Raids'], ['wildy', 'Wilderness'], ['team', 'Team tasks'], ['Speed', 'Speed tasks'], ['Perfection', 'No-mistake tasks']];
var RT_WILDY = ['Callisto', 'Venenatis', "Vet'ion", 'Chaos Elemental', 'Chaos Fanatic', 'Crazy Archaeologist', 'Scorpia'];
var RT_TEAM = /\b(duo|trio|two or more|group of|\d-scale)\b/i;
var RT_HARD = 0.08;   // tasks harder than this stay out of a route you can't finish yet, unless asked for

function rtCfg() { var c = {}; try { c = JSON.parse(localStorage.getItem('osrs_ca_route')) || {}; } catch (e) {} return { on: !!c.on, goal: Number(c.goal) || 0, hard: !!c.hard, skip: c.skip || {}, hide: Array.isArray(c.hide) ? c.hide : [] }; }
function rtSave(o) { try { localStorage.setItem('osrs_ca_route', JSON.stringify(Object.assign(rtCfg(), o))); } catch (e) {} rtDraw(); }
function rtN(n) { return Math.round(n).toLocaleString('en-US'); }
function rtS(n, w) { return rtN(n) + ' ' + w + (n === 1 ? '' : 's'); }
function rtEntry(t) {
  if (t.spineId != null) return psEntry(t.spineId);
  var n = RT_SPINE[t.boss] || (RT_NEEDS[t.boss] || {}).done; return n ? psByName()[n.toLowerCase()] : null;
}
function rtBossName(b) { return b === 'N/A' ? 'Anywhere' : b.replace(': Entry Mode', ' (entry)').replace(': Hard Mode', ' (hard)').replace(': Expert Mode', ' (expert)').replace(': Challenge Mode', ' (challenge)'); }
// How many kills a task asks for, or 0 if it isn't a plain "kill it this many times" task
function rtKills(t) {
  if (t.type !== 'Kill Count' || !t.isBoss && !RT_SPINE[t.boss]) return 0;
  var d = t.description, m = d.match(/(\d+) times?\b/); if (m) return +m[1];
  return /\bonce\b/.test(d) ? 1 : 0;
}
// "Kill Zulrah in less than 1 minute 20 seconds" -> { key: same task without the time, v: 80 }
function rtSpeed(t) {
  if (t.type !== 'Speed') return null;
  var s = 0, hit = 0, key = t.description.toLowerCase().replace(/(\d+):(\d\d)( minutes?)?|(\d+) (minutes?|mins?|seconds?)/g, function(x, a, b, c, n, u) { hit = 1; s += a !== undefined ? a * 60 + +b : n * (u[0] === 'm' ? 60 : 1); return ''; });
  return hit ? { key: key.replace(/\b(in|less|than|under|within|and|of|or|a|an|the)\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim(), v: s } : null;
}
// Finishing one of these finishes the ones listed in its `covers` too: more kills, or a faster time
function rtPrep() {
  if (rtPrep.done) return; rtPrep.done = 1;
  CA_DATA.forEach(function(t) { t._p = Math.max(0.5, CA_RATES[t.gameId] || 0.5) / 100; t._k = rtKills(t); t._s = rtSpeed(t); t._e = rtEntry(t); });
  CA_DATA.forEach(function(t) {
    t._covers = CA_DATA.filter(function(o) { return o !== t && o.boss === t.boss && ((t._k && o._k && o._k < t._k) || (t._s && o._s && o._s.key === t._s.key && o._s.v > t._s.v)); });
  });
}
function rtKc(t) { return t._k && t._e && !RT_NO_KC.test(t.boss) ? Number(bossKC[t._e.order]) || 0 : 0; }
function rtLeftOut(t, c) {
  return c.hide.indexOf(t.boss) >= 0 || !!c.skip[t.type] || (c.skip.raids && /^(Chambers of Xeric|Theatre of Blood|Tombs of Amascut)/.test(t.boss)) ||
    (c.skip.wildy && RT_WILDY.indexOf(t.boss) >= 0) || (c.skip.team && (RT_TEAM.test(t.description + t.name) || /^(Theatre of Blood|Nex$)/.test(t.boss)));
}
// What's in the way of a boss: { skills, quests, other, entry } or null when it's open
function rtBlocked(boss, t, who) {
  if (!who.hasStats && !who.done.size) return null;   // nothing known about this player yet
  var e = t._e, n = RT_NEEDS[boss], out = { skills: [], quests: [], other: 0, entry: e };
  if (e && (bossKC[e.order] || bossKC[e.order + '_b'] || (!n && who.done.has(e.order)))) return null;
  if (e && n) { if (!who.done.has(e.order)) out.quests.push(e); } else if (e) Object.assign(out, psMissing(e, who));
  if (out.other && !out.skills.length && !out.quests.length && parseSkillReqs(e.skillReqs).every(function(r) { var k = r.skill.toLowerCase(); return r.isQP ? who.qp >= r.level : /^total/.test(k) ? who.total >= r.level : k !== 'combat' || who.cb >= r.level - 10; })) out.other = 0;      // combat levels here are recommendations
  if (n && n.slayer && (who.stats.slayer || 1) < n.slayer) out.skills.push({ name: 'Slayer', have: who.stats.slayer || 1, need: n.slayer });
  return out.skills.length || out.quests.length || out.other ? out : null;
}
// How far off a locked boss is: levels short, plus its quests. Puts the ones nearly open first
function rtFar(b) { return 5 + b.skills.reduce(function(a, s) { return a + s.need - s.have; }, 0) + b.quests.length * 12 + b.other * 10; }
// The route. Each task scores by the share of players who have it, then:
//  - if you've fought the boss, only its own difficulty counts, not how few people go there
//  - kills you already have count towards a kill task
//  - a boss that's already on the route is worth a bit more than a trip to a new one
function rtBuild(goal, c) {
  rtPrep();
  var who = psMe(), bosses = {}, pts = getCaPoints(), have = [], open = [], locked = {}, out = { have: have, pts: pts, picked: [], locked: [], short: 0 };
  CA_DATA.forEach(function(t) { var b = bosses[t.boss] = bosses[t.boss] || { top: 0, seen: false, block: rtBlocked(t.boss, t, who) }; b.top = Math.max(b.top, t._p); if (caCompleted[t.id] || (t._e && !RT_NEEDS[t.boss] && !/: Expert|: Challenge|: Hard|^The Nightmare|^Phosani/.test(t.boss) && bossKC[t._e.order])) b.seen = true; });
  var free = {}; CA_DATA.forEach(function(t) { if (caCompleted[t.id]) t._covers.forEach(function(o) { free[o.id] = 1; }); });
  CA_DATA.forEach(function(t) {
    if (caCompleted[t.id]) return;
    if (free[t.id] || (t._k && rtKc(t) >= t._k)) { have.push(t); return; }
    if (rtLeftOut(t, c)) return;
    var b = bosses[t.boss], k = rtKc(t); t._x = Math.min(0.97, b.seen ? t._p / b.top : t._p); if (t._k) t._x += (1 - t._x) * k / t._k;
    if (b.block) { (locked[t.boss] = locked[t.boss] || { boss: t.boss, block: b.block, tasks: [] }).tasks.push(t); return; }
    open.push(t);
  });
  var need0 = goal - pts - have.reduce(function(a, t) { return a + t.points; }, 0), all = open.reduce(function(a, t) { return a + t.points; }, 0);
  if (!c.hard && all < need0 && Object.keys(locked).length) { var n0 = open.length; open = open.filter(function(t) { return t._x >= RT_HARD; }); out.hard = n0 - open.length; }
  var need = goal - pts - have.reduce(function(a, t) { return a + t.points; }, 0), sum = 0, inn = {}, on = {};
  function add(t) { if (inn[t.id]) return; inn[t.id] = t; on[t.boss] = 1; sum += t.points; t._covers.forEach(function(o) { if (open.indexOf(o) >= 0) add(o); }); }
  var pool = open.slice();
  while (sum < need && pool.length) {
    var best = -1, bv = -1; pool.forEach(function(t, n) { var v = t._x * (on[t.boss] || bosses[t.boss].seen ? 1 : 0.85); if (v > bv) { bv = v; best = n; } });
    var t = pool.splice(best, 1)[0]; add(t); pool = pool.filter(function(x) { return !inn[x.id]; });
  }
  // the last pick can overshoot: drop the hardest ones that aren't needed (but nothing a kept task covers)
  var list = Object.keys(inn).map(function(k) { return inn[k]; }).sort(function(a, b) { return a._x - b._x; });
  list.slice().forEach(function(t) { if (sum - t.points >= need && !list.some(function(o) { return o._covers.indexOf(t) >= 0; })) { sum -= t.points; list.splice(list.indexOf(t), 1); } });
  out.picked = list; out.need = Math.max(0, need); out.short = Math.max(0, need - sum);
  var low = list.length && !out.short ? list[0]._x : 0.25, by = {};
  list.forEach(function(t) { (by[t.boss] = by[t.boss] || { boss: t.boss, tasks: [], pts: 0, w: 0 }).tasks.push(t); by[t.boss].pts += t.points; by[t.boss].w += t._x * t.points; });
  out.groups = Object.keys(by).map(function(k) { var g = by[k]; g.score = g.w / g.pts; g.tasks.sort(function(a, b) { return b._x - a._x || a.points - b.points; }); return g; }).sort(function(a, b) { return b.score - a.score; });
  out.locked = Object.keys(locked).map(function(k) { var l = locked[k]; l.easy = l.tasks.filter(function(t) { return t._x >= low; }); l.pts = l.easy.reduce(function(a, t) { return a + t.points; }, 0); return l; })
    .filter(function(l) { return l.pts; }).sort(function(a, b) { return b.pts / rtFar(b.block) - a.pts / rtFar(a.block); });
  return out;
}

// ── Page ──
// _ct.tier/type/show/sort/q filter the boss cards. ord keeps their order until a filter changes, so ticking never moves a card
var _ct = { tier: '', type: '', show: '', sort: 'easy', open: {}, ord: null, ropen: {}, seen: '' };
var $ct = function(id) { return document.getElementById('ct-' + id); };
var CT_OTHER = 'Other monsters';
var CT_G = (function() { var m = {}, out = []; CA_DATA.forEach(function(t) { var k = !t.isBoss && !RT_SPINE[t.boss] ? CT_OTHER : t.boss; if (!m[k]) out.push(m[k] = { k: k, i: out.length, tasks: [] }); m[k].tasks.push(t); }); return out; })();
var CT_WHERE = { 'N/A': 'Any monster' };
function ctName(b) { return CT_WHERE[b] || rtBossName(b); }
function ctPic(t, c) { var e = t._e && !RT_NEEDS[t.boss] ? t._e : null, r = e && bossFor(e), u = t.boss === "TzHaar-Ket-Rak's Challenges" ? 'img/bosses/tztok_jad.webp' : r && r.image ? psBossImg(r.image) : 'img/bosses/combat_achievements.webp';
  return '<span class="' + c + (/combat_ach/.test(u) ? ' none' : '') + '"><img src="' + _psEsc(u) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'"></span>'; }
function ctPts(a) { return a.reduce(function(s, t) { return s + t.points; }, 0); }
function ctDone(t) { return !!caCompleted[t.id]; }

function ctTask(t, o) {
  o = o || {}; var on = ctDone(t), k = rtKc(t), by = o.group && o.group.filter(function(x) { return x._covers.indexOf(t) >= 0; }).pop();
  return '<li class="ct-t' + (on ? ' on' : '') + '"><button type="button" class="ct-tk" role="checkbox" aria-checked="' + on + '" aria-label="' + _psEsc(t.name) + '" data-t="' + t.id + '" onclick="ctTick(this.dataset.t)"><i class="ct-ck"></i></button><div><b>' + _psEsc(t.name) + '</b><p>' + _psEsc(t.description) + '</p><small>' +
    [(o.boss ? ctName(t.boss) + ', ' : '') + t.tier + ', ' + rtS(t.points, 'point'), CA_RATES[t.gameId] != null ? CA_RATES[t.gameId] + '% of players' : '', !on && k ? rtN(Math.min(k, t._k)) + ' of ' + rtN(t._k) + ' kills' : '', by ? 'comes with ' + by.name : ''].filter(Boolean).map(function(s) { return '<span>' + _psEsc(s) + '</span>'; }).join('') + '</small></div>' + (on ? '' : planAddBtn('ca', t.id)) + '</li>'; }
function ctTick(id) {
  var t = CA_DATA.find(function(x) { return x.id === id; }), was = ctDone(t), set = function(v) { if (v) caCompleted[id] = true; else delete caCompleted[id]; saveCaStorage(); ctDraw(); };
  psTrack('tick_ca_task', { action: was ? 'untick' : 'tick' }); set(!was); planToast(t.name + (was ? ' unticked' : ' done'), function() { set(was); }); }

function ctTop() {
  var pts = getCaPoints(), n = CA_DATA.filter(ctDone).length, next = CA_REWARDS.filter(function(r) { return r.pts > pts; })[0], f = CT_G.filter(function(g) { return g.k !== CT_OTHER && g.tasks.every(ctDone); }).length, goal = rtCfg().goal || (next && next.pts);
  $ct('sub').innerHTML = psGetLastRsn() ? _psEsc(psGetLastRsn()) + '\'s combat achievements' : 'Tick them off, or <button type="button" class="hm-link" onclick="psOpenLookup()">look yourself up</button>.';
  var c = function(l, v, s) { return '<div><small>' + l + '</small><b>' + v + '</b><i>' + s + '</i></div>'; };
  $ct('nums').innerHTML = c('Points', rtN(pts), 'of ' + rtN(CA_TOTAL_PTS)) + c('Tasks', rtN(n), 'of ' + CA_DATA.length) + c('Next reward', next ? rtN(next.pts - pts) : 'Done', next ? 'points to go' : 'all of them') + c('Finished', f, f === 1 ? 'boss' : 'bosses');
  var on = rtCfg().on;
  $ct('steps').innerHTML = CA_REWARDS.map(function(r, i) { var from = i ? CA_REWARDS[i - 1].pts : 0, got = pts >= r.pts, w = Math.max(0, Math.min(1, (pts - from) / (r.pts - from))) * 100;
    return '<li><button type="button" class="' + (got ? 'got' : r === next ? 'next' : '') + '"' + (got ? ' disabled' : ' aria-pressed="' + (on && goal === r.pts) + '" title="Route to ' + r.tier + ' rewards" onclick="rtSave({on:true,goal:' + r.pts + '})"') + '><span class="hm-bar"><i style="width:' + w + '%"></i></span><b>' + r.tier + '</b><small>' + (got ? 'Hilt ' + (i + 1) + ' earned' : rtN(r.pts) + ' points') + '</small></button></li>'; }).join(''); }

// The first few tasks of the route to the next reward
function ctNext() {
  var pts = getCaPoints(), next = CA_REWARDS.filter(function(r) { return r.pts > pts; })[0], el = $ct('next'); el.hidden = !next || !!_ct.tier || !!_ct.type || !!_ct.show || !!$ct('q').value; if (el.hidden) return;
  var L = rtBuild(next.pts, rtCfg()).groups.reduce(function(a, g) { return a.concat(g.tasks); }, []).sort(function(a, b) { return b._x - a._x; }), seen = {}, pick = L.filter(function(t) { return seen[t.boss] ? false : seen[t.boss] = 1; }).slice(0, 3);
  el.hidden = !pick.length; $ct('nextl').innerHTML = pick.map(function(t) { return '<article class="ct-n">' + ctPic(t, 'ct-np') + '<div><b>' + _psEsc(ctName(t.boss)) + '</b><span class="ct-m">' + _psEsc(t.description) + '</span><small>' + t.tier + ', ' + rtS(t.points, 'point') + '</small><button type="button" class="hm-link" data-t="' + t.id + '" onclick="ctTick(this.dataset.t)">Mark done</button></div></article>'; }).join(''); }

function ctFit(t, q) { return (!_ct.tier || t.tier === _ct.tier) && (!_ct.type || t.type === _ct.type) && (!_ct.show || (_ct.show === "done") === ctDone(t)) && (!q || (t.name + ' ' + t.description + ' ' + ctName(t.boss) + ' ' + t.boss).toLowerCase().indexOf(q) >= 0); }
function ctSort(L) {
  var ease = function(g) { var o = g.x.tasks.filter(function(t) { return !ctDone(t); }), b = o.length ? rtBlocked(o[0].boss, o[0], who) : null; return !o.length ? -2 : (b && g.x.k !== CT_OTHER ? -1 : 0) + Math.max.apply(null, o.map(function(t) { return t._p; })); }, who = psMe();
  var left = function(g) { return ctPts(g.x.tasks.filter(function(t) { return !ctDone(t); })); }, pc = function(g) { var d = g.x.tasks.filter(ctDone).length / g.x.tasks.length; return d === 1 ? -1 : d; }, az = function(a, b) { return ctName(a.x.k).replace(/^The /, '').localeCompare(ctName(b.x.k).replace(/^The /, '')); };
  var f = { easy: ease, near: pc, left: left }[_ct.sort]; var last = function(a, b) { return (a.x.k === CT_OTHER) - (b.x.k === CT_OTHER); }; if (!f) return L.sort(function(a, b) { return last(a, b) || az(a, b); }); L.forEach(function(g) { g.v = f(g); }); return L.sort(function(a, b) { return last(a, b) || b.v - a.v || az(a, b); }); }
function ctCard(g, q) {
  var a = g.x.tasks, d = a.filter(ctDone).length, op = !!_ct.open[g.x.k] || (!!q && g.t.length <= 12 && _ct.open[g.x.k] !== false && ctFew), left = ctPts(a.filter(function(t) { return !ctDone(t); })), part = g.t.length !== a.length;
  return '<article class="ct-c' + (d === a.length ? ' done' : '') + (op ? ' open' : '') + '"><button type="button" class="ct-f" aria-expanded="' + op + '" data-k="' + _psEsc(g.x.k) + '" onclick="ctOpen(this)">' + ctPic(a[0], 'ct-p') + '<b>' + _psEsc(ctName(g.x.k)) + '</b><span class="hm-bar"><i style="width:' + d / a.length * 100 + '%"></i></span><span class="ct-l"><span><b>' + d + '</b> of ' + a.length + '</span><span>' + (part ? g.t.length + ' shown' : left ? rtS(left, 'point') + ' left' : 'All done') + '</span></span></button>' +
    (op ? '<ul class="ct-tl">' + g.t.map(function(t) { return ctTask(t, { boss: g.x.k === CT_OTHER }); }).join('') + '</ul>' : '') + '</article>'; }
var ctFew = false;
function ctOpen(b) { var k = b.dataset.k; _ct.open[k] = b.getAttribute('aria-expanded') !== 'true'; ctDraw(); }
function ctAll() {
  var q = $ct('q').value.toLowerCase().trim(), key = [_ct.tier, _ct.type, _ct.show, _ct.sort, q].join('|');
  $ct('tiers').innerHTML = [''].concat(CA_TIERS).map(function(t) { var a = CA_DATA.filter(function(x) { return !t || x.tier === t; }); return '<button type="button" aria-pressed="' + (_ct.tier === t) + '" onclick="_ct.tier=\'' + t + '\';ctDraw()">' + (t || 'All tiers') + '<small>' + a.filter(ctDone).length + '/' + a.length + '</small></button>'; }).join('');
  var L = CT_G.map(function(g) { return { x: g, t: g.tasks.filter(function(t) { return ctFit(t, q); }) }; }).filter(function(g) { return g.t.length; }); ctFew = L.length <= 3;
  if (!_ct.ord || _ct.seen !== key) { ctSort(L); _ct.ord = {}; L.forEach(function(g, i) { _ct.ord[g.x.k] = i; }); _ct.seen = key; } else L.sort(function(a, b) { var o = _ct.ord, z = function(g) { return o[g.x.k] == null ? 999 : o[g.x.k]; }; return z(a) - z(b); });
  $ct('main').innerHTML = L.length ? '<div class="ct-g">' + L.map(function(g) { return ctCard(g, q); }).join('') + '</div>' : '<p class="hm-muted">No tasks match.</p>'; }

// ── Route ──
function rtNeedText(b) {
  var a = b.quests.slice(0, 2).map(function(q) { return q.name; }).concat(b.skills.slice(0, 3).map(function(s) { return s.name + ' ' + s.need; })), more = b.quests.length + b.skills.length - a.length;
  if (more > 0) a.push(more + ' more'); if (b.other && !a.length) a.push('a higher combat level or quest points'); return a.join(', '); }
function rtTickHave() {
  var ids = rtBuild(1e9, rtCfg()).have.map(function(t) { return t.id; }); ids.forEach(function(i) { caCompleted[i] = true; }); saveCaStorage(); ctDraw();
  planToast(rtS(ids.length, 'task') + ' ticked', function() { ids.forEach(function(i) { delete caCompleted[i]; }); saveCaStorage(); ctDraw(); }); }
function rtHide(b) { var old = rtCfg().hide.slice(); rtSave({ hide: old.concat(b) }); planToast(ctName(b) + ' left out', function() { rtSave({ hide: old }); }); }
function rtBack(b) { rtSave({ hide: rtCfg().hide.filter(function(x) { return x !== b; }) }); }
function rtSkip(k) { var s = rtCfg().skip; if (s[k]) delete s[k]; else s[k] = 1; rtSave({ skip: s }); }
function rtOpen(d) { _ct.ropen[d.dataset.k] = d.open; }
function rtDraw() { ctDraw(); }
function ctRoute() {
  var el = $ct('route'), c = rtCfg(), pts = getCaPoints(), tiers = CA_REWARDS.filter(function(r) { return r.pts > pts; });
  if (!tiers.length) { el.innerHTML = '<p class="hm-muted">You have every combat task. Nothing left to route.</p>'; return; }
  var goal = tiers.filter(function(r) { return r.pts === c.goal; })[0] || tiers[0], r = rtBuild(goal.pts, c), who = psMe(), known = who.hasStats || who.done.size, note = function(h) { return '<p class="ct-note">' + h + '</p>'; };
  var box = function(k, head, body, open) { var o = _ct.ropen[k] != null ? _ct.ropen[k] : open; return '<details class="ct-r" data-k="' + _psEsc(k) + '" ontoggle="rtOpen(this)"' + (o ? ' open' : '') + '><summary>' + head + '</summary>' + body + '</details>'; };
  var lock = r.locked.length ? '<h2 class="hm-h">Worth unlocking</h2><p class="hm-muted">Good points for how close you are to opening them. + Path adds the boss and everything it needs to your Custom Path.</p><ul class="ct-lk">' + r.locked.slice(0, 6).map(function(l) { var e = l.block.entry; return '<li>' + ctPic(l.tasks[0], 'ct-rp') + '<div><b>' + _psEsc(ctName(l.boss)) + '</b><span>' + rtS(l.pts, 'point') + ' from ' + rtS(l.easy.length, 'task') + '</span><span>Needs ' + _psEsc(rtNeedText(l.block)) + '</span></div>' + (e ? planAddBtn('spine', e.order) : '') + '</li>'; }).join('') + '</ul>' : '';
  el.innerHTML = '<div class="ct-rt"><h2 class="hm-h">Route to ' + goal.tier + ' rewards</h2><p>' + (r.picked.length ? '<b>' + rtS(r.picked.length, 'task') + '</b> at <b>' + r.groups.length + (r.groups.length === 1 ? ' boss' : ' bosses') + '</b>, starting with the ones most players manage.' : 'Nothing left to do for it.') + ' Tap a reward above to change it.</p></div>' +
    '<div class="ct-sk" role="group" aria-label="Leave out"><span>Leave out</span>' + RT_SKIP.map(function(s) { return '<button type="button" aria-pressed="' + !!c.skip[s[0]] + '" onclick="rtSkip(\'' + s[0] + '\')">' + s[1] + '</button>'; }).join('') + '</div>' +
    (c.hide.length ? '<p class="hm-muted">Left out: ' + c.hide.map(function(b) { return '<button type="button" class="hm-link" data-b="' + _psEsc(b) + '" onclick="rtBack(this.dataset.b)">' + _psEsc(ctName(b)) + ', put back</button>'; }).join(' ') + '</p>' : '') +
    (known ? '' : note('We don\u2019t know your levels yet, so some of these may be locked for you. <button type="button" class="hm-link" onclick="psOpenLookup()">Look up your name</button>')) +
    (r.have.length ? '<div class="ct-have"><div><b>You may already have ' + rtS(r.have.length, 'task') + '</b><span>' + rtS(ctPts(r.have), 'point') + '. Your kills or a harder task you\u2019ve done cover ' + (r.have.length === 1 ? 'it' : 'them') + '.</span></div><button type="button" class="hm-btn hm-btn-2" onclick="rtTickHave()">Tick ' + (r.have.length === 1 ? 'it' : 'all') + '</button>' + box('_have', 'Show ' + (r.have.length === 1 ? 'it' : 'them'), '<ul class="ct-tl">' + r.have.map(function(t) { return ctTask(t, { boss: true }); }).join('') + '</ul>', false) + '</div>' : '') +
    (r.short ? note('That\u2019s everything ' + (r.hard ? 'sensible that\u2019s ' : '') + 'open to you, and it leaves you <b>' + rtS(r.short, 'point') + '</b> short. ' + (r.locked.length ? 'Unlock a boss below' : 'Put something back in') + (r.hard ? ', or <button type="button" class="hm-link" onclick="rtSave({hard:true})">include ' + r.hard + ' very hard tasks</button>' : '') + '.') + lock : '') +
    r.groups.map(function(g, i) { return box(g.boss, ctPic(g.tasks[0], 'ct-rp') + '<span class="ct-rh"><b>' + _psEsc(ctName(g.boss)) + '</b><span>' + rtS(g.tasks.length, 'task') + ', ' + rtS(g.pts, 'point') + '</span></span>', '<ul class="ct-tl">' + g.tasks.map(function(t) { return ctTask(t, { group: g.tasks }); }).join('') + '</ul><button type="button" class="hm-link" data-b="' + _psEsc(g.boss) + '" onclick="rtHide(this.dataset.b)">Leave this boss out</button>', i < 2); }).join('') +
    (r.short ? '' : lock) + '<p class="hm-muted ct-src">Player percentages are the <a href="https://oldschool.runescape.wiki/w/Combat_Achievements/All_Achievements" target="_blank" rel="noopener">OSRS Wiki\u2019s</a> estimate, among players with at least one task done.</p>'; }

function ctDraw() {
  rtPrep(); var y = scrollY, on = rtCfg().on, f = document.activeElement, ft = f && f.dataset ? (f.dataset.t ? '[data-t="' + f.dataset.t + '"]' : f.dataset.k && f.classList.contains('ct-f') ? '.ct-f[data-k="' + CSS.escape(f.dataset.k) + '"]' : '') : '';
  document.querySelectorAll('#ct-view button').forEach(function(b) { b.setAttribute('aria-pressed', String((b.dataset.v === 'route') === on)); });
  $ct('route').hidden = !on; $ct('all').hidden = on; ctTop(); if (on) ctRoute(); else { ctNext(); ctAll(); }
  if (ft) { var n = document.querySelector((on ? '#ct-route ' : '#ct-all ') + ft); if (n) n.focus({ preventScroll: true }); } if (Math.abs(scrollY - y) > 1) scrollTo(0, y); }
document.addEventListener('ps:data', function() { _ct.ord = null; loadCaStorage(); ctDraw(); });
// combat.html?boss=295 (from a boss's window) opens that boss's tasks
(function() {
  var o = +new URLSearchParams(location.search).get('boss'), g; if (!o) return ctDraw();
  rtPrep(); g = CT_G.filter(function(g) { return g.tasks.some(function(t) { return t._e && t._e.order === o; }); }); g.forEach(function(x) { _ct.open[x.k] = true; }); if (g.length && rtCfg().on) rtSave({ on: false }); else ctDraw();
  var c = g[0] && document.querySelector('.ct-c.open'); if (c) c.scrollIntoView({ block: 'center' });
})();
