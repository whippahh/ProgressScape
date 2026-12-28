// ============================================================
// DROP CALCULATOR (drops.html)
// Rates come from boss_data.js, then clog_data.js. Kills and ticked drops come from shared.js.
// ============================================================
(function() {
  'use strict';

  var ZONE = {
    dry:  { c: 'var(--dc-dry)',  bg: 'var(--dc-dry-bg)',  hex: '#e0624f', label: 'Dry' },
    typ:  { c: 'var(--dc-typ)',  bg: 'var(--dc-typ-bg)',  hex: '#4f93e0', label: 'Typical' },
    luck: { c: 'var(--dc-luck)', bg: 'var(--dc-luck-bg)', hex: '#3fa564', label: 'Lucky' }
  };
  var YOU = 'var(--dc-you)';

  // ---------- Maths ----------
  var LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    x -= 1;
    var a = LANCZOS[0], t = x + 7.5;
    for (var i = 1; i < 9; i++) a += LANCZOS[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }

  // Binomial(n, p) over a window that holds all non-negligible mass.
  function Binom(n, p) {
    this.n = n; this.p = p;
    var mean = n * p, sd = Math.sqrt(n * p * (1 - p));
    this.lo = Math.max(0, Math.floor(mean - 12 * sd - 12));
    this.hi = Math.min(n, Math.ceil(mean + 12 * sd + 12));
    var lnN = lgamma(n + 1), lp = Math.log(p), lq = Math.log1p(-p);
    this.pmf = []; this.cdf = [];
    var acc = 0;
    for (var k = this.lo; k <= this.hi; k++) {
      var v = Math.exp(lnN - lgamma(k + 1) - lgamma(n - k + 1) + k * lp + (n - k) * lq);
      this.pmf.push(v); acc += v; this.cdf.push(acc);
    }
    // normalise away tiny numerical drift
    for (var j = 0; j < this.cdf.length; j++) { this.cdf[j] /= acc; this.pmf[j] /= acc; }
  }
  Binom.prototype.eq = function(k) { return (k < this.lo || k > this.hi) ? 0 : this.pmf[k - this.lo]; };
  Binom.prototype.le = function(k) { if (k < this.lo) return 0; if (k >= this.hi) return 1; return this.cdf[k - this.lo]; };
  Binom.prototype.lt = function(k) { return this.le(k - 1); };
  Binom.prototype.ge = function(k) { return 1 - this.lt(k); };
  Binom.prototype.quantile = function(q) {
    for (var i = 0; i < this.cdf.length; i++) if (this.cdf[i] >= q) return this.lo + i;
    return this.hi;
  };

  function chanceAtLeastOne(p, kc) { return kc <= 0 ? 0 : -Math.expm1(kc * Math.log1p(-p)); }
  function kcForChance(p, q) { return Math.ceil(Math.log1p(-q) / Math.log1p(-p)); }

  // ---------- Rate parsing ----------
  // User input: "1/350", "350", "1 in 350", "3/128", "0.0029", "1/1,404"
  function parseRateInput(s) {
    if (s == null) return null;
    s = String(s).toLowerCase().replace(/,/g, '').replace(/^~/, '').replace(/\bin\b/, '/').trim();
    if (!s) return null;
    var m = s.match(/^([\d.]+)\s*\/\s*([\d.]+)/);
    if (m) { var a = parseFloat(m[1]), b = parseFloat(m[2]); return (a > 0 && b > 0 && a <= b) ? a / b : null; }
    var x = parseFloat(s);
    if (!isFinite(x) || x <= 0) return null;
    if (x > 1) return 1 / x;
    return x;
  }
  // Dataset rate strings: be conservative — anything with points, invocations etc. is "variable".
  var VARIABLE = ['invocation', 'of unique', ' to 1/', ' to a ', 'solo, to', 'varies', 'lvl 99'];
  // Bought, earned or guaranteed things have no odds ("800 tickets", "From the Mime"), so they aren't listed at all
  function hasOdds(r) { r = String(r || ''); return /\d\s*\/\s*\d/.test(r) && !/^1\/1$/.test(r) || /invocation|varies/.test(r); }
  function parseDataRate(r) {
    if (!r) return null;
    var s = String(r).toLowerCase();
    for (var i = 0; i < VARIABLE.length; i++) if (s.indexOf(VARIABLE[i]) !== -1) return null;
    var m = s.match(/[\d.,]*\d\s*\/\s*\d[\d.,]*/), p = m && parseRateInput(m[0].replace(/[.,]$/, ''));   // "84,480 Tokkul, or 1/2,000"
    return (p && p < 1) ? p : null;
  }
  function fmtRate(p) {
    if (!p) return '—';
    var d = 1 / p;
    return '1/' + (d >= 100 ? Math.round(d).toLocaleString() : (Math.round(d * 100) / 100).toString());
  }
  function pct(x) {
    var v = x * 100;
    if (v === 0) return '0%';
    if (v > 0 && v < 0.1) return '<0.1%';
    if (v < 100 && v > 99.9) return '>99.9%';
    return (v >= 10 ? v.toFixed(1) : v.toFixed(v < 1 ? 2 : 1)).replace(/\.0$/, '') + '%';
  }
  function fmtNum(x) { return Math.round(x).toLocaleString(); }
  function fmtDrops(x) { return x >= 10 ? x.toFixed(1).replace(/\.0$/, '') : x.toFixed(2).replace(/0$/, '').replace(/\.0$/, ''); }
  function fmtHours(h) {
    if (h < 1) return Math.max(1, Math.round(h * 60)) + ' min';
    if (h < 100) return (Math.round(h * 10) / 10) + ' hr';
    return fmtNum(h) + ' hr';
  }

  // ---------- Item index (BOSS_DATA first, then CLOG_DATA) ----------
  var ITEMS = [];
  function norm(s) { return String(s || '').toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]/g, ''); }
  (function buildIndex() {
    var seen = {}, kphById = {};
    function add(name, source, rate, kph, id) {
      if (!hasOdds(rate)) return;
      var k1 = norm(name) + '|' + norm(source), k2 = id != null ? norm(name) + '#' + id : k1;
      if (seen[k1] || seen[k2]) return;
      seen[k1] = seen[k2] = true;
      ITEMS.push({ name: name, source: source, rateStr: rate, p: parseDataRate(rate), kph: kph || null, id: id == null ? null : id,
        search: (name + ' ' + source).toLowerCase().replace(/'/g, '') });
    }
    Object.keys(BOSS_DATA).forEach(function(boss) {
      if (/\(Teams\)/.test(boss)) return;   // the four God Wars bosses are listed on their own
      var b = BOSS_DATA[boss]; kphById[b.spineId] = b.killsPerHour;
      (b.drops || []).forEach(function(d) { add(d.name, boss, d.rate, b.killsPerHour, b.spineId); });
    });
    CLOG_DATA.forEach(function(it) {
      if (it.source === 'All Pets' || it.source === 'Skilling Pets') return; // each pet is already listed under its own boss
      add(it.name, it.source, it.rate, kphById[it.sourceId], it.sourceId);
    });
  })();
  // Saved kills: the same number the Bosses page shows
  function savedKCFor(it) { return it.id == null ? 0 : (bossKC[it.id] || 0) + (getPairedKC(it.id) || 0); }

  function searchItems(q) {
    q = q.toLowerCase().replace(/['\u2019]/g, '').trim();
    if (!q) return [];
    var words = q.split(/\s+/);
    var res = ITEMS.filter(function(it) { return words.every(function(w) { return it.search.indexOf(w) !== -1; }); });
    res.sort(function(a, b) {
      var an = a.name.toLowerCase().replace(/'/g, ''), bn = b.name.toLowerCase().replace(/'/g, '');
      var as = an.indexOf(q) === 0 ? 0 : an.indexOf(q) !== -1 ? 1 : 2;
      var bs = bn.indexOf(q) === 0 ? 0 : bn.indexOf(q) !== -1 ? 1 : 2;
      if (as !== bs) return as - bs;
      if (!!a.p !== !!b.p) return a.p ? -1 : 1;
      return an.localeCompare(bn);
    });
    return res.slice(0, 40);
  }

  function iconUrl(name) { return psItemIcon(name); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  // ---------- DOM ----------
  var $ = function(id) { return document.getElementById(id); };
  var el = {
    item: $('dc-item'), results: $('dc-results'), rate: $('dc-rate'), kc: $('dc-kc'), drops: $('dc-drops'),
    kph: $('dc-kph'), hist: $('dc-hist'), note: $('dc-note'), live: $('dc-live'), ph: $('dc-placeholder')
  };
  var state = { item: null, last: null, kcAuto: false, dropsAuto: false, activeIdx: -1, list: [], tab: 'count' };

  function renderResults() {
    var list = state.list;
    el.results.innerHTML = '';
    if (!el.item.value.trim()) { el.results.classList.remove('open'); return; }
    if (!list.length) {
      var e = document.createElement('div'); e.className = 'dc-empty-res';
      e.textContent = 'No match. You can type the drop rate in yourself.';
      el.results.appendChild(e);
    }
    list.forEach(function(it, i) {
      var row = document.createElement('div');
      row.className = 'dc-result' + (i === state.activeIdx ? ' active' : '');
      var img = document.createElement('img'); img.src = iconUrl(it.name); img.alt = ''; img.loading = 'lazy';
      img.onerror = function() { this.style.visibility = 'hidden'; };
      var txt = document.createElement('div'); txt.className = 'dc-result-txt';
      var n = document.createElement('div'); n.className = 'dc-result-name'; n.textContent = it.name;
      var s = document.createElement('div'); s.className = 'dc-result-src'; s.textContent = it.source;
      txt.appendChild(n); txt.appendChild(s);
      var r = document.createElement('span'); r.className = 'dc-result-rate' + (it.p ? '' : ' dc-na');
      r.textContent = it.p ? fmtRate(it.p) : 'varies';
      row.appendChild(img); row.appendChild(txt); row.appendChild(r);
      row.addEventListener('mousedown', function(ev) { ev.preventDefault(); pickItem(it); });
      el.results.appendChild(row);
    });
    el.results.classList.add('open');
  }

  function pickItem(it) {
    // Numbers typed for one item don't belong to the next one
    if (state.last && state.last !== it) { el.drops.value = el.hist.value = ''; if (state.last.source !== it.source) { el.kc.value = ''; state.kcAuto = false; } }
    state.item = state.last = it; state.dropsAuto = false;
    el.item.value = it.name + ', ' + it.source;
    el.results.classList.remove('open');
    el.rate.value = it.p ? fmtRate(it.p) : '';
    el.kph.value = it.kph || '';
    var saved = savedKCFor(it);
    if (saved > 0 && (!el.kc.value || state.kcAuto)) { el.kc.value = saved; state.kcAuto = true; }
    if (!el.drops.value && isObtained(it.name)) { el.drops.value = 1; state.dropsAuto = true; }
    if (!it.p) el.rate.focus(); else if (!el.kc.value) el.kc.focus();
    update();
  }

  el.item.addEventListener('input', function() {
    state.item = null; state.activeIdx = -1;
    state.list = searchItems(el.item.value);
    renderResults();
  });
  el.item.addEventListener('focus', function() { if (el.item.value && !state.item) { state.list = searchItems(el.item.value); renderResults(); } else if (state.item) el.item.select(); });
  el.item.addEventListener('blur', function() { setTimeout(function() { el.results.classList.remove('open'); }, 100); });
  el.item.addEventListener('keydown', function(e) {
    if (!el.results.classList.contains('open')) return;
    if (e.key === 'ArrowDown') { state.activeIdx = Math.min(state.list.length - 1, state.activeIdx + 1); renderResults(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { state.activeIdx = Math.max(0, state.activeIdx - 1); renderResults(); e.preventDefault(); }
    else if (e.key === 'Enter') { var it = state.list[state.activeIdx >= 0 ? state.activeIdx : 0]; if (it) pickItem(it); e.preventDefault(); }
    else if (e.key === 'Escape') { el.results.classList.remove('open'); }
  });
  el.rate.addEventListener('input', function() { update(); });
  el.kc.addEventListener('input', function() { state.kcAuto = false; update(); });
  el.drops.addEventListener('input', function() { state.dropsAuto = false; update(); });
  el.kph.addEventListener('input', update);
  el.hist.addEventListener('input', function() {
    var h = parseHistory(el.hist.value);
    if (h.length) { el.drops.value = h.length; state.dropsAuto = false; }
    update();
  });
  $('dc-reset').addEventListener('click', function() {
    ['item', 'rate', 'kc', 'drops', 'kph', 'hist'].forEach(function(k) { el[k].value = ''; });
    state.item = state.last = null; state.kcAuto = state.dropsAuto = false; update(); el.item.focus();
  });
  $('dc-copy').addEventListener('click', function() {
    var btn = this;
    function done() { btn.textContent = 'Link copied'; setTimeout(function() { btn.textContent = 'Copy link'; }, 1800); }
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, function() { prompt('Copy this link:', location.href); });
    else prompt('Copy this link:', location.href);
  });
  document.querySelectorAll('#dc-examples button').forEach(function(b) {
    b.addEventListener('click', function() { history.replaceState(null, '', location.pathname + b.dataset.q); readURL(); update(); });
  });
  document.querySelectorAll('.dc-tab').forEach(function(t) {
    t.addEventListener('click', function() {
      state.tab = t.dataset.tab;
      document.querySelectorAll('.dc-tab').forEach(function(x) { x.classList.toggle('active', x === t); x.setAttribute('aria-selected', x === t); });
      document.querySelectorAll('.dc-panel').forEach(function(p) { p.classList.toggle('active', p.dataset.panel === state.tab); });
      if (lastInputs) renderCharts(lastInputs);
    });
  });

  function parseHistory(s) {
    return String(s || '').split(/[\s,;]+/).map(function(x) { return parseInt(x, 10); })
      .filter(function(x) { return isFinite(x) && x > 0; }).sort(function(a, b) { return a - b; });
  }

  // ---------- URL state ----------
  function writeURL(inp) {
    try {
      var q = new URLSearchParams();
      if (state.item) { q.set('item', state.item.name); q.set('src', state.item.source); }
      if (el.rate.value.trim() && !(state.item && state.item.p && fmtRate(state.item.p) === el.rate.value.trim())) q.set('rate', el.rate.value.trim());
      if (inp.kc) q.set('kc', inp.kc);
      if (el.drops.value) q.set('drops', el.drops.value);
      if (el.kph.value) q.set('kph', el.kph.value);
      if (inp.hist.length) q.set('hist', inp.hist.join(','));
      var s = q.toString();
      history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
    } catch (e) {}
  }
  function readURL() {
    var q = new URLSearchParams(location.search);
    state.item = null; el.item.value = ''; state.kcAuto = state.dropsAuto = false;
    ['rate', 'kc', 'drops', 'kph', 'hist'].forEach(function(k) { el[k].value = ''; });
    if (q.get('item')) {
      var it = ITEMS.find(function(x) { return x.name === q.get('item') && (!q.get('src') || x.source === q.get('src')); });
      if (it) { state.item = state.last = it; el.item.value = it.name + ', ' + it.source; if (it.kph) el.kph.value = it.kph; }
    }
    if (q.get('rate')) el.rate.value = q.get('rate');
    else if (state.item && state.item.p) el.rate.value = fmtRate(state.item.p);
    if (q.get('kc')) el.kc.value = q.get('kc');
    if (q.get('drops')) el.drops.value = q.get('drops');
    if (q.get('kph')) el.kph.value = q.get('kph');
    if (q.get('hist')) { el.hist.value = q.get('hist').split(',').join(', '); $('dc-more').open = true; }
  }

  // ---------- Main update ----------
  var lastInputs = null;
  function update() {
    var p = parseRateInput(el.rate.value);
    var kc = Math.max(0, parseInt(el.kc.value, 10) || 0);
    var hist = parseHistory(el.hist.value);
    var drops = Math.max(0, parseInt(el.drops.value, 10) || 0);
    var kph = parseFloat(el.kph.value) || 0;
    var notes = [];

    if (hist.length) {
      drops = hist.length;
      if (hist[hist.length - 1] > kc) {
        notes.push('<span class="dc-warn">One of your drop KCs is higher than your kill count. Using ' + fmtNum(hist[hist.length - 1]) + '.</span>');
        kc = hist[hist.length - 1];
      }
    }
    if (drops > kc && kc > 0) notes.push('<span class="dc-warn">That\'s more drops than kills. Check your numbers.</span>');
    if (state.item) {
      notes.unshift(state.item.p
        ? 'Rate from ' + esc(state.item.source) + ': <strong>' + esc(state.item.rateStr) + '</strong>.'
        : '<span class="dc-warn"><strong>' + esc(state.item.name) + '</strong> doesn\'t have a fixed rate (' + esc(state.item.rateStr || 'unknown') +
          '). Type in the rate you want to use.</span>');
      if (state.kcAuto) notes.push('Kills are from your Bosses page.');
      if (state.dropsAuto) notes.push('Your log has this one, so drops is set to 1. Change it if you\'ve had more.');
    }
    if (el.rate.value.trim() && !p) notes.push('<span class="dc-warn">Couldn\'t read that rate. Try 1/512 or 512.</span>');
    el.note.innerHTML = notes.join(' ');

    var inp = { p: p, kc: kc, drops: drops, hist: hist, kph: kph };
    writeURL(inp);

    if (!p || p >= 1 || kc <= 0) {
      el.live.style.display = 'none'; el.ph.style.display = '';
      $('dc-ph-msg').textContent = (p && p >= 1) ? 'That drop is guaranteed, so there\'s nothing to work out.'
        : (p && kc <= 0) ? 'Now enter your kill count.' : 'Or type any drop rate. Try one:';
      $('dc-examples').style.display = (p && p < 1) ? 'none' : '';
      lastInputs = null;
      return;
    }
    el.ph.style.display = 'none'; el.live.style.display = '';
    inp.B = new Binom(kc, p);
    inp.q10 = inp.B.quantile(0.1); inp.q90 = inp.B.quantile(0.9);
    lastInputs = inp;
    renderVerdict(inp);
    renderCharts(inp);
  }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  // Position on the luck scale: share of players with fewer drops, counting ties as half.
  function luckPos(B, k) { return B.lt(k) + B.eq(k) / 2; }
  function zoneOfPos(pos) { return pos < 0.1 ? 'dry' : pos > 0.9 ? 'luck' : 'typ'; }
  function zoneOfCount(inp, k) { return k < inp.q10 ? 'dry' : k > inp.q90 ? 'luck' : 'typ'; }
  function tierName(pos) {
    if (pos < 0.01) return 'Bone dry';
    if (pos < 0.1) return 'Very dry';
    if (pos < 0.3) return 'A bit dry';
    if (pos <= 0.7) return 'Right on rate';
    if (pos <= 0.9) return 'A bit lucky';
    if (pos <= 0.99) return 'Spooned';
    return 'Mega spooned';
  }
  function rangeTxt(a, b) { return a === b ? String(a) : a + '–' + b; }

  function renderVerdict(inp) {
    var B = inp.B, p = inp.p, kc = inp.kc, k = inp.drops;
    var fewer = B.lt(k), more = B.ge(k + 1);
    var pos = luckPos(B, k), zone = zoneOfPos(pos);

    // item line
    var vi = $('dc-v-item'); vi.innerHTML = '';
    if (state.item) {
      var img = document.createElement('img'); img.src = iconUrl(state.item.name); img.alt = '';
      img.onerror = function() { this.remove(); };
      var t = document.createElement('div');
      var n = document.createElement('div'); n.className = 'dc-v-item-name'; n.textContent = state.item.name;
      var s = document.createElement('div'); s.className = 'dc-v-item-src'; s.textContent = state.item.source + ' · ' + fmtRate(p);
      t.appendChild(n); t.appendChild(s); vi.appendChild(img); vi.appendChild(t);
    } else {
      var n2 = document.createElement('div'); n2.className = 'dc-v-item-src'; n2.textContent = 'A ' + fmtRate(p) + ' drop';
      vi.appendChild(n2);
    }

    var vh = $('dc-v-head'); vh.innerHTML = '';
    var dot = document.createElement('i'); dot.className = 'dc-v-dot'; dot.style.background = ZONE[zone].c;
    var ht = document.createElement('span'); ht.textContent = tierName(pos);
    vh.appendChild(dot); vh.appendChild(ht);

    var cmp;
    if (more >= 0.005 && fewer >= 0.005) cmp = '<strong>' + pct(more) + '</strong> of players would have more by now, <strong>' + pct(fewer) + '</strong> fewer.';
    else if (more >= 0.005) cmp = '<strong>' + pct(more) + '</strong> of players would have more drops than you by now.';
    else cmp = 'Only <strong>' + pct(more) + '</strong> of players would have more drops than you by now.';
    $('dc-v-lines').innerHTML =
      'You\'ve had <strong>' + plural(k, 'drop') + '</strong> in <strong>' + fmtNum(kc) + ' kills</strong>' +
      (inp.kph ? ' (~' + fmtHours(kc / inp.kph) + ')' : '') + '.<br>' + cmp + '<br>' +
      'Most players (8 in 10) would have <strong>' + rangeTxt(inp.q10, inp.q90) + '</strong>.';

    $('dc-meter-mark').style.left = Math.max(1, Math.min(99, pos * 100)) + '%';

    var anyBy = chanceAtLeastOne(p, kc);
    var k50 = kcForChance(p, 0.5), k90 = kcForChance(p, 0.9), k99 = kcForChance(p, 0.99);
    var t = function(x) { return inp.kph ? ' (' + fmtHours(x / inp.kph) + ')' : ''; };
    $('dc-facts').innerHTML =
      '<div class="dc-fact"><div class="dc-fact-q">Chance of at least one by now</div><div class="dc-fact-a">' + pct(anyBy) + '</div>' +
        '<div class="dc-fact-s">' + (Math.abs(kc * p - 1) < 0.05 ? 'Even at exactly the drop rate it\'s only ~63%' : 'at ' + fmtNum(kc) + ' KC') + '</div></div>' +
      '<div class="dc-fact"><div class="dc-fact-q">Average player at your KC</div><div class="dc-fact-a">' + fmtDrops(kc * p) + ' drops</div>' +
        '<div class="dc-fact-s">You have <b>' + k + '</b></div></div>' +
      '<div class="dc-fact"><div class="dc-fact-q">Half of players have one by</div><div class="dc-fact-a">' + fmtNum(k50) + ' KC</div>' +
        '<div class="dc-fact-s"><b>90%</b> by ' + fmtNum(k90) + t(k90) + ' · <b>99%</b> by ' + fmtNum(k99) + t(k99) + '</div></div>';
  }

  // ---------- SVG helpers ----------
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var a in attrs) e.setAttribute(a, attrs[a]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function svgText(parent, x, y, str, attrs) {
    var t = svgEl('text', Object.assign({ x: x, y: y, fill: 'var(--text-muted)', 'font-size': 11 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function niceStep(range, target) {
    var raw = range / Math.max(1, target), mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
  }
  function ticks(min, max, target) {
    var step = niceStep(max - min, target), out = [];
    for (var v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
    return out;
  }
  function fmtTick(v) {
    if (v >= 1e6) return (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + 'M';
    if (v >= 1e4) return (v / 1e3).toFixed(v % 1e3 ? 1 : 0) + 'K';
    return v.toLocaleString();
  }
  // rounded-top bar path anchored to baseline
  function barPath(x, y, w, h, r) {
    r = Math.min(r, w / 2, h);
    if (h <= 0) return '';
    return 'M' + x + ',' + (y + h) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y +
      'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + h) + 'Z';
  }

  function makeTip(container) {
    var tip = document.createElement('div'); tip.className = 'dc-tip'; container.appendChild(tip);
    return {
      show: function(px, py, head, rows) {
        tip.innerHTML = '';
        var h = document.createElement('div'); h.className = 'dc-tip-head'; h.textContent = head; tip.appendChild(h);
        rows.forEach(function(r) {
          var row = document.createElement('div'); row.className = 'dc-tip-row';
          var key = document.createElement('i'); key.className = 'dc-tip-key'; key.style.background = r.color || 'transparent';
          var v = document.createElement('strong'); v.textContent = r.value;
          var l = document.createElement('span'); l.textContent = r.label;
          row.appendChild(key); row.appendChild(v); row.appendChild(l); tip.appendChild(row);
        });
        tip.style.display = 'block';
        var cw = container.clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight;
        var left = px + 14; if (left + tw > cw) left = px - tw - 14; if (left < 0) left = 0;
        var top = py - th - 10; if (top < 0) top = py + 14;
        tip.style.left = left + 'px'; tip.style.top = top + 'px';
      },
      hide: function() { tip.style.display = 'none'; }
    };
  }

  function axisFrame(svg, W, H, m, xs, ys, xTicks, yTicks, yFmt, xLabel, yLabel) {
    var g = svgEl('g', {}, svg);
    yTicks.forEach(function(v) {
      var y = ys(v);
      svgEl('line', { x1: m.l, x2: W - m.r, y1: y, y2: y, stroke: 'var(--dc-grid)', 'stroke-width': 1 }, g);
      svgText(g, m.l - 6, y + 3.5, yFmt(v), { 'text-anchor': 'end' });
    });
    xTicks.forEach(function(v) { svgText(g, xs(v), H - m.b + 15, fmtTick(v), { 'text-anchor': 'middle' }); });
    svgEl('line', { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, stroke: 'var(--stone-lighter)', 'stroke-width': 1 }, g);
    if (xLabel) svgText(g, (m.l + W - m.r) / 2, H - 4, xLabel, { 'text-anchor': 'middle', 'font-size': 11 });
    if (yLabel) {
      var t = svgText(g, 0, 0, yLabel, { 'text-anchor': 'middle', transform: 'translate(11,' + ((m.t + H - m.b) / 2) + ') rotate(-90)' });
    }
    return g;
  }

  function renderCharts(inp) {
    if (state.tab === 'count') chartCount(inp);
    if (state.tab === 'curve') chartCurve(inp);
    if (state.tab === 'luck') chartLuck(inp);
    tableCount(inp); tableCurve(inp); tableLuck(inp);
  }

  // ===== Chart 1: how many drops (zone-coloured distribution) =====
  function countBins(inp, maxBars) {
    var B = inp.B, k = inp.drops;
    var lo = Math.max(0, Math.min(B.quantile(0.0005), k)), hi = Math.max(B.quantile(0.9995), k);
    if (hi - lo < 4) hi = lo + 4;
    var cap = maxBars || 60, len = hi - lo + 1, size = len > cap ? Math.ceil(len / cap) : 1;
    if (size > 1) lo = Math.floor(lo / size) * size;
    var bins = [];
    for (var s = lo; s <= hi; s += size) {
      var e = Math.min(s + size - 1, inp.kc), v = 0;
      for (var j = s; j <= e; j++) v += B.eq(j);
      var z = e < inp.q10 ? 'dry' : s > inp.q90 ? 'luck' : 'typ';
      bins.push({ s: s, e: e, v: v, ge: B.ge(s), you: k >= s && k <= e, zone: z });
    }
    return bins;
  }

  function chartCount(inp) {
    var box = $('dc-chart-count'); box.innerHTML = '';
    var W = Math.max(300, box.clientWidth), narrow = W < 520;
    $('dc-desc-count').innerHTML = 'If everyone did <strong>' + fmtNum(inp.kc) + ' kills</strong>, this is how many drops they\'d end up with. ' +
      'Taller bar = more common. Your result is outlined.';
    var bins = countBins(inp, Math.max(20, Math.floor((W - 56) / 8)));
    var m = { l: 44, r: 10, t: 30, b: 36 }, H = narrow ? 260 : 300;
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, height: H, role: 'img', 'aria-label': 'How many drops players get at your kill count' }, box);
    var tip = makeTip(box);
    var n = bins.length, plotW = W - m.l - m.r, slot = plotW / n, bw = Math.max(3, slot - 2);
    var maxV = Math.max.apply(null, bins.map(function(b) { return b.v; })) * 1.12;
    var base = H - m.b;
    var ys = function(v) { return m.t + (base - m.t) * (1 - v / maxV); };
    ticks(0, maxV, 4).forEach(function(v) {
      svgEl('line', { x1: m.l, x2: W - m.r, y1: ys(v), y2: ys(v), stroke: 'var(--dc-grid)' }, svg);
      svgText(svg, m.l - 6, ys(v) + 3.5, (Math.round(v * 1000) / 10) + '%', { 'text-anchor': 'end' });
    });
    svgText(svg, 0, 0, 'Share of players', { 'text-anchor': 'middle', transform: 'translate(10,' + ((m.t + base) / 2) + ') rotate(-90)', 'font-size': 10.5 });

    // zone labels across the top
    ['dry', 'typ', 'luck'].forEach(function(z) {
      var idx = bins.map(function(b, i) { return b.zone === z ? i : -1; }).filter(function(i) { return i >= 0; });
      if (!idx.length) return;
      var x0 = m.l + slot * idx[0], x1 = m.l + slot * (idx[idx.length - 1] + 1);
      if (x1 - x0 < 34) return;
      svgEl('line', { x1: x0 + 2, x2: x1 - 2, y1: 8, y2: 8, stroke: ZONE[z].c, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      svgText(svg, (x0 + x1) / 2, 22, ZONE[z].label, { 'text-anchor': 'middle', fill: ZONE[z].c, 'font-weight': 600, 'font-size': 11 });
    });

    // bars
    var youIdx = -1;
    bins.forEach(function(b, i) {
      var x = m.l + slot * i + (slot - bw) / 2, y = ys(b.v), h = base - y;
      if (h > 0.3) svgEl('path', { d: barPath(x, y, bw, h, Math.min(4, bw / 2)), fill: ZONE[b.zone].c, opacity: b.you ? 1 : 0.85 }, svg);
      if (b.you) youIdx = i;
    });
    svgEl('line', { x1: m.l, x2: W - m.r, y1: base, y2: base, stroke: 'var(--stone-lighter)' }, svg);

    // "you" marker: outline + label
    if (youIdx >= 0) {
      var yb = bins[youIdx], x = m.l + slot * youIdx + (slot - bw) / 2, y = ys(yb.v);
      svgEl('rect', { x: x - 2, y: Math.min(y, base - 3) - 2, width: bw + 4, height: base - Math.min(y, base - 3) + 2, rx: 3,
        fill: 'none', stroke: YOU, 'stroke-width': 2 }, svg);
      var ly = Math.min(y, base - 3) - 10, cx = x + bw / 2;
      var anchor = cx < m.l + 40 ? 'start' : cx > W - 50 ? 'end' : 'middle';
      svgText(svg, cx, ly, 'YOU · ' + pct(yb.v), { 'text-anchor': anchor, fill: YOU, 'font-weight': 700, 'font-size': 11.5 });
    }

    // x labels
    var lblW = (bins[0].s === bins[0].e ? String(bins[n - 1].s).length : (String(bins[n - 1].s).length * 2 + 1)) * 6.5 + 12;
    var every = Math.max(1, Math.ceil(lblW / slot));
    bins.forEach(function(b, i) {
      var near = youIdx >= 0 && i !== youIdx && Math.abs(i - youIdx) < every;
      if ((i % every === 0 && !near) || b.you) {
        svgText(svg, m.l + slot * i + slot / 2, base + 15, rangeTxt(b.s, b.e),
          { 'text-anchor': 'middle', fill: b.you ? YOU : 'var(--text-muted)', 'font-weight': b.you ? 700 : 400 });
      }
    });
    svgText(svg, (m.l + W - m.r) / 2, H - 3, 'Number of drops', { 'text-anchor': 'middle' });

    // hover
    var hl = svgEl('rect', { x: 0, y: m.t, width: slot, height: base - m.t, fill: 'var(--dc-grid)', visibility: 'hidden' }, svg);
    var hit = svgEl('rect', { x: m.l, y: 0, width: plotW, height: base, fill: 'transparent' }, svg);
    function move(ev) {
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * (W / r.width);
      var i = Math.max(0, Math.min(n - 1, Math.floor((px - m.l) / slot))), b = bins[i];
      hl.setAttribute('x', m.l + slot * i); hl.setAttribute('visibility', 'visible');
      var head = (b.s === b.e ? plural(b.s, 'drop') : b.s + '–' + b.e + ' drops') + (b.you ? ' (you)' : '') + ' · ' + ZONE[b.zone].label;
      var br = box.getBoundingClientRect();
      tip.show(ev.clientX - br.left, ev.clientY - br.top, head, [
        { value: pct(b.v), label: 'of players get ' + (b.s === b.e ? 'exactly this' : 'this many'), color: ZONE[b.zone].c },
        { value: pct(b.ge), label: 'get at least ' + b.s, color: '' }
      ]);
    }
    hit.addEventListener('pointermove', move); hit.addEventListener('pointerdown', move);
    hit.addEventListener('pointerleave', function() { tip.hide(); hl.setAttribute('visibility', 'hidden'); });
  }

  function tableCount(inp) {
    var rows = countBins(inp, 60).filter(function(b) { return b.v >= 0.0005 || b.you; });
    $('dc-tbl-count').innerHTML = '<table class="dc-tbl"><thead><tr><th>Drops</th><th>Players with exactly this</th><th>At least this</th><th>Zone</th></tr></thead><tbody>' +
      rows.map(function(b) {
        return '<tr class="' + (b.you ? 'dc-you' : '') + '"><td>' + rangeTxt(b.s, b.e) + (b.you ? ' (you)' : '') +
          '</td><td>' + pct(b.v) + '</td><td>' + pct(b.ge) + '</td><td>' + ZONE[b.zone].label + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  // ===== Chart 2: when will I get it =====
  function curveMax(inp) { return Math.max(10, Math.ceil(Math.max(inp.kc * 1.15, kcForChance(inp.p, 0.99) * 1.05))); }
  function chartCurve(inp) {
    var box = $('dc-chart-curve'); box.innerHTML = '';
    var W = Math.max(300, box.clientWidth), narrow = W < 520, H = narrow ? 260 : 300;
    var p = inp.p, xmax = curveMax(inp), k50 = kcForChance(p, 0.5), yc = chanceAtLeastOne(p, inp.kc);
    $('dc-desc-curve').innerHTML = 'The share of players who\'ve had at least one drop by each kill count. ' +
      'Half of everyone has it by <strong>' + fmtNum(k50) + ' KC</strong>; at your <strong>' + fmtNum(inp.kc) + ' KC</strong> it\'s <strong>' + pct(yc) + '</strong>.';
    var m = { l: 44, r: 16, t: 14, b: 36 };
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, height: H, role: 'img', 'aria-label': 'Chance of at least one drop by kill count' }, box);
    var tip = makeTip(box);
    var xs = function(v) { return m.l + (W - m.l - m.r) * v / xmax; };
    var ys = function(v) { return H - m.b - (H - m.t - m.b) * v; };
    axisFrame(svg, W, H, m, xs, ys, ticks(0, xmax, narrow ? 4 : 7), [0, 0.25, 0.5, 0.75, 1], function(v) { return (v * 100) + '%'; }, 'Kill count');

    // filled area + curve
    var N = 160, line = '';
    for (var i = 0; i <= N; i++) { var x = xmax * i / N; line += (i ? 'L' : 'M') + xs(x).toFixed(1) + ',' + ys(chanceAtLeastOne(p, x)).toFixed(1); }
    svgEl('path', { d: line + 'L' + xs(xmax) + ',' + ys(0) + 'L' + xs(0) + ',' + ys(0) + 'Z', fill: 'var(--dc-typ-bg)' }, svg);
    svgEl('path', { d: line, fill: 'none', stroke: 'var(--dc-typ)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, svg);

    // milestone dots
    [0.5, 0.9, 0.99].forEach(function(q) {
      var kq = kcForChance(p, q); if (kq > xmax) return;
      svgEl('line', { x1: xs(kq), x2: xs(kq), y1: ys(q), y2: ys(0), stroke: 'var(--dc-typ)', 'stroke-dasharray': '3 3', opacity: 0.6 }, svg);
      svgEl('circle', { cx: xs(kq), cy: ys(q), r: 4, fill: 'var(--dc-typ)', stroke: 'var(--stone-mid)', 'stroke-width': 2 }, svg);
      svgText(svg, xs(kq) + 6, ys(q) + 14, (q * 100) + '% by ' + fmtTick(kq), { 'font-size': 10.5, fill: 'var(--text-light)' });
    });
    // you
    svgEl('line', { x1: xs(inp.kc), x2: xs(inp.kc), y1: ys(0), y2: ys(yc), stroke: YOU, 'stroke-width': 2 }, svg);
    svgEl('circle', { cx: xs(inp.kc), cy: ys(yc), r: 6, fill: YOU, stroke: 'var(--stone-mid)', 'stroke-width': 2 }, svg);
    var right = xs(inp.kc) > W - 150;
    svgText(svg, xs(inp.kc) + (right ? -10 : 10), ys(yc) - 10, 'YOU · ' + pct(yc), { 'text-anchor': right ? 'end' : 'start', fill: YOU, 'font-weight': 700, 'font-size': 11.5 });

    var cross = svgEl('line', { y1: m.t, y2: H - m.b, stroke: 'var(--text-muted)', 'stroke-width': 1, visibility: 'hidden' }, svg);
    var dot = svgEl('circle', { r: 4, fill: 'var(--dc-typ)', stroke: 'var(--stone-mid)', 'stroke-width': 2, visibility: 'hidden' }, svg);
    var hit = svgEl('rect', { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, fill: 'transparent' }, svg);
    function move(ev) {
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * (W / r.width);
      var x = Math.max(0, Math.min(xmax, Math.round((px - m.l) / (W - m.l - m.r) * xmax))), c = chanceAtLeastOne(p, x);
      cross.setAttribute('x1', xs(x)); cross.setAttribute('x2', xs(x)); cross.setAttribute('visibility', 'visible');
      dot.setAttribute('cx', xs(x)); dot.setAttribute('cy', ys(c)); dot.setAttribute('visibility', 'visible');
      var rows = [{ value: pct(c), label: 'have at least one', color: 'var(--dc-typ)' }, { value: pct(1 - c), label: 'still waiting', color: '' }];
      if (inp.kph) rows.push({ value: fmtHours(x / inp.kph), label: 'of kills', color: '' });
      var br = box.getBoundingClientRect();
      tip.show(ev.clientX - br.left, ev.clientY - br.top, fmtNum(x) + ' KC', rows);
    }
    hit.addEventListener('pointermove', move); hit.addEventListener('pointerdown', move);
    hit.addEventListener('pointerleave', function() { tip.hide(); cross.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); });
  }
  function tableCurve(inp) {
    var p = inp.p, rows = [0.25, 0.5, 0.632, 0.75, 0.9, 0.95, 0.99].map(function(q) { return { q: q, kc: kcForChance(p, q) }; });
    rows.push({ q: chanceAtLeastOne(p, inp.kc), kc: inp.kc, you: true });
    rows.sort(function(a, b) { return a.kc - b.kc; });
    $('dc-tbl-curve').innerHTML = '<table class="dc-tbl"><thead><tr><th>Kill count</th><th>Players with ≥1</th>' + (inp.kph ? '<th>Time</th>' : '') +
      '</tr></thead><tbody>' + rows.map(function(r) {
        return '<tr class="' + (r.you ? 'dc-you' : '') + '"><td>' + fmtNum(r.kc) + (r.you ? ' (you)' : '') + '</td><td>' +
          (r.q === 0.632 ? '63.2% (= the drop rate)' : pct(r.q)) + '</td>' + (inp.kph ? '<td>' + fmtHours(r.kc / inp.kph) + '</td>' : '') + '</tr>';
      }).join('') + '</tbody></table>';
  }

  // ===== Chart 3: am I dry (zones over KC) =====
  function luckSeries(inp) {
    var xmax = Math.max(inp.kc, 10), N = 90, pts = [];
    for (var i = 0; i <= N; i++) {
      var x = Math.round(xmax * i / N);
      if (x === 0) { pts.push({ x: 0, e: 0, lo: 0, hi: 0 }); continue; }
      var B = new Binom(x, inp.p);
      pts.push({ x: x, e: x * inp.p, lo: B.quantile(0.1), hi: B.quantile(0.9) });
    }
    return { xmax: xmax, pts: pts };
  }
  function yourDropsAt(inp, x) { return inp.hist.length ? inp.hist.filter(function(h) { return h <= x; }).length : null; }
  function chartLuck(inp) {
    var box = $('dc-chart-luck'); box.innerHTML = '';
    var W = Math.max(300, box.clientWidth), narrow = W < 520, H = narrow ? 270 : 310;
    $('dc-desc-luck').innerHTML = inp.hist.length
      ? 'Your drop history against every other player. Stay in the blue and you\'re normal; dip into red and you\'re officially dry.'
      : 'Where your drop count sits against every other player as kills go up. Add the KC of each drop under <strong>More options</strong> to draw your full history.';
    var S = luckSeries(inp), xmax = S.xmax, last = S.pts[S.pts.length - 1];
    var ymax = Math.max(inp.drops, last.hi, 1) * 1.25 + 0.5;
    var m = { l: 40, r: 16, t: 14, b: 36 };
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, height: H, role: 'img', 'aria-label': 'Your drops compared with other players' }, box);
    var tip = makeTip(box);
    var xs = function(v) { return m.l + (W - m.l - m.r) * v / xmax; };
    var ys = function(v) { return H - m.b - (H - m.t - m.b) * Math.min(v, ymax) / ymax; };

    // zones: lucky (above band) / typical (band) / dry (below band) — band edges are step functions
    var top = ys(ymax), bot = ys(0);
    // band = between hi+0.5 and lo-0.5 so integer counts on the edge read as inside
    var hiPts = S.pts.map(function(pt) { return { x: pt.x, y: ys(pt.x ? pt.hi + 0.5 : 0) }; });
    var loPts = S.pts.map(function(pt) { return { x: pt.x, y: ys(pt.x ? Math.max(0, pt.lo - 0.5) : 0) }; });
    function stepPath(arr) { var d = 'M' + xs(arr[0].x) + ',' + arr[0].y.toFixed(1); for (var i = 1; i < arr.length; i++) d += 'H' + xs(arr[i].x).toFixed(1) + 'V' + arr[i].y.toFixed(1); return d; }
    function stepBack(arr) { var d = ''; for (var i = arr.length - 1; i > 0; i--) d += 'V' + arr[i - 1].y.toFixed(1) + 'H' + xs(arr[i - 1].x).toFixed(1); return d; }
    var hiD = stepPath(hiPts), loD = stepPath(loPts);
    svgEl('path', { d: hiD + 'V' + top + 'H' + xs(0) + 'Z', fill: 'var(--dc-luck-bg)' }, svg);
    svgEl('path', { d: hiD + 'L' + xs(xmax) + ',' + loPts[loPts.length - 1].y.toFixed(1) + stepBack(loPts) + 'Z', fill: 'var(--dc-typ-bg)' }, svg);
    svgEl('path', { d: loD + 'V' + bot + 'H' + xs(0) + 'Z', fill: 'var(--dc-dry-bg)' }, svg);
    svgEl('path', { d: hiD, fill: 'none', stroke: 'var(--dc-luck)', 'stroke-width': 1.5, opacity: 0.9 }, svg);
    svgEl('path', { d: loD, fill: 'none', stroke: 'var(--dc-dry)', 'stroke-width': 1.5, opacity: 0.9 }, svg);

    var yT = ticks(0, ymax, 4).filter(function(v) { return v === Math.round(v); });
    axisFrame(svg, W, H, m, xs, ys, ticks(0, xmax, narrow ? 4 : 7), yT, function(v) { return fmtTick(v); }, 'Kill count');
    svgText(svg, 0, 0, 'Drops', { 'text-anchor': 'middle', transform: 'translate(10,' + ((m.t + H - m.b) / 2) + ') rotate(-90)', 'font-size': 10.5 });

    // zone labels at the right edge
    var lastHi = hiPts[hiPts.length - 1].y, lastLo = loPts[loPts.length - 1].y;
    if (lastHi - top > 18) svgText(svg, W - m.r - 6, top + 14, 'LUCKY', { 'text-anchor': 'end', fill: 'var(--dc-luck)', 'font-weight': 700, 'font-size': 10.5 });
    if (lastLo - lastHi > 30) svgText(svg, W - m.r - 6, lastHi + 15, 'TYPICAL', { 'text-anchor': 'end', fill: 'var(--dc-typ)', 'font-weight': 700, 'font-size': 10.5 });
    if (bot - lastLo > 16) svgText(svg, W - m.r - 6, bot - 5, 'DRY', { 'text-anchor': 'end', fill: 'var(--dc-dry)', 'font-weight': 700, 'font-size': 10.5 });

    // average
    svgEl('line', { x1: xs(0), y1: ys(0), x2: xs(xmax), y2: ys(xmax * inp.p), stroke: 'var(--dc-typ)', 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);

    // you
    if (inp.hist.length) {
      var d = 'M' + xs(0) + ',' + ys(0), c = 0;
      inp.hist.forEach(function(h) { d += 'H' + xs(h).toFixed(1); c++; d += 'V' + ys(c).toFixed(1); });
      d += 'H' + xs(inp.kc).toFixed(1);
      svgEl('path', { d: d, fill: 'none', stroke: YOU, 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
      inp.hist.forEach(function(h, j) { svgEl('circle', { cx: xs(h), cy: ys(j + 1), r: 4.5, fill: YOU, stroke: 'var(--stone-mid)', 'stroke-width': 2 }, svg); });
    }
    svgEl('circle', { cx: xs(inp.kc), cy: ys(inp.drops), r: 6.5, fill: YOU, stroke: 'var(--stone-mid)', 'stroke-width': 2 }, svg);
    var right = xs(inp.kc) > W - 120;
    svgText(svg, xs(inp.kc) + (right ? -11 : 11), ys(inp.drops) - 10, 'YOU · ' + inp.drops, { 'text-anchor': right ? 'end' : 'start', fill: YOU, 'font-weight': 700, 'font-size': 11.5 });

    var cross = svgEl('line', { y1: m.t, y2: H - m.b, stroke: 'var(--text-muted)', 'stroke-width': 1, visibility: 'hidden' }, svg);
    var hit = svgEl('rect', { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, fill: 'transparent' }, svg);
    function move(ev) {
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * (W / r.width);
      var idx = Math.max(0, Math.min(S.pts.length - 1, Math.round((px - m.l) / (W - m.l - m.r) * (S.pts.length - 1)))), pt = S.pts[idx];
      cross.setAttribute('x1', xs(pt.x)); cross.setAttribute('x2', xs(pt.x)); cross.setAttribute('visibility', 'visible');
      var rows = [{ value: fmtDrops(pt.e), label: 'average player', color: 'var(--dc-typ)' },
                  { value: rangeTxt(pt.lo, pt.hi), label: 'typical (middle 80%)', color: 'var(--dc-typ)' }];
      var yd = yourDropsAt(inp, pt.x);
      if (yd !== null) {
        var z = yd < pt.lo ? 'dry' : yd > pt.hi ? 'luck' : 'typ';
        rows.unshift({ value: String(yd), label: 'you, ' + ZONE[z].label.toLowerCase(), color: ZONE[z].c });
      }
      var br = box.getBoundingClientRect();
      tip.show(ev.clientX - br.left, ev.clientY - br.top, fmtNum(pt.x) + ' KC', rows);
    }
    hit.addEventListener('pointermove', move); hit.addEventListener('pointerdown', move);
    hit.addEventListener('pointerleave', function() { tip.hide(); cross.setAttribute('visibility', 'hidden'); });
  }
  function tableLuck(inp) {
    var S = luckSeries(inp), step = Math.max(1, Math.floor(S.pts.length / 10)), rows = [];
    for (var i = step; i < S.pts.length; i += step) rows.push(S.pts[i]);
    if (rows[rows.length - 1] !== S.pts[S.pts.length - 1]) rows.push(S.pts[S.pts.length - 1]);
    $('dc-tbl-luck').innerHTML = '<table class="dc-tbl"><thead><tr><th>Kill count</th><th>Average</th><th>Typical range</th>' +
      (inp.hist.length ? '<th>You</th>' : '') + '</tr></thead><tbody>' + rows.map(function(pt) {
        return '<tr><td>' + fmtNum(pt.x) + '</td><td>' + fmtDrops(pt.e) + '</td><td>' + rangeTxt(pt.lo, pt.hi) + '</td>' +
          (inp.hist.length ? '<td>' + yourDropsAt(inp, pt.x) + '</td>' : '') + '</tr>';
      }).join('') + '</tbody></table>';
  }

  // ---------- Init ----------
  var resizeT;
  window.addEventListener('resize', function() { clearTimeout(resizeT); resizeT = setTimeout(function() { if (lastInputs) renderCharts(lastInputs); }, 150); });
  readURL();
  update();

})();
