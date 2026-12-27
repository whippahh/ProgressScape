// COLLECTION LOG (clog.html). Ticks are saved by toggleClogItem() in shared.js, which also keeps boss drops
// and Progression unlocks in step.
var _lg = { cat: 'All', src: '', show: 'all', sort: 'game', events: [], key: '' };
var $lg = function(id) { return document.getElementById('lg-' + id); };
var LG_CATS = ['All', 'Bosses', 'Raids', 'Clues', 'Minigames', 'Other'];
var LG_PIC = { 'The Fight Caves': 'tztok_jad', 'The Inferno': 'tzkal_zuk', 'Fortis Colosseum': 'sol_heredit', 'The Gauntlet': 'crystalline_hunllef', 'Moons of Peril': 'blood_moon', 'Dagannoth Kings': 'dagannoth_rex', 'Callisto and Artio': 'callisto', 'Venenatis and Spindel': 'venenatis', "Vet'ion and Calvar'ion": 'vet_ion', 'Tormented Demon': 'tormented_demon', 'TzHaar': 'tztok_jad', "Glough's Experiments": 'demonic_gorilla', 'Barbarian Assault': 'barbarian_assault' };
var LG_ICON = { 'Beginner Treasure Trails': 'Clue scroll (beginner)', 'Easy Treasure Trails': 'Clue scroll (easy)', 'Medium Treasure Trails': 'Clue scroll (medium)', 'Hard Treasure Trails': 'Clue scroll (hard)', 'Elite Treasure Trails': 'Clue scroll (elite)', 'Master Treasure Trails': 'Clue scroll (master)' };
var LG = (function() { var m = {}, o = []; CLOG_DATA.forEach(function(i) { if (!m[i.source]) { m[i.source] = { name: i.source, cat: i.category, items: [] }; o.push(m[i.source]); } m[i.source].items.push(i); }); return o; })();
function lgGot(s) { return s.items.filter(function(i) { return isObtained(i.name); }).length; }
function lgIn() { return LG.filter(function(s) { return _lg.cat === 'All' || s.cat === _lg.cat; }); }
function lgJs(s) { return _psEsc(JSON.stringify(s)); }
// a picture that fails to load turns into the item's initial, so there is never a broken image
function lgImg(u, name, cls) { return '<img class="' + (cls || '') + '" src="' + u + '" alt="" loading="lazy" onerror="lgBad(this)" data-n="' + _psEsc(name.replace(/^The /, '').charAt(0)) + '">'; }
function lgBad(i) { var s = document.createElement('span'); s.className = 'lg-ini'; s.textContent = i.dataset.n; i.replaceWith(s); }
function lgPic(s) {
  var k = LG_PIC[s.name], e, u;
  if (!k) { var n = psNorm(s.name); e = SPINE_DATA.find(function(x) { return x.type === 'Boss' && psNorm(x.name) === n; }) || (s.cat === 'Bosses' && s.items[0].sourceId ? SPINE_DATA.find(function(x) { return x.order === s.items[0].sourceId; }) : null); u = e && bossFor(e) && bossFor(e).image; u = u && psBossImg(u); }
  return k ? lgImg('img/bosses/' + k + '.webp', s.name) : u ? lgImg(u, s.name) : lgImg(psItemIcon(LG_ICON[s.name] || s.items[0].name), s.name, 'px'); }
function lgBar(g, t) { return '<div class="hm-bar"><i style="width:' + (t ? g / t * 100 : 0).toFixed(1) + '%"></i></div>'; }

function lgTop() {
  var t = psClogTotals(), rsn = psGetLastRsn();
  $lg('sub').innerHTML = rsn ? _psEsc(rsn) + '\'s log. ' + (t.total - t.got).toLocaleString() + ' items to go.' : 'Tap an item to tick it off, or <button type="button" class="hm-link" onclick="psOpenLookup()">look yourself up</button>.';
  $lg('n').innerHTML = '<b>' + t.got.toLocaleString() + '</b> of ' + t.total.toLocaleString(); $lg('bar').innerHTML = lgBar(t.got, t.total);
  $lg('cats').innerHTML = LG_CATS.map(function(c) { var u = {}; CLOG_DATA.forEach(function(i) { if (c === 'All' || i.category === c) u[i.name.toLowerCase() + '|' + (i.slotNo || 1)] = i.name; }); var k = Object.keys(u);
    return '<button type="button" aria-pressed="' + (_lg.cat === c) + '" onclick="lgCat(\'' + c + '\')">' + c + (c === 'All' ? '' : '<small>' + k.filter(function(x) { return isObtained(u[x]); }).length + '/' + k.length + '</small>') + '</button>'; }).join('');
  document.querySelectorAll('#lg-show button').forEach(function(b) { b.setAttribute('aria-pressed', b.dataset.v === _lg.show); }); }

function lgTile(i, src) {
  var on = isObtained(i.name);
  return '<div class="lg-it' + (on ? ' on' : '') + '" data-n="' + _psEsc(i.name) + '"><button type="button" class="lg-t" aria-pressed="' + on + '" onclick="lgTick(' + lgJs(i.name) + ')"><span class="lg-ic">' + lgImg(psItemIcon(i.name), i.name, 'px') + '</span><span class="lg-nm">' + _psEsc(i.name) + '</span><small>' + (src ? _psEsc(i.source) : on ? '' : _psEsc(i.rate || '')) + '</small></button>' +
    (on ? '' : '<button type="button" class="lg-add" data-kind="clog" data-ref="' + _psEsc(i.name) + '" title="Add to your Custom Path" aria-label="Add ' + _psEsc(i.name) + ' to your Custom Path" onclick="lgPath(this)">' + (planHasItem('clog', i.name) ? '✓' : '+') + '</button>') + '</div>'; }
function lgFilter(a) { return a.filter(function(i) { return _lg.show === 'all' || isObtained(i.name) === (_lg.show === 'got'); }); }

function lgLatest() {
  var ev = _lg.events.filter(function(e) { return e.kind === 'clog' && !e.baseline; }).slice(0, 8); if (!ev.length || _lg.cat !== 'All') return '';
  return '<section class="hm-card lg-lat"><h2 class="hm-h">Latest items</h2><div>' + ev.map(function(e) { return '<span><span class="lg-ic">' + lgImg(psItemIcon(e.name), e.name, 'px') + '</span><b>' + _psEsc(e.name) + '</b><small>' + new Date(e.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + '</small></span>'; }).join('') + '</div></section>'; }

function lgCard(s) { var g = lgGot(s), t = s.items.length;
  return '<button type="button" class="lg-c' + (g === t ? ' done' : '') + '" onclick="lgOpen(' + lgJs(s.name) + ')"><span class="lg-p">' + lgPic(s) + '</span><span class="lg-ct"><b>' + _psEsc(s.name) + '</b><span>' + (g === t ? 'Complete' : '<i>' + g + '</i> of ' + t) + '</span>' + lgBar(g, t) + '</span></button>'; }

function lgFind(n) { return LG.find(function(x) { return x.name === n; }); }
function lgHead(s) {
  var g = lgGot(s), t = s.items.length, e = SPINE_DATA.find(function(x) { return x.type === 'Boss' && (x.order === s.items[0].sourceId || psNorm(x.name) === psNorm(s.name)); }), kc = e ? (bossKC[e.order] || 0) + getPairedKC(e.order) : 0;
  return '<div class="lg-h' + (g === t ? ' done' : '') + '"><span class="lg-p">' + lgPic(s) + '</span><div><h2 class="hm-title">' + _psEsc(s.name) + '</h2><p><b>' + g + '</b> of ' + t + ' obtained' + (kc ? ', <b>' + kc.toLocaleString() + '</b> kills' : '') + '</p>' + lgBar(g, t) + '</div></div>'; }

function lgDraw() {
  lgTop(); var el = $lg('main'), q = $lg('q').value.toLowerCase().trim(), list = lgIn(), h = '';
  $lg('sortwrap').hidden = !!_lg.src || !!q;
  if (q) {      // search shows the items themselves, whatever section they are in
    var seen = {}, hit = []; list.forEach(function(s) { s.items.forEach(function(i) { var k = i.name.toLowerCase(); if (!seen[k] && k.indexOf(q) >= 0) { seen[k] = 1; hit.push(i); } }); }); hit = lgFilter(hit);
    var secs = list.filter(function(s) { return s.name.toLowerCase().indexOf(q) >= 0; });
    el.innerHTML = (secs.length ? '<div class="lg-cards">' + secs.map(lgCard).join('') + '</div>' : '') + (hit.length ? '<section class="hm-card"><h2 class="hm-h">' + psPlural(hit.length, 'item') + '</h2><div class="lg-grid">' + hit.slice(0, 120).map(function(i) { return lgTile(i, true); }).join('') + '</div></section>' : secs.length ? '' : '<p class="hm-muted">Nothing matches.</p>'); return; }
  if (!_lg.src) {
    var ord = list.slice(); if (_lg.sort === 'near') ord.sort(function(a, b) { return (a.items.length - lgGot(a) || 1e4) - (b.items.length - lgGot(b) || 1e4) || b.items.length - a.items.length; });
    if (_lg.sort === 'az') ord.sort(function(a, b) { return a.name.replace(/^The /, '').localeCompare(b.name.replace(/^The /, '')); });
    if (_lg.show === 'got') ord = ord.filter(function(s) { return lgGot(s) === s.items.length; }); if (_lg.show === 'miss') ord = ord.filter(function(s) { return lgGot(s) < s.items.length; });
    var groups = _lg.sort === 'game' && _lg.cat === 'All' ? LG_CATS.slice(1).map(function(c) { return [c, ord.filter(function(s) { return s.cat === c; })]; }) : [['', ord]];
    el.innerHTML = lgLatest() + groups.map(function(g) { return g[1].length ? (g[0] ? '<h2 class="hm-h lg-gh">' + g[0] + '</h2>' : '') + '<div class="lg-cards">' + g[1].map(lgCard).join('') + '</div>' : ''; }).join('') || '<p class="hm-muted">Nothing here yet.</p>'; return; }
  var s = lgFind(_lg.src), at = list.indexOf(s), it = lgFilter(s.items);
  var nav = function(d, l) { var n = list[at + d]; return n ? '<button type="button" class="hm-link" onclick="lgOpen(' + lgJs(n.name) + ')">' + l + '</button>' : ''; };
  el.innerHTML = '<div class="lg-split"><div role="navigation" class="hm-card lg-side" aria-label="Sections">' + list.map(function(x) { var a = lgGot(x), b = x.items.length; return '<button type="button"' + (x === s ? ' aria-current="true"' : '') + ' class="' + (a === b ? 'done' : '') + '" data-s="' + _psEsc(x.name) + '" onclick="lgOpen(' + lgJs(x.name) + ')"><span>' + _psEsc(x.name) + '</span><small>' + a + '/' + b + '</small></button>'; }).join('') + '</div>' +
    '<section class="hm-card lg-sec"><div class="lg-bar"><button type="button" class="hm-link" onclick="lgOpen(\'\')">All sections</button><span>' + nav(-1, 'Previous') + nav(1, 'Next') + '</span></div>' +
    lgHead(s) +
    (it.length ? '<div class="lg-grid">' + it.map(function(i) { return lgTile(i); }).join('') + '</div>' : '<p class="hm-muted">' + (_lg.show === 'miss' ? 'Nothing missing. This one is complete.' : 'Nothing obtained here yet.') + '</p>') + '</section></div>';
  var c = el.querySelector('[aria-current]'); if (c) c.parentNode.scrollTop = c.offsetTop - 120; }

// Each section has its own address (clog.html#Zulrah), so the back button goes back to the list
function lgGo(cat, src) { _lg.cat = cat; _lg.src = src; $lg('q').value = ''; var h = src || (cat === 'All' ? '' : cat); history.pushState(null, '', location.pathname + (h ? '#' + encodeURIComponent(h) : '')); lgDraw(); }
function lgHash() { var h = ''; try { h = decodeURIComponent(location.hash.slice(1)).replace(/^clog\/?/, ''); } catch (e) {}
  var c = LG_CATS.filter(function(x) { return x.toLowerCase() === h.toLowerCase(); })[0]; _lg.src = !c && lgFind(h) ? h : ''; if (c) _lg.cat = c; else if (!_lg.src) _lg.cat = 'All'; }
function lgCat(c) { lgGo(c, ''); }
function lgOpen(n) { if (!_lg.src) _lg.y = scrollY; lgGo(_lg.cat, n); scrollTo(0, n ? Math.max(0, $lg('main').getBoundingClientRect().top + scrollY - 16) : _lg.y || 0); }
addEventListener('popstate', function() { var was = _lg.src; $lg('q').value = ''; lgHash(); lgDraw(); if (was && !_lg.src) scrollTo(0, _lg.y || 0); });
function lgShow(v) { _lg.show = v; lgDraw(); }
var _lgT;
// Only the tapped item and the counts are redrawn, so pictures don't flicker and the page doesn't jump
function lgTick(n, undo) {
  toggleClogItem(n); var o = $lg('toast'), on = isObtained(n), s = _lg.src && lgFind(_lg.src);
  document.querySelectorAll('#lg-main .lg-it').forEach(function(t) { if (t.dataset.n !== n) return;
    var i = s && s.items.find(function(x) { return x.name === n; }) || CLOG_DATA.find(function(x) { return x.name === n; }), b = document.createElement('div'); b.innerHTML = lgTile(i, !s); b = b.firstChild;
    b.querySelector('.lg-ic').replaceWith(t.querySelector('.lg-ic')); var f = t.contains(document.activeElement); t.replaceWith(b); if (f) b.querySelector('.lg-t').focus({ preventScroll: true }); });
  lgTop(); if (s) { var h = document.querySelector('.lg-h'), d = document.createElement('div'); d.innerHTML = lgHead(s); d.querySelector('.lg-p').replaceWith(h.querySelector('.lg-p')); h.replaceWith(d.firstChild);
    LG.forEach(function(x) { document.querySelectorAll('.lg-side [data-s]').forEach(function(z) { if (z.dataset.s === x.name) { var g = lgGot(x); z.lastChild.textContent = g + '/' + x.items.length; z.className = g === x.items.length ? 'done' : ''; } }); }); }
  clearTimeout(_lgT); if (undo) { o.hidden = true; return; }
  o.innerHTML = (on ? 'Ticked ' : 'Unticked ') + '<b>' + _psEsc(n) + '</b> <button type="button" class="hm-link" onclick="lgTick(' + lgJs(n) + ',true)">Undo</button>'; o.hidden = false; _lgT = setTimeout(function() { o.hidden = true; }, 5000); }
function lgPath(b) { addToPath(b); b.textContent = '✓'; }
function lgLoad() { var r = psGetLastRsn(); if (!r || _lg.key === r) return; _lg.key = r; psFetchHistory(r).then(function(h) { _lg.events = h.events || []; lgDraw(); }); }
document.addEventListener('ps:data', function() { var y = scrollY; lgDraw(); scrollTo(0, y); lgLoad(); });
loadPlan(); lgHash(); lgDraw(); lgLoad();
