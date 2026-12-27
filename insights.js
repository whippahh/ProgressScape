// ============================================================
// insights.js — ProgressScape
// Biggest unlocks · Players like you · rarity · tier moments · share cards · monthly recap ·
// Group view · Catch up. Loads after shared.js and uses its state and helpers.
// ============================================================

// ── Small shared helpers ─────────────────────────────────────
function psByName() {
  if (!psByName._m) { psByName._m = {}; SPINE_DATA.forEach(function(e) { psByName._m[e.name.toLowerCase()] = e; }); }
  return psByName._m;
}
function psEntry(order) {
  if (!psEntry._m) { psEntry._m = {}; SPINE_DATA.forEach(function(e) { psEntry._m[e.order] = e; }); }
  return psEntry._m[order];
}
// Everything a player (you, or a group member) has: used by unlocks, group view and recaps
function psMe() {
  return { done: completedSet, stats: playerStats, qp: playerQP, cb: getCombatLevel(), total: getTotalLevel(), 
    // a fresh visitor has every level at 1: that's "not known", not a level 1 account
    hasStats: Object.keys(playerStats).some(function(k) { return playerStats[k] > 1 && !(k === 'hitpoints' && playerStats[k] === 10); }) };
}
// What stands between a player and an entry: { skills: [{k, name, have, need}], quests: [entry], other: n }
function psMissing(item, who) {
  var out = { skills: [], quests: [], other: 0 };
  parseSkillReqs(item.skillReqs).forEach(function(r) {
    var k = r.skill.toLowerCase();
    if (r.isQP) { if (who.qp < r.level) out.other++; return; }
    if (k === 'combat') { if (who.cb < r.level) out.other++; return; }
    if (k === 'total level' || k === 'total') { if (who.total < r.level) out.other++; return; }
    if (!SKILLS.some(function(s) { return s.name.toLowerCase() === k; })) return;   // free text, not a skill
    var have = who.stats[k] || 1;
    if (have < r.level) out.skills.push({ k: k, name: r.skill, have: have, need: r.level });
  });
  psListPrereqs(item).forEach(function(e) { if (!who.done.has(e.order) && !(who.done === completedSet && psPrereqMet(e)) && !(psOnlyStarted(item, e) && psReady(e, who))) out.quests.push(e); });
  return out;
}
function psReady(item, who) { var m = psMissing(item, who); return !m.skills.length && !m.quests.length && !m.other; }
function psPlural(n, one, many) { return n.toLocaleString() + ' ' + (n === 1 ? one : (many || one + 's')); }
function psNiceList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

// ============================================================
// BIGGEST UNLOCKS
// ============================================================
// How many unfinished entries come after a quest further down the line (its whole "What This Unlocks" tree)
function psLeadsTo(order, who) {
  var idx = getDownstreamIndex(), seen = {}, stack = [order], n = 0;
  while (stack.length) (idx[stack.pop()] || []).forEach(function(o) {
    if (seen[o] || o === order) return; seen[o] = 1; stack.push(o);
    if (!who.done.has(o) && psInMode(psEntry(o))) n++;
  });
  return n;
}
// Finds the single things (train one skill, or finish one quest you can start now) that open up
// the most entries straight away, weighed against how much XP a skill still needs.
function psUnlockOptions(who) {
  who = who || psMe();
  if (!who.hasStats) return null;
  var skill = {}, quest = {}, seen = {};
  getActiveData().forEach(function(item) {
    if (seen[item.order] || who.done.has(item.order)) return;
    seen[item.order] = 1;
    var m = psMissing(item, who);
    if (m.other) return;
    if (m.skills.length === 1 && !m.quests.length) {
      var s = m.skills[0];
      (skill[s.k] = skill[s.k] || { name: s.name, have: s.have, needs: [] }).needs.push({ need: s.need, item: item });
    } else if (!m.skills.length && m.quests.length === 1) {
      var q = m.quests[0];
      (quest[q.order] = quest[q.order] || { q: q, items: [] }).items.push(item);
    }
  });
  var opts = [];
  Object.keys(skill).forEach(function(k) {
    var s = skill[k], best = null;
    var xpNow = Math.max(who.done === completedSet ? playerXP[k] || 0 : 0, PS_XP_TABLE[s.have - 1] || 0);
    var levels = {};
    s.needs.forEach(function(n) { levels[n.need] = 1; });
    Object.keys(levels).map(Number).sort(function(a, b) { return a - b; }).forEach(function(L) {
      if (L > 99) return;
      var opens = s.needs.filter(function(n) { return n.need <= L; }).map(function(n) { return n.item; });
      var xp = Math.max(0, PS_XP_TABLE[L - 1] - xpNow);
      var score = opens.length / (0.5 + xp / 60000);
      if (!best || score > best.score) best = { kind: 'skill', skill: s.name, have: s.have, level: L, xp: xp, xpNow: xpNow, opens: opens, score: score };
    });
    if (best) opts.push(best);
  });
  Object.keys(quest).forEach(function(o) {
    var q = quest[o];
    if (!psReady(q.q, who)) return;       // only quests you can start right now
    var more = Math.max(0, psLeadsTo(q.q.order, who) - q.items.length);
    opts.push({ kind: 'quest', quest: q.q, opens: q.items, more: more, score: q.items.length + Math.min(more, 40) * 0.1 });
  });
  return opts.sort(function(a, b) { return b.score - a.score || b.opens.length - a.opens.length; });
}
function psUnlockText(o) {
  if (o.kind === 'skill') { var n = o.level - o.have; return psPlural(n, o.skill + ' level') + ' (' + o.have + ' → ' + o.level + ')'; }
  return 'Finish ' + o.quest.name;
}
var _psUnlockOpen = false;
function psRenderUnlocks() {
  var el = document.getElementById('ps-unlocks');
  if (!el) return;
  var opts = psUnlockOptions();
  if (!opts) {
    el.innerHTML = '<div class="ps-nu"><div class="ps-nu-main"><span class="ps-nu-k">Next unlock</span> <span>Look up your username to see what opens up the most for you.</span></div></div>';
    return;
  }
  if (!opts.length) { el.innerHTML = ''; return; }
  var top = opts[0], pct = 0;
  if (top.kind === 'skill') {
    var from = PS_XP_TABLE[Math.max(0, top.have - 1)], to = PS_XP_TABLE[top.level - 1];
    pct = Math.max(3, Math.min(100, Math.round((top.xpNow - Math.max(0, from - (to - from) * 0.25)) / (to - Math.max(0, from - (to - from) * 0.25)) * 100)));
  }
  var icon = function(o) { return o.kind === 'skill' ? '<img src="' + psSkillIcon(o.skill) + '" alt="" onerror="this.style.display=\'none\'"> ' : ''; };
  var list = opts.slice(0, 8).map(function(o, i) {
    return '<li class="ps-ul"><button type="button" class="ps-ul-h" aria-expanded="false" onclick="psUnlockToggle(this)">' +
      '<span class="ps-ul-n">' + o.opens.length + '</span><span class="ps-ul-t"><strong>' + icon(o) + _psEsc(psUnlockText(o)) + '</strong>' +
      '<small>' + (o.kind === 'skill' ? psFmtXp(o.xp) + ' xp to go' : 'You can start this now' + (o.more ? ' · leads to ' + o.more + ' more later' : '')) + '</small></span><span class="ps-ul-c">▾</span></button>' +
      '<div class="ps-ul-b" hidden>' + (o.kind === 'quest' ? '<button class="ps-link" onclick="openDetail(' + o.quest.order + ')">See ' + _psEsc(o.quest.name) + '</button>' : '') +
      '<div class="ps-ul-s">Opens:</div>' + o.opens.map(function(e) {
        return '<button class="ps-tag" onclick="openDetail(' + e.order + ')">' + _psEsc(e.name) + '</button>'; }).join('') + '</div></li>';
  }).join('');
  el.innerHTML = '<div class="ps-nu"><div class="ps-nu-main"><span class="ps-nu-k">Next unlock</span> <span class="ps-nu-t"><strong>' + _psEsc(psUnlockText(top)) +
    '</strong> opens ' + psPlural(top.opens.length, 'thing') + '</span>' +
    (top.kind === 'skill' ? '<span class="ps-nu-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span>' : '') + '</div>' +
    '<button class="btn btn-ghost ps-nu-btn" aria-expanded="' + _psUnlockOpen + '" onclick="psUnlocksOpen()">' + (_psUnlockOpen ? 'Hide' : 'Biggest unlocks') + '</button></div>' +
    '<div class="ps-ul-wrap"' + (_psUnlockOpen ? '' : ' hidden') + '><p class="ps-note">One skill goal or one quest each, sorted by how much it opens for the effort. ' +
    'The number is how many entries it opens straight away.</p><ul class="ps-ul-list">' + list + '</ul></div>';
}
function psUnlocksOpen() { _psUnlockOpen = !_psUnlockOpen; if (_psUnlockOpen) psTrack('open_unlocks'); psRenderUnlocks(); updateTierFloat(); }
function psUnlockToggle(b) {
  var body = b.nextElementSibling; body.hidden = !body.hidden;
  b.setAttribute('aria-expanded', String(!body.hidden));
  updateTierFloat();      // the list below just moved
}

// ============================================================
// PLAYERS LIKE YOU + RARITY
// ============================================================
// Totals only, from the community_stats table (no player names in it), recounted twice a day.
var _psComm = null, _psCommWait = null;
var PS_STAGE_MIN_PLAYERS = 20;     // too few players: show nothing rather than a shaky number
function psCommunity() {
  if (_psComm) return Promise.resolve(_psComm);
  if (_psCommWait) return _psCommWait;
  try {
    var c = JSON.parse(sessionStorage.getItem('ps_community') || 'null');
    if (c && Date.now() - c.ts < 6 * 36e5) { _psComm = psCommPrep(c.d); return Promise.resolve(_psComm); }
  } catch (e) {}
  _psCommWait = psSupabaseList('community_stats?id=eq.1&select=data').then(function(r) {
    _psCommWait = null;
    if (!r || !r.length || !r[0].data || !r[0].data.stages) return null;
    try { sessionStorage.setItem('ps_community', JSON.stringify({ ts: Date.now(), d: r[0].data })); } catch (e) {}
    _psComm = psCommPrep(r[0].data);
    return _psComm;
  });
  return _psCommWait;
}
// Turn plugin names into our entries: byOrder[order] = [count per stage]
function psCommPrep(d) {
  var by = {}, nameOf = {};
  SPINE_DATA.forEach(function(e) { nameOf[psNorm(e.name)] = e.order; });
  var add = function(order, arr) {
    if (order === undefined) return;
    if (!by[order]) by[order] = arr.slice();
    else by[order] = by[order].map(function(v, i) { return Math.max(v, arr[i]); });   // e.g. Mage Arena, paired bosses
  };
  Object.keys(d.quest || {}).forEach(function(k) { add(nameOf[psNorm(PS_QUEST_ALIAS[k] || k)], d.quest[k]); });
  Object.keys(d.diary || {}).forEach(function(k) {
    // plugin versions before the Karamja fix can't report these three, so their numbers mean nothing yet
    if (/^(Easy|Medium|Hard) Karamja/.test(k)) return;
    add(nameOf[psNorm(k)], d.diary[k]);
  });
  Object.keys(d.boss || {}).forEach(function(k) {
    var o = {}; o[k] = 1;
    Object.keys(psKcFromNames(o)).forEach(function(key) { if (String(key).indexOf('_b') < 0) add(+key, d.boss[k]); });
  });
  d.by = by;
  return d;
}
function psQuestsDone() {
  var n = 0; SPINE_DATA.forEach(function(e) { if ((e.type === 'Quest' || e.type === 'Miniquest') && completedSet.has(e.order)) n++; });
  return n;
}
function psStageOf(d, quests) {
  var s = 0; d.stages.forEach(function(x, i) { if (quests >= x.min) s = i; });
  return s;
}
function psStageName(d, i) {
  var a = d.stages[i].min, b = d.stages[i + 1];
  return b ? a + '–' + (b.min - 1) + ' quests done' : a + '+ quests done';
}
function psSharePct(n, of) { var p = n / of * 100; return p > 0 && p < 1 ? '<1%' : p > 99 && p < 100 ? '99%' : Math.round(p) + '%'; }
function psOverall(d, order) {
  var a = d.by[order]; if (!a) return null;
  return a.reduce(function(x, y) { return x + y; }, 0) / d.n;
}
// Line in the detail window
function psCrowdLine(order) {
  var el = document.getElementById('ps-crowd');
  if (!el) return;
  psCommunity().then(function(d) {
    el = document.getElementById('ps-crowd');
    if (!d || !el || +el.dataset.order !== order) return;
    var a = d.by[order]; if (!a) return;
    var done = completedSet.has(order), q = psQuestsDone(), s = psStageOf(d, q), all = psOverall(d, order);
    var boss = (psEntry(order) || {}).type === 'Boss';
    var verb = boss ? 'have kills on the hiscores' : 'have done this';
    var t = '';
    if (q > 0 && d.stages[s].n >= PS_STAGE_MIN_PLAYERS) t = '<strong>' + psSharePct(a[s], d.stages[s].n) + '</strong> of players at your stage ' + verb;
    else t = '<strong>' + psSharePct(all * d.n, d.n) + '</strong> of synced players ' + verb;
    el.innerHTML = t + (done && all <= 0.15 ? ' <span class="ps-rare">Rare: only ' + psSharePct(all * d.n, d.n) + ' of everyone</span>' : '');
  });
}
// Rare badge on completed rows in the list (called for each visible row after the table is drawn)
function psRareRows() {
  if (!document.getElementById('main-tbody')) return;
  psCommunity().then(function(d) {
    if (!d) return;
    document.querySelectorAll('#main-tbody tr.completed[data-order]').forEach(function(tr) {
      var p = psOverall(d, +tr.dataset.order);
      if (p === null || p > 0.15 || tr.querySelector('.ps-rare')) return;
      var b = document.createElement('span');
      b.className = 'ps-rare'; b.textContent = psSharePct(p * d.n, d.n);
      b.title = 'Only ' + b.textContent + ' of synced players have this';
      var td = tr.querySelector('.td-name'); if (td) td.appendChild(b);
    });
  });
}
// Panel on My Stats
function psRenderPeers() {
  var el = document.getElementById('ps-peers');
  if (!el) return;
  var wrap = el.closest('.ps-panel');
  psCommunity().then(function(d) {
    if (!d) { if (wrap) wrap.style.display = 'none'; return; }
    if (wrap) wrap.style.display = '';
    var q = psQuestsDone();
    if (!q) { el.innerHTML = '<p class="ps-hist-empty">Look up a username that uses the plugin, or tick off some quests, to compare with players at the same stage.</p>'; return; }
    var s = psStageOf(d, q), st = d.stages[s];
    if (st.n < PS_STAGE_MIN_PLAYERS) { el.innerHTML = '<p class="ps-hist-empty">Not enough synced players at your stage yet.</p>'; return; }
    var mine = { diaries: 0, bosses: 0, cas: Object.keys(caCompleted || {}).filter(function(k) { return caCompleted[k]; }).length };
    SPINE_DATA.forEach(function(e) {
      if (e.type === 'Diary' && completedSet.has(e.order)) mine.diaries++;
      if (e.type === 'Boss' && d.by[e.order] && bossKC[e.order] > 0) mine.bosses++;
    });
    var cmp = [['diaries', 'Diary tiers'], ['cas', 'Combat tasks'], ['bosses', 'Bosses']].map(function(x) {
      var avg = st[x[0]], me = mine[x[0]], up = me >= avg;
      return '<div class="ps-hist-gain"><div class="ps-hist-gain-l">' + x[1] + '</div><div class="ps-hist-gain-v">' + me.toLocaleString() +
        ' <small class="' + (up ? 'ps-up' : 'ps-dn') + '">' + (up ? '▲' : '▼') + ' average ' + Math.round(avg).toLocaleString() + '</small></div></div>';
    }).join('');
    var todo = [], ahead = [], inMode = {};
    getActiveData().forEach(function(e) { inMode[e.order] = 1; });
    Object.keys(d.by).forEach(function(o) {
      o = +o; var e = psEntry(o); if (!e || !inMode[o]) return;
      var share = d.by[o][s] / st.n, has = completedSet.has(o) || (e.type === 'Boss' && bossKC[o] > 0);
      if (!has && share >= 0.4) todo.push([share, e]);
      if (has && share <= 0.25) ahead.push([share, e]);
    });
    todo.sort(function(a, b) { return b[0] - a[0]; }); ahead.sort(function(a, b) { return a[0] - b[0]; });
    var pic = function(u) { return '<img class="st-ic" src="' + u + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">'; };
    var row = function(x) {
      return '<li><button class="ps-peer" onclick="psOpenEntry(' + x[1].order + ')"><span class="ps-peer-n">' + pic(TYPE_ICONS[x[1].type]) + _psEsc(x[1].name) + '</span><span class="ps-peer-bar"><i style="width:' +
        Math.max(2, Math.round(x[0] * 100)) + '%"></i></span><span class="ps-peer-p">' + psSharePct(x[0] * st.n, st.n) + '</span></button></li>'; };
    // rarest collection log items
    var rare = '';
    if (typeof CLOG_DATA !== 'undefined' && typeof clogObtained !== 'undefined' && d.logs >= PS_STAGE_MIN_PLAYERS) {
      var cnt = {};
      Object.keys(d.clog || {}).forEach(function(n) { Object.keys(psClogMatch([n])).forEach(function(k) { cnt[k] = Math.max(cnt[k] || 0, d.clog[n]); }); });
      var shown = {}, items = CLOG_DATA.filter(function(it) {
        var k = it.name.toLowerCase(); if (shown[k] || !clogObtained[k] || !cnt[k]) return false; shown[k] = 1; return true; })
        .sort(function(a, b) { return cnt[a.name.toLowerCase()] - cnt[b.name.toLowerCase()]; }).slice(0, 5);
      if (items.length) rare = '<h4 class="ps-sub">Your rarest log items</h4><ul class="ps-rarest">' + items.map(function(it) {
        return '<li><span>' + pic(psItemIcon(it.name)) + _psEsc(it.name) + '</span><span class="ps-rare">' + psSharePct(cnt[it.name.toLowerCase()], d.logs) + ' have it</span></li>'; }).join('') + '</ul>';
    }
    el.innerHTML = '<p class="ps-note">Compared with ' + st.n + ' synced players who also have ' + psStageName(d, s) + '.</p><div class="ps-hist-gains">' + cmp + '</div>' +
      '<div class="ps-peer-cols"><div><h4 class="ps-sub">Most have done these, you haven\'t</h4>' +
      (todo.length ? '<ul class="ps-peer-list">' + todo.slice(0, 8).map(row).join('') + '</ul>' : '<p class="ps-hist-empty">Nothing: you\'ve done everything most players at your stage have.</p>') + '</div>' +
      '<div><h4 class="ps-sub">You\'re ahead on these</h4>' +
      (ahead.length ? '<ul class="ps-peer-list">' + ahead.slice(0, 8).map(row).join('') + '</ul>' : '<p class="ps-hist-empty">Nothing rare for your stage yet.</p>') + '</div></div>' + rare;
  });
}
// Opens an entry here if this page has the detail window, otherwise on the Progression page
function psOpenEntry(order) {
  if (document.getElementById('detail-overlay')) openDetail(order);
  else location.href = 'progression.html#entry-' + order;
}

// ============================================================
// SHARE CARDS (drawn on a canvas, saved as a PNG)
// ============================================================
function psDrawCard(c) {   // { kicker, title, stats: [[value, label]], lines: [], foot }
  var W = 1200, H = 630, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var x = cv.getContext('2d');
  var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1d1910'); g.addColorStop(1, '#0f0d08');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#8a6d2b'; x.lineWidth = 6; x.strokeRect(18, 18, W - 36, H - 36);
  x.strokeStyle = 'rgba(217,180,90,.35)'; x.lineWidth = 1.5; x.strokeRect(32, 32, W - 64, H - 64);
  var fit = function(t, max, size, fam, w) {
    do { x.font = w + ' ' + size + 'px ' + fam; size -= 2; } while (x.measureText(t).width > max && size > 14); };
  var serif = 'Cinzel, Georgia, serif', sans = '"Source Sans 3", Arial, sans-serif';
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#b9a675'; x.font = '600 26px ' + serif; x.fillText(c.kicker.toUpperCase(), 70, 100);
  x.fillStyle = '#e6c065'; fit(c.title, W - 140, 64, serif, '700'); x.fillText(c.title, 70, 172);
  var n = Math.min(4, c.stats.length), bw = (W - 140 - (n - 1) * 20) / n;
  c.stats.slice(0, 4).forEach(function(s, i) {
    var bx = 70 + i * (bw + 20);
    x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(bx, 210, bw, 124);
    x.fillStyle = '#f2e7c9'; fit(String(s[0]), bw - 36, 46, serif, '700'); x.fillText(String(s[0]), bx + 18, 272);
    x.fillStyle = '#b9a675'; fit(s[1], bw - 36, 22, sans, '400'); x.fillText(s[1], bx + 18, 312);
  });
  c.lines.slice(0, 4).forEach(function(l, i) {
    x.fillStyle = '#d9b45a'; x.beginPath(); x.arc(80, 382 + i * 38, 5, 0, 7); x.fill();
    x.fillStyle = '#e8e2d2'; fit(l, W - 190, 26, sans, '400'); x.fillText(l, 102, 391 + i * 38);
  });
  x.fillStyle = '#b9a675'; x.font = '600 22px ' + serif; x.fillText('progressscape.net', 70, H - 52);
  if (c.foot) { x.font = '400 20px ' + sans; x.textAlign = 'right'; x.fillText(c.foot, W - 70, H - 52); }
  return cv;
}
function psCardFile(cv, name) {
  return new Promise(function(res) { cv.toBlob(function(b) { res(new File([b], name.replace(/[^A-Za-z0-9 _-]/g, '') + '.png', { type: 'image/png' })); }, 'image/png'); });
}
async function psShareCard(card, fileName, btn) {   // card: what psDrawCard() takes, or a function that draws its own canvas
  try { if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load('700 40px Cinzel'), document.fonts.load('400 20px "Source Sans 3"')]); } catch (e) {}
  var f = await psCardFile(typeof card === 'function' ? card() : psDrawCard(card), fileName);
  psTrack('share_card');
  // phones: the share sheet. Computers: download.
  if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click();
  setTimeout(function() { URL.revokeObjectURL(a.href); }, 4000);
  if (btn) { var t = btn.textContent; btn.textContent = 'Saved'; setTimeout(function() { btn.textContent = t; }, 1800); }
}

// ============================================================
// TIER MOMENTS
// ============================================================
// Finishing the entry a tier ends on (Dragon Slayer I, TzTok-Jad, the quest cape...) gets a proper
// moment, once per player. Anything already done the first time we look is noted quietly.
var PS_TIER_SEEN = 'ps_tiers_seen';
function psTierName(t) { return t.label.replace(' Content', ''); }
function psTierEnds() {
  return TIERS.filter(function(t) { return t.endId != null; }).map(function(t, i) {
    var id = ironmanMode && t.ironEndId !== undefined ? t.ironEndId : t.endId;
    return { tier: t, id: id, next: TIERS[i + 1], name: (psEntry(id) || {}).name };
  });
}
function psCheckTiers() {
  var seen = null, reached = psTierEnds().filter(function(e) { return completedSet.has(e.id); });
  try { seen = JSON.parse(localStorage.getItem(PS_TIER_SEEN) || 'null'); } catch (e) {}
  var save = function(v) { try { localStorage.setItem(PS_TIER_SEEN, JSON.stringify(v)); } catch (e) {} };
  if (!seen) { if (completedSet.size) save(reached.map(function(e) { return e.id; })); return; }      // nothing done yet: wait, so a first lookup isn't celebrated
  var fresh = reached.filter(function(e) { return seen.indexOf(e.id) < 0; });
  if (!fresh.length) return;
  save(seen.concat(fresh.map(function(e) { return e.id; })));
  psCelebrate(fresh[fresh.length - 1]);
}
function psCelebrate(e) {
  if (document.querySelector('.ps-tier-moment')) return;
  var ranges = psTierRanges(), list = getActiveData();
  var inTier = list.filter(function(i) { return psInTier(i, e.tier, ranges); }), done = inTier.filter(function(i) { return completedSet.has(i.order); }).length;
  var all = SPINE_DATA.filter(function(i) { return psInMode(i) && completedSet.has(i.order); }).length;
  var who = psGetLastRsn(), endName = e.name.replace(/!$/, '');
  var card = { kicker: (who ? who + ' reached' : 'Reached'), title: psTierName(e.next), stats: [[endName, 'just finished'], [psQuestCount(completedSet).done, 'quests done'], [getTotalLevel().toLocaleString(), 'total level'], [all, 'entries done']],
    lines: [psTierName(e.tier) + ': ' + done + ' of ' + inTier.length + ' done'], foot: new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) };
  var o = document.createElement('div');
  o.className = 'planner-modal-overlay open ps-switch ps-tier-moment';
  var bits = ''; for (var i = 0; i < 26; i++) bits += '<i style="left:' + (i * 3.9) + '%;animation-delay:' + (i % 7) * 0.12 + 's"></i>';
  o.innerHTML = '<div class="ps-confetti" aria-hidden="true">' + bits + '</div><div class="planner-modal" role="dialog" aria-modal="true" aria-labelledby="ps-tm-t"><div class="planner-modal-body ps-tm">' +
    '<div class="ps-tm-k">' + _psEsc(endName) + ' done</div><div class="ps-tm-t" id="ps-tm-t">Welcome to ' + _psEsc(psTierName(e.next)) + '</div>' +
    '<p>' + _psEsc(psTierName(e.tier)) + ': ' + done + ' of ' + inTier.length + ' entries done' + (done < inTier.length ? '. The rest will still be there when you want them.' : '. Every single one.') + '</p>' +
    '<div class="ps-switch-btns"><button class="btn" data-a="close">Keep going</button><button class="btn btn-ghost" data-a="share">Save a card to share</button></div></div></div>';
  function close() { document.removeEventListener('keydown', key, true); o.remove(); }
  function key(ev) { if (ev.key === 'Escape') { ev.stopPropagation(); close(); } }
  o.addEventListener('click', function(ev) {
    if (ev.target === o || ev.target.dataset.a === 'close') return close();
    if (ev.target.dataset.a === 'share') psShareCard(card, 'ProgressScape ' + psTierName(e.next), ev.target);
  });
  document.addEventListener('keydown', key, true);
  document.body.appendChild(o);
  o.querySelector('[data-a="close"]').focus();
  psTrack('tier_moment', { tier: e.next.id });
}

// ============================================================
// MONTHLY RECAP (built from the saved history)
// ============================================================
function psRecapMonths(days, events) {
  var m = {};
  days.forEach(function(d) { m[d.day.slice(0, 7)] = 1; });
  events.forEach(function(e) { if (!e.baseline) m[new Date(e.at).toISOString().slice(0, 7)] = 1; });
  return Object.keys(m).sort().reverse();
}
function psRecap(rsn, days, events, month) {
  var inM = days.filter(function(d) { return d.day.slice(0, 7) === month; });
  var before = days.filter(function(d) { return d.day < month + '-01'; });
  var a = before[before.length - 1] || inM[0], b = inM[inM.length - 1];
  // a value can be missing on some days, so take the nearest day that has it
  var val = function(list, f, last) { var r = list.filter(function(d) { return d[f] != null; }); return r.length ? r[last ? r.length - 1 : 0][f] : null; };
  var gain = function(f) {
    var end = val(inM, f, true), start = val(before, f, true); if (start === null) start = val(inM, f, false);
    return end === null || start === null ? null : Math.max(0, end - start); };
  var xpDays = days.filter(function(d) { return d.xp && d.day <= (b ? b.day : ''); });
  var x1 = xpDays.filter(function(d) { return d.day.slice(0, 7) === month; }).pop(), x0 = xpDays.filter(function(d) { return d.day < month + '-01'; }).pop() || xpDays.filter(function(d) { return d.day.slice(0, 7) === month; })[0];
  var skills = [];
  if (x0 && x1 && x0 !== x1) Object.keys(x1.xp).forEach(function(k) { if (x0.xp[k] != null && x1.xp[k] > x0.xp[k]) skills.push([k, x1.xp[k] - x0.xp[k], psLevelFromXp(x0.xp[k]), psLevelFromXp(x1.xp[k])]); });
  skills.sort(function(p, q) { return q[1] - p[1]; });
  // only things we know happened this month
  var ev = events.filter(function(e) { return !e.baseline && new Date(e.at).toISOString().slice(0, 7) === month && (!e.since || new Date(e.since).toISOString().slice(0, 7) === month || Date.parse(e.at) - Date.parse(e.since) < 4 * 864e5); });
  var kind = function(k) { return ev.filter(function(e) { return e.kind === k; }).map(function(e) { return e.name; }); };
  var stats = [];
  var xp = gain('total_xp'); if (xp) stats.push(['+' + psFmtXp(xp), 'XP gained']);
  var lv = gain('total_level'); if (lv) stats.push(['+' + lv, 'levels']);
  [['quest', 'quest'], ['diary', 'diary tier'], ['clog', 'log item'], ['ca', 'combat task']].forEach(function(k) {
    var n = kind(k[0]).length; if (n) stats.push([n, k[1] + (n === 1 ? '' : 's')]); });
  var lines = [];
  var cut = function(a, n) { return a.length > n ? a.slice(0, n).join(', ') + ' and ' + (a.length - n) + ' more' : psNiceList(a); };
  if (kind('level').length) lines.push('New ' + cut(kind('level').map(function(n) { return n.replace('99 ', '') + ' 99'; }), 3));
  if (kind('kc').length) lines.push('Milestones: ' + cut(kind('kc').map(function(n) { return n.replace(/^(\d+) (.+)$/, '$1 $2 KC'); }), 3));
  if (skills.length) lines.push('Most trained: ' + skills.slice(0, 3).map(function(s) { return s[0] + ' (+' + psFmtXp(s[1]) + ')'; }).join(', '));
  if (kind('quest').length) lines.push('Quests: ' + cut(kind('quest'), 3));
  if (kind('diary').length) lines.push('Diaries: ' + cut(kind('diary').map(function(n) { return n.replace(/ Diary$/, ''); }), 3));
  if (kind('clog').length) lines.push('Log: ' + cut(kind('clog'), 3));
  var label = new Date(month + '-15T00:00:00Z').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  return { empty: !stats.length && !lines.length, card: { kicker: label + ' recap', title: rsn, stats: stats.slice(0, 4), lines: lines, foot: '' } };
}
// Front page: what changed in the last 7 days. Resolves to { label, stats, lines } or { msg }, or null if it couldn't load.
function psWeek(rsn) {
  var k = encodeURIComponent(psNameKey(rsn)), since = new Date(Date.now() - 7 * 864e5).toISOString();
  return Promise.all([
    psSupabaseList('player_daily?name_key=eq.' + k + '&select=day,xp,total_level,total_xp,quests,diaries,cas,clog&order=day.desc&limit=14'),
    psSupabaseList('progress_events?name_key=eq.' + k + '&select=*&at=gte.' + since + '&order=at.desc&limit=300')
  ]).then(function(r) { return r[0] ? psWeekSum(r[0].slice().reverse(), r[1] || [], Date.now()) : null; });
}
function psWeekSum(days, events, now) {
  var cut = new Date(now - 7 * 864e5).toISOString().slice(0, 10), nice = function(d) { return new Date(d + 'T12:00:00Z').toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
  var later = 'Your first week is being recorded. Check back after your next sync or lookup.';
  if (!days.length) return { msg: later };
  var last = days[days.length - 1];
  if (last.day < cut) return { msg: 'Nothing recorded in the last 7 days. Your last sync or lookup was ' + nice(last.day) + '.' };
  // each number on its own, using the nearest days that have it (same rule as Progress history)
  var span = function(f) {
    var has = days.filter(function(d) { return d[f] != null; }); if (has.length < 2) return null;
    var from = has[0], to = has[has.length - 1];
    has.forEach(function(d) { if (d.day <= cut) from = d; });
    return from === to || to.day < cut ? null : { from: from, to: to, n: to[f] - from[f] }; };
  var xp = span('total_xp'), lv = span('total_level');
  var wk = now - 7 * 864e5, ev = events.filter(function(e) { return !e.baseline && Date.parse(e.at) >= wk && (!e.since || Date.parse(e.since) >= wk - 864e5 || Date.parse(e.at) - Date.parse(e.since) < 4 * 864e5); });
  var kind = function(k) { return ev.filter(function(e) { return e.kind === k; }).map(function(e) { return e.name; }); };
  if (!xp && !lv && !ev.length && ['quests', 'diaries', 'cas', 'clog'].every(function(f) { return !span(f); })) return { msg: later };
  var stats = [], lines = [], from = xp || lv;
  if (xp && xp.n > 0) stats.push(['+' + psFmtXp(xp.n), 'XP']);
  if (lv && lv.n > 0) stats.push(['+' + lv.n, lv.n === 1 ? 'level' : 'levels']);
  [['quest', 'quest'], ['diary', 'diary tier'], ['clog', 'log item'], ['ca', 'combat task']].forEach(function(k) {
    var n = kind(k[0]).length; if (n) stats.push([n, k[1] + (n === 1 ? '' : 's')]); });
  var skills = [], sx = span('xp');
  if (sx) Object.keys(sx.to.xp).forEach(function(k) { var g = sx.to.xp[k] - sx.from.xp[k]; if (g > 0) skills.push([k, g]); });
  skills.sort(function(a, b) { return b[1] - a[1]; });
  var cutTo = function(a, n) { return a.length > n ? a.slice(0, n).join(', ') + ' and ' + (a.length - n) + ' more' : psNiceList(a); };
  if (skills.length) lines.push(['Most trained', skills.slice(0, 3).map(function(s) { return s[0] + ' +' + psFmtXp(s[1]); }).join(', ')]);
  if (kind('level').length) lines.push(['New 99', cutTo(kind('level').map(function(n) { return n.replace('99 ', ''); }), 3)]);
  if (kind('quest').length) lines.push(['Quests', cutTo(kind('quest'), 3)]);
  if (kind('diary').length) lines.push(['Diaries', cutTo(kind('diary').map(function(n) { return n.replace(/ Diary$/, ''); }), 3)]);
  if (kind('kc').length) lines.push(['KC', cutTo(kind('kc'), 3)]);
  if (kind('clog').length) lines.push(['Log', cutTo(kind('clog'), 3)]);
  // say so when the nearest saved day isn't a week ago
  var gap = from ? Math.round((Date.parse(cut) - Date.parse(from.from.day)) / 864e5) : 0;
  return { label: gap > 1 || gap < 0 ? 'Since ' + nice(from.from.day) : 'Your last 7 days', stats: stats, lines: lines, msg: stats.length || lines.length ? '' : 'No changes yet this week.' };
}
function psRecapHtml(elId, st) {
  var months = psRecapMonths(st.days, st.events);
  if (!months.length) return '';
  var m = st.recapMonth && months.indexOf(st.recapMonth) >= 0 ? st.recapMonth : months[0], r = psRecap(st.rsn, st.days, st.events, m);
  var opts = months.map(function(x) { return '<option value="' + x + '"' + (x === m ? ' selected' : '') + '>' + new Date(x + '-15T00:00:00Z').toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) + '</option>'; }).join('');
  return '<div class="ps-recap"><div class="ps-recap-h"><span class="ps-hist-sub">Monthly recap</span><select aria-label="Month" onchange="psHistSet(\'' + elId + '\',\'recapMonth\',this.value)">' + opts + '</select>' +
    (r.empty ? '' : '<button class="btn btn-ghost" onclick="psRecapShare(\'' + elId + '\',this)">Save card</button>') + '</div>' +
    (r.empty ? '<p class="ps-hist-empty">Nothing recorded for this month yet.</p>' :
      '<div class="ps-hist-gains">' + r.card.stats.map(function(s) { return '<div class="ps-hist-gain"><div class="ps-hist-gain-l">' + _psEsc(s[1]) + '</div><div class="ps-hist-gain-v">' + _psEsc(String(s[0])) + '</div></div>'; }).join('') + '</div>' +
      '<ul class="ps-recap-l">' + r.card.lines.map(function(l) { return '<li>' + _psEsc(l) + '</li>'; }).join('') + '</ul>') + '</div>';
}
function psRecapShare(elId, btn) {
  var st = _psHist[elId]; if (!st) return;
  var months = psRecapMonths(st.days, st.events), m = st.recapMonth || months[0];
  psShareCard(psRecap(st.rsn, st.days, st.events, m).card, st.rsn + ' ' + m + ' recap', btn);
}

// ============================================================
// OTHER PLAYERS (used by group.js and compare.js)
// ============================================================
// Boss entries the hiscores have no kill count for, so "nobody has kills" would be a guess
var PS_NO_KC = ['Barbarian Assault', 'Demonic gorillas', 'Tormented Demon', 'Demonic Brutus', 'Tombs of Amascut (500+ Raid level)', "Yama's Contracts", 'Awakened Desert Treasure II Bosses', 'Grandmaster Combat Achievements'];
// One player's state, worked out the same way as your own but without touching your saved progress
async function psLoadMember(rsn) {
  var got = await Promise.all([fetchHiscoresForCompare(rsn).catch(function() { return null; }), fetchPluginData(rsn)]);
  var hs = got[0], pl = got[1];
  if (!hs && !pl) return { rsn: rsn, error: 'Not found' };
  var m = { rsn: rsn, plugin: !!pl, stats: (hs && hs.stats) || {}, kc: (hs && hs.kc) || {}, xp: Object.assign({}, hs && hs.xp), done: new Set(), clog: {}, qp: 0 };
  if (pl) {
    if (pl.xp) Object.keys(pl.xp).forEach(function(k) { var lv = psLevelFromXp(pl.xp[k]), key = k.toLowerCase(); m.stats[key] = Math.max(m.stats[key] || 1, lv); m.xp[key] = Math.max(m.xp[key] || 0, pl.xp[k]); });
    var kc = psKcFromNames(pl.kc); Object.keys(kc).forEach(function(k) { m.kc[k] = Math.max(m.kc[k] || 0, kc[k]); });
    psPluginDone(pl).forEach(function(o) { m.done.add(o); });
    if (pl.clog && typeof CLOG_DATA !== 'undefined') {
      var names = []; Object.keys(pl.clog).forEach(function(c) { if (c !== 'ids' && Array.isArray(pl.clog[c])) names = names.concat(pl.clog[c]); });
      m.clog = psClogMatch(names, pl.clog.ids);
    }
  }
  m.hasStats = Object.keys(m.stats).length > 0;
  m.cb = cmpCombatLevel(m.stats); m.total = cmpTotalLevel(m.stats);
  SPINE_DATA.forEach(function(e) {
    if (e.type === 'Boss' && m.kc[e.order] > 0) m.done.add(e.order);
    if (m.done.has(e.order) && e.qp > 0) m.qp += e.qp;
  });
  return m;
}
// ============================================================
// CATCH UP (welcome-back.html)
// ============================================================
var _psWb = { from: '', hideDone: false };
function psWbInit() {
  var y = new Date().getFullYear(), sel = document.getElementById('wb-year'), mon = document.getElementById('wb-month'), h = '';
  for (var i = y; i >= 2013; i--) h += '<option>' + i + '</option>';
  sel.innerHTML = h;
  mon.innerHTML = Array.from({ length: 12 }, function(_, i) { return '<option value="' + String(i + 1).padStart(2, '0') + '">' + new Date(Date.UTC(2020, i, 15)).toLocaleDateString(undefined, { month: 'long' }) + '</option>'; }).join('');
  var q = new URLSearchParams(location.search).get('from');
  if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(q || '')) { q = psWbMonth(12); }
  document.querySelectorAll('.wb-ago').forEach(function(c) { c.dataset.from = psWbMonth(+c.dataset.months); c.onclick = function() { psWbSet(c.dataset.from); }; });
  psWbSet(q);
  document.addEventListener('ps:data', psWbDraw);      // a lookup or the Ironman switch changes what's ready
}
function psWbMonth(ago) { var d = new Date(); d = new Date(Date.UTC(d.getFullYear(), d.getMonth() - ago, 1)); return d.toISOString().slice(0, 7); }
function psWbPick() { psWbSet(document.getElementById('wb-year').value + '-' + document.getElementById('wb-month').value); }
function psWbSet(from) {
  _psWb.from = from;
  document.getElementById('wb-year').value = from.slice(0, 4); document.getElementById('wb-month').value = from.slice(5);
  try { history.replaceState(null, '', location.pathname + '?from=' + from); } catch (e) {}
  psWbDraw();
}
function psWbDraw() {
  var out = document.getElementById('wb-out'), me = psMe(), pos = {}, from = _psWb.from + '-01';
  getActiveData().forEach(function(e) { pos[e.order] = e._pos; });
  var items = SPINE_DATA.filter(function(e) { return pos[e.order] && RELEASE_DATA[e.order] >= from; })
    .map(function(e) { return { e: e, d: RELEASE_DATA[e.order], done: completedSet.has(e.order), ready: me.hasStats ? psReady(e, me) : null }; });
  var q = items.filter(function(x) { return x.e.type !== 'Boss'; }).length, b = items.length - q, done = items.filter(function(x) { return x.done; }).length;
  var since = new Date(_psWb.from + '-15T00:00:00Z').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  document.querySelectorAll('.wb-ago').forEach(function(c) { var on = c.dataset.from === _psWb.from; c.classList.toggle('active', on); c.setAttribute('aria-pressed', on); });
  if (!items.length) { out.innerHTML = '<p class="hm-muted">No new quests or bosses in the list since ' + since + '.</p>'; return; }
  var can = items.filter(function(x) { return x.ready && !x.done; }).sort(function(a, c) { return pos[a.e.order] - pos[c.e.order]; });
  var link = function(x) { return 'progression.html#entry-' + x.e.order; };
  var line = function(x) {
    var s = x.done ? '<span class="ps-up">✓ Done</span>' : x.ready ? '<span class="ps-up">Ready now</span>' : x.ready === false ? '<span class="ps-dn">Not yet</span>' : '';
    return '<li><a href="' + link(x) + '"><span><b>' + _psEsc(x.e.name) + '</b><small>' + _psEsc(x.e.type) + ' · #' + pos[x.e.order] + ' in your list</small></span>' + s + '</a></li>'; };
  var byMonth = {}, order = [];
  items.filter(function(x) { return !_psWb.hideDone || !x.done; }).sort(function(a, c) { return a.d < c.d ? 1 : a.d > c.d ? -1 : pos[a.e.order] - pos[c.e.order]; }).forEach(function(x) {
    var k = x.d.slice(0, 7); if (!byMonth[k]) { byMonth[k] = []; order.push(k); } byMonth[k].push(x); });
  var stat = function(n, l) { return '<div><b>' + n + '</b><small>' + l + '</small></div>'; }, first = can[0];
  out.innerHTML = '<div class="hm-stats">' + stat(q, q === 1 ? 'new quest' : 'new quests') + stat(b, b === 1 ? 'new boss' : 'new bosses') + (me.hasStats ? stat(can.length, 'ready for you now') : '') + (done ? stat(done, 'already done') : '') + '</div>' +
    (!me.hasStats ? '<div class="hm-card hm-next"><h2>See which ones you can do</h2><p>Look yourself up and each one will say if you meet the requirements.</p><div class="hm-btns"><button type="button" class="hm-btn" onclick="psOpenLookup()">Look up player</button></div></div>'
      : first ? '<div class="hm-grid hm-grid-even"><section class="hm-card hm-next"><div class="hm-k">Start with this one</div><h2>' + _psEsc(first.e.name) + '</h2><p>' + _psEsc(first.e.type) + (first.e.location ? ' in ' + _psEsc(first.e.location) : '') + '. You meet every requirement.</p><div class="hm-btns"><a class="hm-btn" href="' + link(first) + '">Details</a></div></section>' +
        (can.length > 1 ? '<section><h2 class="hm-h">Then these</h2><ul class="wb-rows">' + can.slice(1, 5).map(line).join('') + '</ul></section>' : '') + '</div>' : '') +
    '<section class="hm-sec"><div class="hm-hrow"><h2 class="hm-h">Everything added since ' + since + '</h2><label class="wb-hide"><input type="checkbox"' + (_psWb.hideDone ? ' checked' : '') + ' onchange="_psWb.hideDone=this.checked;psWbDraw()"> Hide what I\'ve done</label></div>' +
    '<div class="wb-months">' + order.map(function(k) { return '<div class="wb-month"><h3>' + new Date(k + '-15T00:00:00Z').toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) + '</h3><ul class="wb-rows">' + byMonth[k].map(line).join('') + '</ul></div>'; }).join('') + '</div></section>' +
    '<p class="hm-muted">Covers quests, miniquests and bosses. Release dates from the OSRS Wiki.</p>';
}
// Progression page: tells a returning visitor when the list itself has grown
function psNewEntriesNote() {
  var el = document.getElementById('ps-new-note'); if (!el) return;
  var max = Math.max.apply(null, SPINE_DATA.map(function(e) { return e.order; })), seen = 0;
  try { seen = +localStorage.getItem('ps_seen_entry') || 0; } catch (e) {}
  // first visit after this feature arrived: people with saved progress last saw entry 489
  if (!seen) seen = completedSet.size ? 489 : max;
  var fresh = SPINE_DATA.filter(function(e) { return e.order > seen && psInMode(e); });
  var close = function() { try { localStorage.setItem('ps_seen_entry', String(max)); } catch (e) {} };
  if (!fresh.length) { close(); return; }
  el.innerHTML = '<div class="ps-new"><span><strong>' + psPlural(fresh.length, 'new entry', 'new entries') + ' since you were last here:</strong> ' +
    fresh.slice(0, 6).map(function(e) { return '<button class="ps-link" onclick="openDetail(' + e.order + ')">' + _psEsc(e.name) + '</button>'; }).join(', ') + (fresh.length > 6 ? ' and more' : '') +
    '. <a href="welcome-back.html">Been away longer?</a></span><button class="ps-new-x" aria-label="Dismiss">✕</button></div>';
  el.querySelector('.ps-new-x').onclick = function() { close(); el.innerHTML = ''; };
}

// ============================================================
// HOOKS
// ============================================================
// shared.js calls this whenever progress, levels or the list change (guarded, so pages work without this file)
function psInsightsRefresh() {
  clearTimeout(psInsightsRefresh._t);
  psInsightsRefresh._t = setTimeout(function() {
    psRenderUnlocks(); updateTierFloat(); psRareRows(); psRenderPeers(); psCheckTiers();
  }, 60);
}
(function() {
  function start() {
    psInsightsRefresh(); psNewEntriesNote();
    var m = location.hash.match(/^#entry-(\d+)$/);
    if (m && document.getElementById('detail-overlay') && psEntry(+m[1])) openDetail(+m[1]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function() { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
