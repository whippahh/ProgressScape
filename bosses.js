// BOSS TRACKER (bosses.html). Kills are saved by updateKC() and drops by toggleDropDone() in shared.js, which also keep
// the collection log and Progression in step.
var _bo = { show: 'all', tier: '', sort: 'mine', open: {}, more: false, at: 0 };
var $bo = function(id) { return document.getElementById('bo-' + id); };
var BO_TIERS = ['easy', 'medium', 'hard', 'elite', 'master', 'grandmaster'];
var BO = (function() { var s = {}; return SPINE_DATA.filter(function(e) { if (e.type !== 'Boss' || s[e.order]) return false; return s[e.order] = 1; }); })();
function boTier(e) { return (e.bossTier || '').toLowerCase().replace(' tier', '').trim(); }
function boKC(e) { return (bossKC[e.order] || 0) + getPairedKC(e.order); }
function boPic(e, c) { var r = bossFor(e), u = r && r.image ? psBossImg(r.image) : ''; return '<span class="' + c + '">' + (u ? '<img src="' + u + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '') + '</span>'; }
function boInfo(e) {
  var d = (getBossRichData(e).drops || []), got = d.filter(function(x) { return obtainedDrops[e.order + '-' + x.name]; }).length, kc = boKC(e), miss = kc ? null : psMissing(e, psMe());
  var need = miss ? miss.skills.map(function(s) { return s.name + ' ' + s.need; }).concat(miss.quests.map(function(q) { return q.name; }), miss.other ? ['a higher combat, total level or quest points'] : []) : [];
  return { e: e, d: d, got: got, kc: kc, need: need, st: kc || completedSet.has(e.order) ? 'killed' : need.length ? 'locked' : 'ready', done: d.length > 0 && got === d.length }; }
function boJs(s) { return _psEsc(JSON.stringify(s)); }

function boTop(I) {
  var k = I.filter(function(x) { return x.st === 'killed'; }), kc = I.reduce(function(a, x) { return a + x.kc; }, 0), g = I.reduce(function(a, x) { return a + x.got; }, 0), t = I.reduce(function(a, x) { return a + x.d.length; }, 0), f = I.filter(function(x) { return x.done; }).length;
  var n = function(l, v, s) { return '<div><small>' + l + '</small><b>' + v + '</b><i>' + s + '</i></div>'; };
  $bo('sub').innerHTML = psGetLastRsn() ? _psEsc(psGetLastRsn()) + '\'s kills and drops' : 'Type your kills in, or <button type="button" class="hm-link" onclick="psOpenLookup()">look yourself up</button>.';
  $bo('nums').innerHTML = n('Bosses killed', k.length, 'of ' + I.length) + n('Kills', kc.toLocaleString(), 'in total') + n('Drops', g.toLocaleString(), 'of ' + t.toLocaleString()) + n('Finished', f, f === 1 ? 'boss' : 'bosses'); }

// Kills left on average, or 0 if a missing drop has no plain rate to work from
function boLeft(x) {
  var p = [], ok = x.d.every(function(d) { if (obtainedDrops[x.e.order + '-' + d.name]) return true; var r = parseDropRate(d.rate); if (!r) return false; if (r < 1) p.push(r); return true; }); return ok ? psKillsToGet(p) : 0; }
// Started bosses with the least left to get
function boNext(I) {
  var c = I.filter(function(x) { return x.kc && !x.done && x.d.length; }).map(function(x) { return { x: x, miss: x.d.filter(function(d) { return !obtainedDrops[x.e.order + '-' + d.name]; }), left: boLeft(x) }; }).sort(function(a, b) { return (a.left || 1e9) - (b.left || 1e9) || b.x.got / b.x.d.length - a.x.got / a.x.d.length; });
  var el = $bo('next'); el.hidden = !c.length || _bo.show !== 'all' || !!$bo('q').value || !!_bo.tier; if (el.hidden) return;
  $bo('nextl').innerHTML = c.slice(0, _bo.more ? 9 : 3).map(function(r) { var x = r.x, m = r.miss, dry = getDriestDrop(x.d, obtainedDrops, x.e.order, x.kc), left = r.left;
    return '<button type="button" class="bo-n" onclick="openDetail(' + x.e.order + ')">' + boPic(x.e, 'bo-np') + '<span><b>' + _psEsc(x.e.name) + '</b><span>' + x.got + ' of ' + x.d.length + ' drops, ' + x.kc.toLocaleString() + ' kills</span><span class="hm-bar"><i style="width:' + x.got / x.d.length * 100 + '%"></i></span><span class="bo-m">' + (m.length === 1 ? 'Only ' + _psEsc(m[0].name) + ' to go' : 'Missing ' + m.slice(0, 2).map(function(d) { return _psEsc(d.name); }).join(', ') + (m.length > 2 ? ' and ' + (m.length - 2) + ' more' : '')) + '</span>' + (left ? '<span>About ' + (left > 1000 ? Math.round(left / 100) * 100 : Math.round(left / 10) * 10 || left).toLocaleString() + ' more kills on average</span>' : dry && dry.info.prob >= .5 ? '<span>' + dry.info.pct + '% would have ' + _psEsc(dry.drop.name) + ' by now</span>' : '') + '</span></button>'; }).join('');
  $bo('nextm').hidden = c.length <= 3; $bo('nextm').textContent = _bo.more ? 'Show less' : 'Show more'; }

function boCard(x) {
  var e = x.e, o = e.order, pair = PAIRED_BOSSES[e.name], op = !!_bo.open[o], t = boTier(e);
  var kc = function(v, fn, l) { return '<label><input type="number" inputmode="numeric" min="0" value="' + (v || '') + '" placeholder="0" onchange="boSet(' + fn + ',' + o + ',this.value)" aria-label="' + _psEsc(l) + ' kills"><span>' + (pair ? _psEsc(l) : v === 1 ? 'kill' : 'kills') + '</span></label>'; };
  return '<article class="bo-c ' + x.st + (x.done ? ' done' : '') + (op ? ' open' : '') + '" id="bo-c-' + o + '"><button type="button" class="bo-f" onclick="openDetail(' + o + ')">' + boPic(e, 'bo-p') + '<b>' + _psEsc(e.name) + '</b><small>' + (x.st === 'locked' ? 'Needs ' + _psEsc(x.need[0]) + (x.need.length > 1 ? ' and ' + (x.need.length - 1) + ' more' : '') : t.charAt(0).toUpperCase() + t.slice(1)) + '</small></button>' +
    '<div class="bo-kc">' + (pair ? kc(bossKC[o], 'updateKC', pair.a) + kc(getPairedKC(o), 'updatePairedKC', pair.b) : kc(bossKC[o], 'updateKC', e.name)) + '</div>' +
    (x.d.length ? '<button type="button" class="bo-d" aria-expanded="' + op + '" onclick="boOpen(' + o + ')"><span class="hm-bar"><i style="width:' + x.got / x.d.length * 100 + '%"></i></span><span>' + (x.done ? 'All ' + x.d.length + ' drops' : '<b>' + x.got + '</b> of ' + psPlural(x.d.length, 'drop')) + '<em>' + (op ? 'Hide' : 'Show') + '</em></span></button>' : '') + (op ? boDrops(x) : '') + '</article>'; }
function boDrops(x) {
  return '<ul class="bo-dl">' + x.d.map(function(d) { var k = x.e.order + '-' + d.name, on = !!obtainedDrops[k], i = !on && x.kc ? getDryInfo(d, x.kc) : null;
    return '<li><button type="button" aria-pressed="' + on + '" onclick="boTick(' + boJs(k) + ',' + x.e.order + ')"><img src="' + psItemIcon(d.name) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'"><span>' + _psEsc(d.name) + '<small>' + (on ? 'Got it' : _psEsc(d.rate || '') + (i && i.prob >= .25 ? ', ' + i.pct + '% would have it by now' : '')) + (gePrice(d.id, 'short') ? ' <em>' + gePrice(d.id, 'short') + '</em>' : '') + '</small></span><i class="bo-ck"></i></button></li>'; }).join('') + '</ul>'; }
function boOpen(o) { _bo.open[o] = !_bo.open[o]; boOne(o); }
// Redraws one card where it is. Left alone while you're typing in it, and keyboard focus stays on the same button
function boOne(o) {
  var c = $bo('c-' + o), f = c && c.contains(document.activeElement) ? document.activeElement : null; if (!c || (f && f.tagName === 'INPUT')) return;
  var k = f ? [].indexOf.call(c.querySelectorAll('button'), f) : -1, t = document.createElement('div'); t.innerHTML = boCard(boInfo(psEntry(o))); c.replaceWith(t.firstChild);
  if (k >= 0) { var b = $bo('c-' + o).querySelectorAll('button')[k]; if (b) b.focus({ preventScroll: true }); } }
function boTick(k, o) { _bo.at = Date.now(); toggleDropDone(k, o, null); }      // it calls boRefresh() when it's saved
function boSet(fn, o, v) { _bo.at = Date.now(); fn(o, v); setTimeout(function() { boRefresh(o); }, 0); }
function boRefresh(o) { boOne(o); var I = BO.map(boInfo); boTop(I); boNext(I); }

function boDraw(keep) {
  var y = scrollY;
  var I = BO.map(boInfo), q = $bo('q').value.toLowerCase().trim(), L = I.filter(function(x) { return (!q || x.e.name.toLowerCase().indexOf(q) >= 0) && (!_bo.tier || boTier(x.e) === _bo.tier) && (_bo.show === 'all' || (_bo.show === 'done' ? x.done : x.st === _bo.show)); }); boTop(I); boNext(I);
  var cnt = function(s) { return I.filter(function(x) { return s === 'done' ? x.done : x.st === s; }).length; };
  $bo('show').innerHTML = [['all', 'All', I.length], ['killed', 'Killed', cnt('killed')], ['ready', 'Ready for you', cnt('ready')], ['locked', 'Not yet', cnt('locked')], ['done', 'Finished', cnt('done')]].map(function(s) { return '<button type="button" aria-pressed="' + (_bo.show === s[0]) + '" onclick="_bo.show=\'' + s[0] + '\';boDraw()">' + s[1] + '<small>' + s[2] + '</small></button>'; }).join('');
  var T = function(x) { return BO_TIERS.indexOf(boTier(x.e)); }, az = function(a, b) { return a.e.name.replace(/^The /, '').localeCompare(b.e.name.replace(/^The /, '')); }, by = { mine: function(a, b) { return b.kc - a.kc || a.need.length - b.need.length || T(a) - T(b) || az(a, b); }, near: function(a, b) { var f = function(x) { return x.done || !x.d.length ? -1 : x.got / x.d.length; }; return f(b) - f(a) || az(a, b); }, easy: function(a, b) { return T(a) - T(b) || az(a, b); }, hard: function(a, b) { return T(b) - T(a) || az(a, b); }, az: az }[_bo.sort]; L.sort(by);
  var g = _bo.sort === 'mine' && _bo.show === 'all' ? [['Killed', 'killed'], ['Ready for you', 'ready'], ['Not yet', 'locked']].map(function(s) { return [s[0], L.filter(function(x) { return x.st === s[1]; })]; }) : [['', L]];
  $bo('main').innerHTML = L.length ? g.map(function(s) { return s[1].length ? (s[0] ? '<h2 class="hm-h bo-gh">' + s[0] + ' <small>' + s[1].length + '</small></h2>' : '') + '<div class="bo-g">' + s[1].map(boCard).join('') + '</div>' : ''; }).join('') : '<p class="hm-muted">No bosses match.</p>'; if (keep) scrollTo(0, y); }
// After your own tick or kill count every card is refreshed where it is, so nothing jumps to a new spot under your finger.
// Anything else (a lookup, a restored backup) sorts them again
document.addEventListener('ps:data', function() {
  var f = document.activeElement; if (Date.now() - _bo.at > 3000 && !(f && f.tagName === 'INPUT' && f.closest('.bo-c'))) return boDraw(true);
  document.querySelectorAll('.bo-c').forEach(function(c) { boOne(+c.id.slice(5)); }); var I = BO.map(boInfo); boTop(I); boNext(I); });
// Kills, drops and tasks can also be changed in the boss's own window, so redraw when it closes
new MutationObserver(function() { var o = document.getElementById('detail-overlay').classList.contains('open'); if (_bo.win && !o) boDraw(true); _bo.win = o; }).observe(document.getElementById('detail-overlay'), { attributes: true, attributeFilter: ['class'] });
boDraw();
