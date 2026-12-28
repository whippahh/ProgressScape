// ORACLES (oracles.html): rolls a random task, combat task or collection log item.
// Recent rolls live in spinHistory, which shared.js saves with the player's other progress.
(function() {
  var $ = function(id) { return document.getElementById(id); }, esc = function(s) { return _psEsc(String(s == null ? '' : s)); };
  var TIER = ['Easy', 'Medium', 'Hard', 'Elite', 'Master', 'Grandmaster'], LABEL = { task: 'Task', combat: 'Combat', clog: 'Collection' };
  var CHIPS = {
    task: [['Quest', 'Quests'], ['Boss', 'Bosses'], ['Activity/Goal', 'Activities'], ['Unlock', 'Unlocks'], ['Diary', 'Diaries']],
    combat: TIER.map(function(t) { return [t, t]; }),
    clog: [['Bosses', 'Bosses'], ['Raids', 'Raids'], ['Clues', 'Clues'], ['Minigames', 'Minigames'], ['Other', 'Other']] };
  // off[tab] lists the chips switched off, so anything new starts switched on
  var st = { tab: 'task', off: { task: [], combat: [], clog: [] }, done: false }, now = null, undo = null, hold = null, note = null, timer = 0, turn = 0;
  try { var saved = JSON.parse(localStorage.getItem('ps_oracle') || 'null'); if (saved && CHIPS[saved.tab]) { st.tab = saved.tab; st.done = !!saved.done; Object.keys(CHIPS).forEach(function(t) { if (saved.off && Array.isArray(saved.off[t])) st.off[t] = saved.off[t]; }); } } catch (e) {}
  if (CHIPS[location.hash.slice(1)]) st.tab = location.hash.slice(1);
  var keep = function() { try { localStorage.setItem('ps_oracle', JSON.stringify(st)); } catch (e) {} };

  // One shape for all three: { t: tab, id, name }. The full record is looked up when needed.
  function rec(x) {
    if (!x) return null;
    if (x.t === 'combat') return CA_DATA.filter(function(c) { return c.id === x.id; })[0];
    if (x.t === 'clog') return CLOG_DATA.filter(function(c) { return c.name === x.name && c.source === x.id; })[0];
    return psEntry(x.id); }
  function wrap(t, r) { return { t: t, id: t === 'clog' ? r.source : t === 'combat' ? r.id : r.order, name: r.name }; }
  function isDone(t, r) { return t === 'combat' ? !!caCompleted[r.id] : t === 'clog' ? isObtained(r.name) : completedSet.has(r.order); }
  function kind(t, r) { return t === 'combat' ? r.tier : t === 'clog' ? r.category : r.type === 'Miniquest' ? 'Quest' : r.type; }
  function boss(t, r) { return t === 'combat' ? psEntry(r.spineId) : t === 'clog' ? psEntry(r.sourceId) : null; }
  function name(t, r) { return t === 'task' ? r.name.replace(/^Recipe for Disaster\//, '').replace(/\s*\(miniquest\)$/, '') : r.name; }

  function pool(can) {
    var t = st.tab, me = psMe(), seen = {}, off = st.off[t];
    var all = (t === 'combat' ? CA_DATA : t === 'clog' ? CLOG_DATA : getActiveData()).filter(function(r) {
      var k = t === 'task' ? r.order : t === 'clog' ? r.name + '|' + r.source : r.id;
      if (seen[k] || off.indexOf(kind(t, r)) >= 0) return false; seen[k] = 1;
      return !isDone(t, r) || (st.done && !can); });
    if (!can) return all;
    if (t === 'task') return all.filter(function(r) { return psReady(r, me); });
    // a boss you meet the requirements for, or something with no boss attached
    var open = function(r) { var b = boss(t, r); return !b || b.type !== 'Boss' || bossCanKill(b) !== false; };
    if (t === 'combat') {       // your lowest unfinished tier
      for (var i = 0; i < TIER.length; i++) { var x = all.filter(function(r) { return r.tier === TIER[i] && open(r); }); if (x.length) return x; }
      return []; }
    var got = {}; CLOG_DATA.forEach(function(r) { if (isObtained(r.name)) got[r.source] = 1; });
    var started = all.filter(function(r) { return got[r.source] && open(r); });      // places you've already had something from
    return started.length ? started : all.filter(open); }

  function roll(can) {
    if (timer) return;
    psTrack('oracle_roll', { oracle: st.tab, mode: can ? 'can_do' : 'random' });
    if (can && !psMe().hasStats) return say('Look yourself up first, so I know what you can do.', true);
    var p = pool(can);
    if (!p.length) return say(st.off[st.tab].length ? 'Nothing left to roll. Try switching more on under "Roll from".' : can ? 'Nothing here is ready for you yet. Try "Surprise me".' : 'You\'ve done everything here. Congratulations!');
    if (p.length > 1 && now) p = p.filter(function(r) { return !(now.t === st.tab && now.name === r.name); });
    var pick = p[Math.floor(Math.random() * p.length)], stop = function() {
      clearInterval(timer); timer = 0; $('or-stage').classList.remove('or-rolling');
      show(wrap(st.tab, pick)); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return stop();
    turn += 330 + Math.floor(Math.random() * 12) * 30;
    document.querySelector('.or-dial svg').style.setProperty('--r', turn + 'deg');
    if (!$('or-res').querySelector('h2')) $('or-res').innerHTML = '<h2></h2>';
    $('or-stage').classList.add('or-rolling');
    var h = $('or-res').querySelector('h2'), n = 0; h.className = 'long';
    timer = setInterval(function() { if (++n > 16) return stop(); h.textContent = name(st.tab, p[Math.floor(Math.random() * p.length)]); }, 60); }

  function say(msg, look) { now = null; note = { msg: msg, look: look }; undo = hold; hold = null; draw(); $('or-say').textContent = msg; }

  function show(x) {
    var r = rec(x); if (!r) return;
    now = x; note = null; undo = hold; hold = null;
    spinHistory = [x].concat(recents().filter(function(h) { return !(h.t === x.t && h.id === x.id && h.name === x.name); })).slice(0, 10);
    saveToStorage(); draw(); $('or-say').textContent = name(x.t, r); }

  // Rolls saved by the old pop-ups only had { order, name }
  function recents() { return (spinHistory || []).map(function(h) { return h && h.t ? h : h && h.order ? { t: 'task', id: h.order, name: h.name } : null; }).filter(rec); }

  function idle() {
    var msg = note && note.msg, look = note && note.look;
    $('or-res').innerHTML = '<p>' + (msg ? esc(msg) : { task: 'A quest, boss, diary, unlock or activity.', combat: 'One of ' + CA_DATA.length + ' combat achievements.', clog: 'One of ' + psClogTotals().total.toLocaleString() + ' collection log slots.' }[st.tab]) + '</p>' +
      (look ? '<button type="button" class="hm-btn" onclick="psOpenLookup()">Look up player</button>' : msg ? '' : '<p class="or-no">Press a button to roll.</p>'); }

  function status(t, r) {
    if (isDone(t, r)) return '<p class="or-ok">✓ ' + (t === 'clog' ? 'You have this' : 'Done') + '</p>';
    var me = psMe(); if (!me.hasStats) return '';
    var need = function(e) {
      var m = psMissing(e, me), a = m.skills.map(function(s) { return s.need + ' ' + s.name; }).concat(m.quests.map(function(q) { return q.name; }));
      return a.length ? 'Needs ' + a.slice(0, 2).join(' and ') + (a.length > 2 ? ', plus ' + (a.length - 2) + ' more' : '') : m.other ? 'You don\'t meet every requirement yet' : ''; };
    var e = t === 'task' ? r : boss(t, r); if (!e || (t !== 'task' && e.type !== 'Boss')) return '';
    var n = need(e); if (!n && t !== 'task' && bossCanKill(e) === false) n = 'You don\'t meet every requirement yet';
    return n ? '<p class="or-no">' + esc(n) + '</p>' : '<p class="or-ok">' + (t === 'task' ? 'You can do this now' : 'You can fight this boss now') + '</p>'; }

  function draw() {
    var t = st.tab, r = now && now.t === t ? rec(now) : null, s = $('or-stage'), at = document.activeElement && document.activeElement.closest('.or-side') ? document.activeElement.dataset : null;
    s.dataset.tab = t;
    document.querySelectorAll('.or-tabs button').forEach(function(b) { b.setAttribute('aria-pressed', b.dataset.tab === t); });
    if (!r) idle(); else {
      var k = t === 'combat' ? r.boss : t === 'clog' ? r.source : r.location || kind(t, r), d = t === 'combat' ? r.description : '';
      if (t === 'task') { d = (String(r.info || '').match(/^.*?[.!?](?=\s|$)/) || [r.info || ''])[0]; if (d.length > 130) d = d.slice(0, 127).replace(/\s+\S*$/, '') + '…'; }
      if (t === 'clog') { var all = CLOG_DATA.filter(function(i) { return i.source === r.source; }); d = all.filter(function(i) { return isObtained(i.name); }).length + ' of ' + all.length + ' from here' + (/^From /.test(r.rate) ? '. ' + r.rate : /\d/.test(r.rate) ? (/^[\d,]+ (win|laps|raids|[a-z]* ?(completions|caskets))/i.test(r.rate) ? '. Needs ' : /^[\d,]+ [a-z]/i.test(r.rate) ? '. Costs ' : '. Drop rate ') + r.rate : ''); }
      var nm = name(t, r), full = t === 'task' ? (kind(t, r) === 'Activity/Goal' ? 'Activity' : r.type) + (r.location ? ' · ' + r.location : '') : t === 'combat' ? r.tier + ' · ' + k : k;
      s.querySelector('.or-res').innerHTML = '<div class="or-k">' + esc(full) + '</div><h2' + (nm.length > 22 ? ' class="long"' : '') + '>' + esc(nm) + '</h2>' + (d ? '<p>' + esc(d) + '</p>' : '') + status(t, r); }
    // actions
    var goal = r ? t === 'task' ? r : boss(t, r) : null, path = goal && !completedSet.has(goal.order), dn = r && isDone(t, r);
    $('or-like').innerHTML = '<h2 class="hm-h">Like this one?</h2>' + (r ? '<div class="or-acts">' +
      (goal ? '<a class="hm-btn hm-btn-2" href="progression.html#entry-' + goal.order + '">' + (t === 'task' ? 'Details' : 'About ' + esc(goal.name)) + '</a>' : '') +
      (path ? '<button type="button" class="hm-btn hm-btn-2" data-a="path">Build a path to ' + (t === 'task' ? 'it' : esc(goal.name)) + '</button>' : '') +
      (dn ? '' : '<button type="button" class="hm-btn hm-btn-2" data-a="done">' + (t === 'clog' ? 'I have it, roll again' : 'Mark done and roll again') + '</button>') + '</div>' : '<p class="hm-muted">Roll something first.</p>') + '<p class="or-undo"></p>';
    drawUndo();
    $('or-chips').innerHTML = CHIPS[t].map(function(c) { return '<button type="button" data-f="' + c[0] + '" aria-pressed="' + (st.off[t].indexOf(c[0]) < 0) + '">' + c[1] + '</button>'; }).join('') +
      '<button type="button" data-f="*" aria-pressed="' + st.done + '">' + (t === 'clog' ? 'Ones I have' : 'Done ones') + '</button>';
    var h = recents();
    $('or-recent').innerHTML = '<div class="hm-hrow"><h2 class="hm-h">Recent rolls</h2>' + (h.length ? '<button type="button" class="hm-link" data-a="clear">Clear</button>' : '') + '</div>' +
      (h.length ? '<ul class="or-rec">' + h.slice(0, 4).map(function(x, i) { return '<li><button type="button" data-i="' + i + '"><b>' + esc(name(x.t, rec(x))) + '</b><small>' + LABEL[x.t] + (isDone(x.t, rec(x)) ? ' · done' : '') + '</small></button></li>'; }).join('') + '</ul>' : '<p class="hm-muted">Your last few rolls show here.</p>');
    // keep the keyboard where it was when the side panel is redrawn
    if (at) { var f = at.a ? $('or-like').querySelector('[data-a="' + at.a + '"]') || $('or-any') : at.f ? $('or-chips').querySelector('[data-f="' + at.f + '"]') : at.i ? $('or-recent').querySelector('[data-i="0"]') : null; if (f) f.focus({ preventScroll: true }); } }

  function drawUndo() { var u = document.querySelector('.or-undo'); if (u) u.innerHTML = undo ? 'Marked ' + esc(undo.name) + ' done. <button type="button" class="ps-link" data-a="undo">Undo</button>' : ''; }

  function mark(x, on) {
    var r = rec(x);
    if (x.t === 'combat') { if (on) caCompleted[r.id] = true; else delete caCompleted[r.id]; saveCaStorage(); }
    else if (x.t === 'clog') { var k = r.name.toLowerCase(); if (on) clogObtained[k] = true; else delete clogObtained[k]; saveClogObtained(); syncClogToBossDrops(r.name, on); }
    else { if (on) completedSet.add(r.order); else completedSet.delete(r.order); }
    saveToStorage(); psTrack('oracle_mark', { oracle: x.t, action: on ? 'done' : 'undo' }); }

  function tab(t) { if (timer) { clearInterval(timer); timer = 0; $('or-stage').classList.remove('or-rolling'); } st.tab = t; undo = hold = note = null; keep(); draw(); }

  document.querySelector('.or-tabs').addEventListener('click', function(e) { var b = e.target.closest('[data-tab]'); if (b) tab(b.dataset.tab); });
  $('or-any').addEventListener('click', function() { roll(false); });
  $('or-now').addEventListener('click', function() { roll(true); });
  $('or-chips').addEventListener('click', function(e) {
    var b = e.target.closest('[data-f]'); if (!b) return;
    var f = b.dataset.f, o = st.off[st.tab], i = o.indexOf(f);
    if (f === '*') st.done = !st.done; else if (i >= 0) o.splice(i, 1); else if (o.length < CHIPS[st.tab].length - 1) o.push(f);     // always leave one on
    keep(); b.setAttribute('aria-pressed', f === '*' ? st.done : o.indexOf(f) < 0); });
  document.querySelector('.or-side').addEventListener('click', function(e) {
    var a = e.target.closest('[data-a]'), i = e.target.closest('[data-i]');
    if (timer) return;
    if (i) { var x = recents()[+i.dataset.i]; st.tab = x.t; keep(); show(x); $('or-stage').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (!a) return;
    if (a.dataset.a === 'path') { var g = now.t === 'task' ? rec(now) : boss(now.t, rec(now)); psTrack('oracle_path', { oracle: now.t }); buildPathTo(g.order); }
    if (a.dataset.a === 'done') { hold = now; mark(now, true); roll(false); }
    if (a.dataset.a === 'undo') { var u = undo; undo = null; mark(u, false); draw(); }
    if (a.dataset.a === 'clear') { spinHistory = []; saveToStorage(); draw(); } });
  document.addEventListener('ps:data', function() { if (note && note.look && psMe().hasStats) note = null; if (!timer) draw(); });    // a lookup, tick or the Ironman switch
  addEventListener('hashchange', function() { var h = location.hash.slice(1); if (CHIPS[h]) tab(h); });
  draw();
})();
