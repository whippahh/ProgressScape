// ============================================================
// insights.js — ProgressScape
// Biggest unlocks · Players like you · rarity · tier moments · share cards · monthly recap ·
// Group view · Welcome back. Loads after shared.js and uses its state and helpers.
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
  String(item.questPrereqs || '').split(';').forEach(function(p) {
    var e = psByName()[p.trim().toLowerCase()];
    if (e && !who.done.has(e.order)) out.quests.push(e);
  });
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
    var row = function(x) {
      return '<li><button class="ps-peer" onclick="psOpenEntry(' + x[1].order + ')"><span class="ps-peer-n">' + _psEsc(x[1].name) + '</span><span class="ps-peer-bar"><i style="width:' +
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
        return '<li><span>' + _psEsc(it.name) + '</span><span class="ps-rare">' + psSharePct(cnt[it.name.toLowerCase()], d.logs) + ' have it</span></li>'; }).join('') + '</ul>';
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
async function psShareCard(card, fileName, btn) {
  try { if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load('700 40px Cinzel'), document.fonts.load('400 20px "Source Sans 3"')]); } catch (e) {}
  var f = await psCardFile(psDrawCard(card), fileName);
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
  if (!seen) { save(reached.map(function(e) { return e.id; })); return; }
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
// GROUP VIEW (group.html)
// ============================================================
var PS_GROUP_KEY = 'ps_group', PS_GROUP_MAX = 5;
// Boss entries the hiscores have no kill count for, so "nobody has kills" would be a guess
var PS_NO_KC = ['Barbarian Assault', 'Demonic gorillas', 'Tormented Demon', 'Demonic Brutus', 'Tombs of Amascut (500+ Raid level)', "Yama's Contracts", 'Awakened Desert Treasure II Bosses', 'Grandmaster Combat Achievements'];
var _psGroup = { members: [], filter: 'some', type: 'all' };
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
function psGroupNames() {
  var q = new URLSearchParams(location.search).get('names');
  if (q === null) { try { q = localStorage.getItem(PS_GROUP_KEY); } catch (e) {} }
  if (!q) q = psGetLastRsn();
  var seen = {};
  return String(q || '').split(',').map(function(s) { return s.trim(); }).filter(function(s) {
    var k = psNameKey(s); if (!/^[A-Za-z0-9 _-]{1,12}$/.test(s) || seen[k]) return false; seen[k] = 1; return true; }).slice(0, PS_GROUP_MAX);
}
function psGroupInit() {
  var names = psGroupNames(), box = document.getElementById('pg-inputs');
  box.innerHTML = Array.from({ length: PS_GROUP_MAX }, function(_, i) {
    return '<input type="text" maxlength="12" aria-label="Player ' + (i + 1) + '" placeholder="Player ' + (i + 1) + '" value="' + _psEsc(names[i] || '') + '" onkeydown="if(event.key===\'Enter\')psGroupLoad()">'; }).join('');
  if (names.length > 1) psGroupLoad();
}
async function psGroupLoad() {
  var seen = {}, names = [].map.call(document.querySelectorAll('#pg-inputs input'), function(i) { return i.value.trim(); })
    .filter(function(s) { var k = psNameKey(s); if (!s || seen[k]) return false; seen[k] = 1; return true; });
  var out = document.getElementById('pg-out');
  if (names.length < 2) { out.innerHTML = '<p class="ps-hist-empty">Add at least two players.</p>'; return; }
  var bad = names.filter(function(s) { return !/^[A-Za-z0-9 _-]{1,12}$/.test(s); });
  if (bad.length) { out.innerHTML = '<p class="ps-hist-empty">' + _psEsc(bad[0]) + ' isn\'t a valid OSRS name.</p>'; return; }
  try { localStorage.setItem(PS_GROUP_KEY, names.join(',')); } catch (e) {}
  try { history.replaceState(null, '', location.pathname + '?names=' + names.map(encodeURIComponent).join(',')); } catch (e) {}
  out.innerHTML = '<p class="ps-hist-empty">Loading ' + names.length + ' players…</p>';
  var token = psGroupLoad._t = (psGroupLoad._t || 0) + 1;
  var ms = await Promise.all(names.map(psLoadMember));
  if (token !== psGroupLoad._t) return;       // a newer load has started
  _psGroup.members = ms;
  psTrack('group_view', { size: names.length });
  psGroupDraw();
}
function psGroupSet(k, v) { if (k !== 'more') _psGroup.more = false; _psGroup[k] = v; psGroupDraw(); }
function psGroupDraw() {
  var out = document.getElementById('pg-out'), all = _psGroup.members, ms = all.filter(function(m) { return !m.error; });
  var errs = all.filter(function(m) { return m.error; });
  var warn = (errs.length ? '<p class="ps-warn">Couldn\'t find ' + _psEsc(psNiceList(errs.map(function(m) { return m.rsn; }))) + '.</p>' : '');
  if (ms.length < 2) { out.innerHTML = warn + '<p class="ps-hist-empty">At least two players need to load.</p>'; return; }
  var noPl = ms.filter(function(m) { return !m.plugin; });
  if (noPl.length) warn += '<p class="ps-warn">' + _psEsc(psNiceList(noPl.map(function(m) { return m.rsn; }))) + (noPl.length === 1 ? ' hasn\'t' : ' haven\'t') +
    ' synced with the plugin, so only levels and boss kills are known. Quests and diaries show as "?".</p>';
  var list = [], seen = {};
  getActiveData().forEach(function(e) { if (!seen[e.order] && PS_NO_KC.indexOf(e.name) < 0) { seen[e.order] = 1; list.push(e); } });
  var synced = function(e) { return e.type === 'Quest' || e.type === 'Miniquest' || e.type === 'Diary' || e.type === 'Boss'; };   // things that can be known
  var bosses = list.filter(function(e) { return e.type === 'Boss'; });
  // member cards
  var count = function(m, t) { return list.filter(function(e) { return t.indexOf(e.type) >= 0 && m.done.has(e.order); }).length; };
  var logAll = {}; ms.forEach(function(m) { Object.keys(m.clog).forEach(function(k) { logAll[k] = 1; }); });
  var cards = ms.map(function(m, i) {
    var L = Object.keys(m.clog).length;
    return '<div class="pg-card" style="border-top-color:' + CMP_COLORS[i % CMP_COLORS.length] + '"><div class="pg-card-n">' + _psEsc(m.rsn) + '</div>' +
      [['Total level', m.total.toLocaleString()], ['Combat', m.cb], ['Quests', m.plugin ? psQuestCount(m.done).done : '?'], ['Diary tiers', m.plugin ? count(m, ['Diary']) : '?'], ['Bosses', count(m, ['Boss'])], ['Log items', L || '?']]
        .map(function(r) { return '<div class="cmp-stat-row"><span>' + r[0] + '</span><span class="val">' + r[1] + '</span></div>'; }).join('') + '</div>'; }).join('');
  // bosses: unknown quests are treated as "can't tell", so only plugin users count as ready when quests matter
  var ready = [], held = [];
  bosses.forEach(function(e) {
    var st = ms.map(function(m) {
      var x = psMissing(e, m), q = x.quests.length;
      if (q && !m.plugin) return { m: m, ok: false, unknown: true, x: x };
      return { m: m, ok: m.done.has(e.order) || (!x.skills.length && !q && !x.other), x: x }; });
    var no = st.filter(function(s) { return !s.ok; });
    var fresh = ms.filter(function(m) { return !m.done.has(e.order); });
    if (!no.length) { if (fresh.length) ready.push({ e: e, fresh: fresh }); }
    else if (no.length === 1 && !no[0].unknown) held.push({ e: e, s: no[0] });
  });
  ready.sort(function(a, b) { return b.fresh.length - a.fresh.length || b.e._pos - a.e._pos; });   // new for most people first, then the biggest
  var need = function(x) {
    var a = x.skills.map(function(s) { return s.name + ' ' + s.need + ' (has ' + s.have + ')'; }).concat(x.quests.slice(0, 2).map(function(q) { return q.name; }));
    if (x.quests.length > 2) a.push('+' + (x.quests.length - 2) + ' quests'); if (x.other) a.push('combat, total level or quest points'); return a.join(', '); };
  var effort = function(h) { return h.s.x.quests.length * 2 + h.s.x.other * 2 + h.s.x.skills.reduce(function(a, s) { return a + Math.max(0, PS_XP_TABLE[s.need - 1] - PS_XP_TABLE[s.have - 1]) / 1e5; }, 0); };
  held.sort(function(a, b) { return effort(a) - effort(b); });
  var tonight = ready.length ? '<ul class="pg-list">' + ready.slice(0, 8).map(function(r) {
    var w = r.fresh.length === ms.length ? 'Nobody has kills yet' : 'New for ' + _psEsc(psNiceList(r.fresh.map(function(m) { return m.rsn; })));
    return '<li><button class="ps-link" onclick="psOpenEntry(' + r.e.order + ')">' + _psEsc(r.e.name) + '</button><span>' + w + '</span></li>'; }).join('') + '</ul>'
    : '<p class="ps-hist-empty">Nothing new that everyone meets the requirements for.</p>';
  var close = held.length ? '<ul class="pg-list">' + held.slice(0, 8).map(function(h) {
    return '<li><button class="ps-link" onclick="psOpenEntry(' + h.e.order + ')">' + _psEsc(h.e.name) + '</button><span><strong>' + _psEsc(h.s.m.rsn) + '</strong> needs ' + _psEsc(need(h.s.x)) + '</span></li>'; }).join('') + '</ul>'
    : '<p class="ps-hist-empty">No boss is waiting on just one person.</p>';
  // table
  var F = { all: 'Everything', none: 'Nobody has', some: 'Some have', every: 'Everyone has' }, T = { all: 'All types', Quest: 'Quests', Diary: 'Diaries', Boss: 'Bosses' };
  var rows = list.filter(function(e) {
    if (!synced(e)) return false;
    if (_psGroup.type !== 'all' && e.type !== _psGroup.type && !(_psGroup.type === 'Quest' && e.type === 'Miniquest')) return false;
    var known = e.type === 'Boss' ? ms : ms.filter(function(m) { return m.plugin; }), n = known.filter(function(m) { return m.done.has(e.order); }).length;
    return _psGroup.filter === 'all' || (_psGroup.filter === 'none' && n === 0) || (_psGroup.filter === 'every' && n === known.length && n > 0) || (_psGroup.filter === 'some' && n > 0 && n < known.length); });
  var lim = _psGroup.more ? rows.length : 60;
  var chips = function(o, k) { return Object.keys(o).map(function(x) { return '<button class="chip' + (_psGroup[k] === x ? ' active' : '') + '" onclick="psGroupSet(\'' + k + '\',\'' + x + '\')">' + o[x] + '</button>'; }).join(''); };
  out.innerHTML = warn + '<div class="pg-cards">' + cards + '</div>' +
    (Object.keys(logAll).length ? '<p class="ps-note">Between you: ' + psPlural(Object.keys(logAll).length, 'different collection log item') + '.</p>' : '') +
    '<div class="ps-peer-cols"><div class="ps-panel"><h3 class="ps-panel-title">You can all do these</h3><p class="ps-note">Everyone meets the requirements, and it\'s new for someone.</p>' + tonight + '</div>' +
    '<div class="ps-panel"><h3 class="ps-panel-title">Waiting on one person</h3><p class="ps-note">Closest first.</p>' + close + '</div></div>' +
    '<div class="ps-panel"><h3 class="ps-panel-title">Who has what</h3><div class="pg-chips">' + chips(F, 'filter') + '</div><div class="pg-chips">' + chips(T, 'type') + '</div>' +
    (rows.length ? '<div class="pg-scroll"><table class="pg-table"><thead><tr><th scope="col">Entry</th>' + ms.map(function(m) { return '<th scope="col">' + _psEsc(m.rsn) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.slice(0, lim).map(function(e) { return '<tr><th scope="row"><button class="ps-link" onclick="psOpenEntry(' + e.order + ')">' + _psEsc(e.name) + '</button></th>' + ms.map(function(m) {
        var d = m.done.has(e.order), u = !m.plugin && e.type !== 'Boss';
        return '<td class="' + (d ? 'y' : u ? 'u' : 'n') + '">' + (d ? '✓<span class="ps-sr">done</span>' : u ? '?<span class="ps-sr">not known</span>' : '–<span class="ps-sr">not done</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      (rows.length > lim ? '<button class="btn btn-ghost" onclick="psGroupSet(\'more\',true)">Show all ' + rows.length + '</button>' : '')
      : '<p class="ps-hist-empty">Nothing matches.</p>') + '</div>' +
    '<p class="ps-hist-note">Boss kills come from the hiscores, which only list a player after a minimum number of kills.</p>';
}

// ============================================================
// WELCOME BACK (welcome-back.html)
// ============================================================
var _psWb = { from: '', hideDone: false };
function psWbInit() {
  var y = new Date().getFullYear(), sel = document.getElementById('wb-year'), mon = document.getElementById('wb-month'), h = '';
  for (var i = y; i >= 2013; i--) h += '<option>' + i + '</option>';
  sel.innerHTML = h;
  mon.innerHTML = Array.from({ length: 12 }, function(_, i) { return '<option value="' + String(i + 1).padStart(2, '0') + '">' + new Date(Date.UTC(2020, i, 15)).toLocaleDateString(undefined, { month: 'long' }) + '</option>'; }).join('');
  var q = new URLSearchParams(location.search).get('from');
  if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(q || '')) { var d = new Date(); d.setFullYear(d.getFullYear() - 1); q = d.toISOString().slice(0, 7); }
  psWbSet(q);
}
function psWbAgo(months) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - months); psWbSet(d.toISOString().slice(0, 7)); }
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
  var q = items.filter(function(x) { return x.e.type !== 'Boss'; }).length, b = items.length - q;
  var since = new Date(_psWb.from + '-15T00:00:00Z').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  if (!items.length) { out.innerHTML = '<p class="ps-hist-empty">No new quests or bosses in the list since ' + since + '.</p>'; return; }
  var can = items.filter(function(x) { return x.ready && !x.done; }).sort(function(a, c) { return pos[a.e.order] - pos[c.e.order]; });
  var line = function(x) {
    var s = x.done ? '<span class="ps-up">✓ Done</span>' : x.ready ? '<span class="ps-up">Ready now</span>' : x.ready === false ? '<span class="ps-dn">Not yet</span>' : '';
    return '<li><span class="wb-t">' + _psEsc(x.e.type) + '</span><button class="ps-link" onclick="psOpenEntry(' + x.e.order + ')">' + _psEsc(x.e.name) + '</button><span class="wb-p">#' + pos[x.e.order] + ' in your list</span>' + s + '</li>'; };
  var byMonth = {}, order = [];
  items.filter(function(x) { return !_psWb.hideDone || !x.done; }).sort(function(a, c) { return a.d < c.d ? 1 : a.d > c.d ? -1 : pos[a.e.order] - pos[c.e.order]; }).forEach(function(x) {
    var k = x.d.slice(0, 7); if (!byMonth[k]) { byMonth[k] = []; order.push(k); } byMonth[k].push(x); });
  out.innerHTML = '<div class="ps-hist-gains"><div class="ps-hist-gain"><div class="ps-hist-gain-l">New quests</div><div class="ps-hist-gain-v">' + q + '</div></div><div class="ps-hist-gain"><div class="ps-hist-gain-l">New bosses</div><div class="ps-hist-gain-v">' + b + '</div></div>' +
    (me.hasStats ? '<div class="ps-hist-gain"><div class="ps-hist-gain-l">Ready for you now</div><div class="ps-hist-gain-v">' + can.length + '</div></div>' : '') + '</div>' +
    (me.hasStats ? (can.length ? '<div class="ps-panel"><h3 class="ps-panel-title">Start with these</h3><p class="ps-note">New since ' + since + ', you meet the requirements, in the order they come in your list.</p><ul class="wb-list">' + can.slice(0, 5).map(line).join('') + '</ul></div>' : '')
      : '<p class="ps-warn">Look up your username on <a href="stats.html">My Stats</a> first to see which of these you can do now.</p>') +
    '<div class="ps-panel"><h3 class="ps-panel-title">Everything added since ' + since + '</h3><label class="wb-hide"><input type="checkbox"' + (_psWb.hideDone ? ' checked' : '') + ' onchange="_psWb.hideDone=this.checked;psWbDraw()"> Hide what I\'ve done</label>' +
    order.map(function(k) { return '<div class="ps-hist-day"><div class="ps-hist-date">' + new Date(k + '-15T00:00:00Z').toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) + '</div><ul class="wb-list">' + byMonth[k].map(line).join('') + '</ul></div>'; }).join('') + '</div>' +
    '<p class="ps-hist-note">Covers quests, miniquests and bosses. Release dates from the OSRS Wiki.</p>';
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
