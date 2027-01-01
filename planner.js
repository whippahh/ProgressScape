// ============================================================
// planner.js — ProgressScape
// The Custom Path page. Loads after shared.js, which holds the saved path, + Path and share/import.
// ============================================================
// Training steps are worked out from your levels each time, never stored, so they update themselves.
var cpView = 'status', cpSkip = 0, cpDoneOpen = false;
var CP_POPULAR = ['Barrows Gloves', 'Dragon Slayer II', 'Fire Cape', 'Song of the Elves', 'Desert Treasure II - The Fallen Empire', 'Quest point cape!'];
var cpSk = {}; SKILLS.forEach(function(s) { cpSk[s.name.toLowerCase()] = s; });
function cpQuest(n) { return typeof QUEST_DATA !== 'undefined' ? QUEST_DATA[n] : null; }   // null if the wiki data didn't load
function $cp(id) { return document.getElementById(id); }
function cpN(n) { return n.toLocaleString('en-AU'); }
function cpS(n, w) { return cpN(n) + ' ' + w + (n === 1 ? '' : 's'); }
var CP_XP = [0, 0]; (function() { for (var l = 1, p = 0; l < 99; l++) { p += Math.floor(l + 300 * Math.pow(2, l / 7)); CP_XP[l + 1] = Math.floor(p / 4); } })();
function cpLvl(xp) { var l = 1; while (l < 99 && CP_XP[l + 1] <= xp) l++; return l; }
// XP you have, plus what quests ticked here have given you since your levels were last looked up
var cpPend = {};
function cpXp(k) { return Math.max(playerXP[k] || 0, CP_XP[Math.min(99, playerStats[k] || 1)]) + (cpPend[k] || 0); }
function cpLv(k) { return Math.max(playerStats[k] || 1, cpLvl(cpXp(k))); }
// Changes whenever fresh levels arrive, which already count the quest's XP
function cpSig() { var x = {}; try { x = JSON.parse(localStorage.getItem('osrs_spine_xp')) || {}; } catch (e) {} return (x.ts || 0) + '|' + getTotalLevel(); }
function cpPendLoad() {
  var m = cpMeta() || {}; cpPend = {};
  if (m.xp && m.xpSig === cpSig()) Object.keys(m.xp).forEach(function(o) { Object.keys(m.xp[o]).forEach(function(k) { if (cpSk[k]) cpPend[k] = (cpPend[k] || 0) + (Number(m.xp[o][k]) || 0); }); });
}
function cpPendSet(item, on) {
  var m = cpMeta() || {}, xp = m.xp && m.xpSig === cpSig() ? m.xp : {}, got = {};
  cpReward(item).forEach(function(x) { var k = x.skill.toLowerCase(); got[k] = (got[k] || 0) + x.xp; });
  delete xp[item.spineOrder];
  if (on && Object.keys(got).length) xp[item.spineOrder] = got;
  planMetaSave({ xp: xp, xpSig: cpSig() });
}

// ── What each step needs ──
var cpReqMemo = {};
function cpReqs(item) {
  var key = item.spineOrder || item.id + '|' + item.skillReqs;   // log items, combat tasks and kill goals need what their boss needs
  if (cpReqMemo[key]) return cpReqMemo[key];
  var e = cpSelf(item), r = { skills: [], qp: 0, combat: 0, total: 0, entries: [], other: [], before: null };
  parseSkillReqs(e ? e.skillReqs : item.skillReqs).forEach(function(q) {
    var k = q.skill.toLowerCase();
    if (q.isQP) r.qp = Math.max(r.qp, q.level);
    else if (k === 'combat') r.combat = Math.max(r.combat, q.level);
    else if (k === 'total level') r.total = Math.max(r.total, q.level);
    else if (/^all \d+ skills/.test(k)) Object.keys(cpSk).forEach(function(s) { r.skills.push({ k: s, need: q.level }); });
    else if (cpSk[k]) r.skills.push({ k: k, need: q.level });
  });
  if (e) { var p = psPrereqs(e); r.entries = p.entries; if (item.spineOrder) { r.other = p.other; r.before = planTierBefore(e); } }
  return cpReqMemo[key] = r;
}
function cpEntry(o) { if (!cpEntry._m) { cpEntry._m = {}; SPINE_DATA.forEach(function(d) { cpEntry._m[d.order] = d; }); } return cpEntry._m[o]; }
function cpSelf(item) { return item.spineOrder ? cpEntry(item.spineOrder) : planSource(item); }
function cpMissing(item) {
  var self = cpSelf(item), r = cpReqs(item), out = { skills: r.skills.filter(function(s) { return cpLv(s.k) < s.need; }),
    entries: r.entries.filter(function(e) { return !(self && psPrereqMetFor(self, e)); }), totals: [] };
  if (playerQP < r.qp) out.totals.push(['quest points', playerQP, r.qp]);
  if (getCombatLevel() < r.combat) out.totals.push(['combat', getCombatLevel(), r.combat]);
  if (getTotalLevel() < r.total) out.totals.push(['total level', getTotalLevel(), r.total]);
  out.n = out.skills.length + out.entries.length + out.totals.length;
  return out;
}
function cpReward(item) {
  var q = item.spineOrder && cpQuest(item.name);
  return q ? (q.xp || []).filter(function(x) { return cpSk[String(x.skill).toLowerCase()] && x.xp > 0; }) : [];
}
function cpOpen() { return planItems.filter(function(i) { return !i.done && i.itemType !== 'note'; }); }

// Walk the path in order: put each bit of training right before the step that needs it, counting
// the XP that quests on the way hand out.
function cpWalk(items) {
  var xp = {}, qp = playerQP, tot = {}, out = [], need = {}, spent = {};
  Object.keys(cpSk).forEach(function(k) { xp[k] = cpXp(k); });
  items.forEach(function(i) {
    if (i.itemType !== 'note' && !i.done) {
      var r = cpReqs(i);
      r.skills.forEach(function(s) {
        need[s.k] = Math.max(need[s.k] || 0, s.need);
        var gap = CP_XP[s.need] - xp[s.k];
        if (gap <= 0) return;
        out.push({ train: s.k, from: cpLvl(xp[s.k]), to: s.need, xp: gap, forName: i.name });
        spent[s.k] = (spent[s.k] || 0) + gap; xp[s.k] = CP_XP[s.need];
      });
      [['combat level', getCombatLevel(), r.combat], ['total level', getTotalLevel(), r.total], ['quest points', qp, r.qp]].forEach(function(t) {
        if (t[1] >= t[2] || (tot[t[0]] || 0) >= t[2]) return;
        tot[t[0]] = t[2]; out.push({ total: t[0], from: t[1], to: t[2], forName: i.name });
      });
      if (i.spineOrder) qp = Math.max(qp, r.qp) + ((cpEntry(i.spineOrder) || {}).qp || 0);
      cpReward(i).forEach(function(x) { xp[x.skill.toLowerCase()] += x.xp; });
    }
    out.push({ item: i });
  });
  var saved = {}, all = 0;
  Object.keys(need).forEach(function(k) { var s = Math.max(0, CP_XP[need[k]] - cpXp(k)) - (spent[k] || 0); if (s > 0) { saved[k] = s; all += s; } });
  return { rows: out, saved: saved, savedAll: all };
}

// Suggested order: always the step you can start with the least extra training, never before its prerequisites
function cpSuggest() {
  var pos = {}; getActiveData().forEach(function(d, i) { pos[d.order] = i; });
  var after = {}, prev = '';
  planItems.forEach(function(i) { if (!i.spineOrder) (after[prev] = after[prev] || []).push(i); else prev = i.id; });
  var left = planItems.filter(function(i) { return i.spineOrder; }).sort(function(a, b) { return (b.done - a.done) || (pos[a.spineOrder] || 0) - (pos[b.spineOrder] || 0); });
  var waiting = {}; left.forEach(function(i) { if (!i.done) waiting[i.spineOrder] = 1; });
  var xp = {}; Object.keys(cpSk).forEach(function(k) { xp[k] = cpXp(k); });
  var out = [].concat(after[''] || []);
  while (left.length) {
    var best = -1, cost = Infinity;
    for (var n = 0; n < left.length && cost > 0; n++) {
      var i = left[n], c = 0;
      if (!i.done) {
        var r = cpReqs(i);
        if (r.entries.concat(r.before || []).some(function(e) { return waiting[e.order]; })) continue;
        r.skills.forEach(function(s) { c += Math.max(0, CP_XP[s.need] - xp[s.k]); });
      }
      if (c < cost) { cost = c; best = n; }
    }
    var it = left.splice(best < 0 ? 0 : best, 1)[0];
    if (!it.done) {
      cpReqs(it).skills.forEach(function(s) { xp[s.k] = Math.max(xp[s.k], CP_XP[s.need]); });
      cpReward(it).forEach(function(x) { xp[x.skill.toLowerCase()] += x.xp; });
      delete waiting[it.spineOrder];
    }
    out.push(it); (after[it.id] || []).forEach(function(x) { out.push(x); });
  }
  planItems = out;
}

// ── Saved paths ──
function cpMeta() { return planMeta(); }
function cpManual() { return !!(cpMeta() || {}).manual; }
// Paths from the old page: keep an untouched copy, and leave them in the player's own order
function cpConvert() {
  if (cpMeta()) return;
  if (planItems.length) localStorage.setItem('osrs_custom_plan_old', localStorage.getItem('osrs_custom_plan'));
  planSetMeta(planItems.length > 0);
}
// Old paths, and share codes made from them, store training steps and copy each entry's info text into
// its notes. This page works training out itself, so a stored step goes once an open step in the path
// needs at least that level. Anything the player wrote or changed is kept.
function cpTidy() {
  var need = {}, n = planItems.length, changed = false;
  function up(k, v) { need[k] = Math.max(need[k] || 0, v); }
  cpOpen().forEach(function(i) {
    var r = cpReqs(i); r.skills.forEach(function(s) { up(s.k, s.need); });
    up('quest points', r.qp); up('combat level', r.combat); up('total level', r.total);
  });
  planItems = planItems.filter(function(i) {
    if (i.spineOrder) { var e = cpEntry(i.spineOrder); if (i.notes && e && i.notes === e.info) { i.notes = ''; changed = true; } return true; }
    if (i.itemType !== 'custom' || i.done || !/^Required for: /.test(i.notes)) return true;
    var m = i.name.match(/^Train (\w+) to (\d+)$/) || i.name.match(/^Reach (combat level|total level) (\d+)$/), q = i.name.match(/^Reach (\d+) quest points$/);
    var k = q ? 'quest points' : m && m[1].toLowerCase(), lvl = q ? +q[1] : m && +m[2];
    return !k || !(need[k] >= lvl);
  });
  if (changed || planItems.length !== n) localStorage.setItem('osrs_custom_plan', JSON.stringify(planItems));
}
// Steps the path needs that aren't on it
function cpGaps() {
  var out = {};
  cpOpen().forEach(function(i) { planPrereqsOf(i).forEach(function(e) { if (!planHasItem('spine', e.order)) out[e.order] = 1; }); });
  return Object.keys(out).length;
}
function cpFillGaps() {
  cpAct('Added the missing steps', function() {
    cpOpen().forEach(function(i) { if (i.spineOrder || i.link || i.kc) planAddItem(i); });
    if (!cpManual()) cpSuggest();
  });
}

// ── Changes, all with Undo ──
function cpReload() {
  loadFromStorage(); loadPlan(); planLoadCa(); clogObtained = JSON.parse(localStorage.getItem('ps_clog_obtained') || '{}');
  cpDraw(); cpSavesDraw();
}
function cpAct(msg, fn) {
  if (localStorage.getItem('osrs_spine_completed') === null) saveToStorage();   // so Undo has something to go back to
  savePlan();
  var keep = {};
  PS_DATA_KEYS.forEach(function(k) { keep[k] = localStorage.getItem(k); });
  fn(); savePlan(); cpDraw(); cpSavesDraw();
  if (msg) planToast(msg, function() {
    PS_DATA_KEYS.forEach(function(k) { if (keep[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, keep[k]); });
    cpReload();
  });
}
function cpAddGoal(order) {
  var e = cpEntry(order), n = 0;
  if (completedSet.has(order)) { planToast('You\u2019ve already done ' + e.name); return; }
  n = planChain(order).filter(function(x) { return x.order !== order && !planHasItem('spine', x.order); }).length;
  cpAct('Added ' + e.name + (n ? ' and ' + cpS(n, 'step') + ' it needs' : ''), function() {
    planAddWithPrereqs(order);
    var i = planItems.filter(function(x) { return x.spineOrder === order; })[0]; i._isGoal = true; delete i.auto;
    if (!cpManual()) cpSuggest();
  });
  window.scrollTo(0, 0);
}
function cpItem(id) { return planItems.filter(function(i) { return i.id === id; })[0]; }
function cpTick(id) {
  var i = cpItem(id), on = !i.done, linked = planLinkedDone(i) !== null;
  if (i.kc && !on && planKc(i.kc.o) >= i.kc.n) { planToast('You have ' + cpS(planKc(i.kc.o), 'kill') + ', so this one is done'); return; }
  cpAct((i.name || 'Note') + (on ? ' done' : ' not done') + (linked ? ', on ' + (i.spineOrder ? 'Progression' : i.link.k === 'clog' ? 'Collection log' : 'Combat tasks') + ' too' : ''), function() {
    cpSkip = 0;
    if (linked) planSetLinked(i, on); else i.done = on;
    if (i.spineOrder && cpReward(i).length) cpPendSet(i, on);
  });
}
function cpRemove(id) {
  var i = cpItem(id);
  cpAct('Removed ' + (i.name || 'note'), function() {
    planItems = planItems.filter(function(x) { return x !== i; });
    if (i.auto) return;
    // also drop steps that were only there for this one
    var need = {}; planItems.forEach(function(x) { if (!x.auto && !x.done) planPrereqsOf(x).forEach(function(e) { need[e.order] = 1; }); });
    planItems = planItems.filter(function(x) { return !(x.auto && !x.done && !need[x.spineOrder]); });
  });
}
function cpReached(k, lvl) {
  cpAct(cpSk[k].name + ' set to ' + lvl, function() {
    var m = cpMeta() || {}, xp = m.xp && m.xpSig === cpSig() ? m.xp : {};
    Object.keys(xp).forEach(function(o) { delete xp[o][k]; });   // the new level counts that XP already
    playerStats[k] = lvl; saveToStorage(); planMetaSave({ xp: xp, xpSig: cpSig() });
  });
}
function cpMove(id, to) {   // to = index in planItems after removal
  cpAct('', function() { var f = planItems.findIndex(function(i) { return i.id === id; }), it = planItems.splice(f, 1)[0]; planItems.splice(Math.max(0, to), 0, it); planSetMeta(true); });
}

// ── Drawing ──
function cpIcon(i) {
  var t = i.kc ? 'Boss' : i.link ? (i.link.k === 'clog' ? 'Clog' : 'Boss') : i.type;
  return TYPE_ICONS[t] ? '<img class="ic" src="' + TYPE_ICONS[t] + '" alt="">' : '';
}
function cpNeedHtml(m, max) {
  var a = m.skills.map(function(s) { return '<span class="cp-need"><img src="' + cpSk[s.k].icon + '" alt="' + cpSk[s.k].name + '">' + cpLv(s.k) + '<i>/ ' + s.need + '</i></span>'; })
    .concat(m.totals.map(function(t) { return '<span class="cp-need">' + t[1] + '<i>/ ' + t[2] + ' ' + t[0] + '</i></span>'; }));
  if (m.entries.length) a.unshift('<span>After ' + esc(m.entries[0].name) + (m.entries.length > 1 ? ' and ' + (m.entries.length - 1) + ' more' : '') + '</span>');
  return a.slice(0, max).join('') + (a.length > max ? '<span>+' + (a.length - max) + ' more</span>' : '');
}
function cpRow(i, extra) {
  var note = i.itemType === 'note', q = i.spineOrder && cpQuest(i.name), m = note || i.done ? null : cpMissing(i), id = i.id;
  var mins = note || i.done ? null : cpMins(i), what = i.kc ? cpN(planKc(i.kc.o)) + ' of ' + cpS(i.kc.n, 'kill') : i.link ? i.type + (i.location ? ', ' + i.location : '') : i.type === 'Activity/Goal' ? 'Activity' : i.type || (note ? '' : 'My own');
  var name = note ? esc(i.text) : esc(i.name), click = i.spineOrder ? 'openDetail(' + i.spineOrder + ')' : note || i.itemType === 'custom' ? "cpNote('" + id + "')" : '';
  return '<li class="cp-row' + (i.done ? ' done' : '') + (note ? ' is-note' : '') + '" data-id="' + id + '">' + (extra || '') +
    '<button class="cp-tick" role="checkbox" aria-checked="' + i.done + '" aria-label="' + (note ? 'Note' : name) + ' done" onclick="cpTick(\'' + id + '\')">' + (i.done ? '✓' : '') + '</button>' + cpIcon(i) +
    '<div class="cp-main">' + (click ? '<button class="cp-name" onclick="' + click + '">' : '<div class="cp-name">') + name + (i._isGoal ? '<span class="cp-goal">Goal</span>' : '') + (click ? '</button>' : '</div>') +
    (note || i.done ? '' : '<div class="cp-sub"><span>' + esc(what) + (i.itemType !== 'note' && !i.link && i.location && i.location !== (cpEntry(i.spineOrder) || {}).location ? ', ' + esc(i.location) : '') + '</span>' + (mins ? '<span>' + cpT(mins) + '</span>' : '') + (m.n ? cpNeedHtml(m, 5) : '') + '</div>') +
    (!note && !i.done ? cpOdds(i) : '') +
    (!note && !i.done && cpReqs(i).before && !completedSet.has(cpReqs(i).before.order) ? '<p class="cp-also">You need ' + esc(cpReqs(i).before.name) + ' to claim its rewards</p>' : '') +
    (!note && !i.done && cpReqs(i).other.length ? '<p class="cp-also">Also needs: ' + esc(cpReqs(i).other.join('; ')) + '</p>' : '') +
    (!note && i.notes ? '<p class="cp-memo">' + esc(i.notes) + '</p>' : '') + '</div>' +
    '<button class="cp-more" aria-label="More options" aria-haspopup="true" onclick="cpRowMenu(this,\'' + id + '\')">⋯</button></li>';
}
function cpCard(id, title, sub, body) { return '<section class="cp-card" id="' + id + '"><div class="cp-hd"><h2>' + title + '</h2><span>' + sub + '</span></div>' + body + '</section>'; }

function cpTrainCard(walk) {
  var by = {}, seq = [];
  walk.rows.forEach(function(r) { var k = r.train || r.total; if (!k) return; if (!by[k]) { by[k] = []; seq.push(k); } by[k].push(r); });
  if (!seq.length) return '';
  return cpCard('g-train', 'Training', 'soonest needed first', '<div class="cp-list">' + seq.map(function(k) {
    var a = by[k], r = a[0], z = a[a.length - 1];
    if (r.total) {
      var isQ = k === 'quest points', now = isQ ? playerQP : r.from, end = isQ ? z.from : now;
      return '<div class="cp-tr"><div>' + k.charAt(0).toUpperCase() + k.slice(1) + '<span>' + now + ' → ' + z.to + '</span></div><div class="hm-bar"><i style="width:' + Math.round(now / z.to * 100) + '%"></i></div><p>For ' + esc(z.forName) + (isQ ? '. This path gets you to ' + end + ', so you need ' + (z.to - end) + ' more from other quests' : '') + '</p></div>';
    }
    var have = cpXp(k), gap = CP_XP[r.to] - have, cur = cpLv(k);
    return '<div class="cp-tr"><div><img class="ic" src="' + cpSk[k].icon + '" alt="">' + cpSk[k].name + '<span>' + cur + ' → ' + r.to + '</span></div>' +
      '<div class="hm-bar" role="img" aria-label="' + cpN(have) + ' of ' + cpN(CP_XP[r.to]) + ' XP"><i style="width:' + Math.max(1, Math.floor(have / CP_XP[r.to] * 100)) + '%"></i></div>' +
      '<p>' + cpN(gap) + ' XP to go, for ' + esc(r.forName) + (z !== r ? '. Then ' + z.to + ' for ' + esc(z.forName) : '') + '</p>' +
      '<p>' + cpT(cpTrainMins(k, have, CP_XP[r.to])) + '</p>' + (cur < r.to ? '<button class="hm-link" onclick="cpReached(\'' + k + '\',' + r.to + ')">I\u2019m ' + r.to + ' now</button>' : '') + '</div>';
  }).join('') + '</div>' + (Object.keys(cpPend).length ? '<p class="cp-foot">Counts XP from quests you\u2019ve ticked here since your levels were last looked up.</p>' : '') + (walk.savedAll ? '<p class="cp-foot">Quests on this path give you ' + cpN(walk.savedAll) + ' XP you\u2019d otherwise have to train.</p>' : ''));
}

function cpNextHtml(open, walk) {
  if (!open.length) return '<section class="cp-next"><div><strong>Path finished</strong><p>Everything on it is done.</p></div><div class="hm-btns"><button class="hm-btn" onclick="cpAdd()">Add a new goal</button></div></section>';
  var kids = {}; open.forEach(function(i) { cpReqs(i).entries.concat(cpReqs(i).before || []).forEach(function(e) { (kids[e.order] = kids[e.order] || []).push(i.spineOrder || i.id); }); });
  function lead(o) { var seen = {}, st = [o], n = 0; while (st.length) (kids[st.pop()] || []).forEach(function(c) { if (!seen[c]) { seen[c] = 1; n++; st.push(c); } }); return n; }
  var fit = cpCfg().have, pick = '<label class="cp-have">I have <select onchange="cpHave(this.value)">' + [[0, 'any amount of time'], [30, '30 minutes'], [60, '1 hour'], [120, '2 hours'], [240, '4 hours']].map(function(o) { return '<option value="' + o[0] + '"' + (fit === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
  var ready = open.filter(function(i) { return !cpMissing(i).n; }).map(function(i) { return { i: i, n: i.spineOrder ? lead(i.spineOrder) : 0, m: cpMins(i) }; })
    .filter(function(x) { return !fit || (x.m && x.m <= fit) || x.i.kc || (x.i.link && x.i.link.k === 'clog' && x.m); })   // kills can be done a few at a time
    .sort(function(a, b) { return b.n - a.n || (a.m || 1e9) - (b.m || 1e9); });
  if (ready.length) {
    var r = ready[cpSkip % ready.length], i = r.i;
    return '<section class="cp-next"><div><small>Do this next</small>' + pick + '<strong>' + cpIcon(i) + '<span>' + esc(i.name) + '</span></strong><p>You can start it now' + (r.m ? ', ' + cpT(r.m) : '') + '. ' + (r.n ? cpS(r.n, 'later step') + (r.n === 1 ? ' needs' : ' need') + ' it.' : i._isGoal ? 'It\u2019s one of your goals.' : 'Nothing else is waiting on it.') + '</p></div>' +
      '<div class="hm-btns"><button class="hm-btn" onclick="cpTick(\'' + i.id + '\')">Mark done</button>' + (i.spineOrder ? '<button class="hm-btn hm-btn-2" onclick="openDetail(' + i.spineOrder + ')">Details</button>' : '') +
      (ready.length > 1 ? '<button class="hm-btn hm-btn-2" onclick="cpSkip++;cpDraw()">Another</button>' : '') + '</div></section>';
  }
  var t = walk.rows.filter(function(x) { return x.train; })[0], u = walk.rows.filter(function(x) { return x.total; })[0];
  if (t && fit) {   // no step fits the time, so say how far training would get
    var at = cpXp(t.train), end = Math.min(CP_XP[t.to], cpTrainFor(t.train, at, fit)), lv = cpLvl(end);
    return '<section class="cp-next"><div><small>Do this next</small>' + pick + '<strong><img class="ic" src="' + cpSk[t.train].icon + '" alt=""><span>Train ' + cpSk[t.train].name + '</span></strong><p>About ' + cpN(Math.round((end - at) / 100) * 100) + ' XP in that time, ' + (end >= CP_XP[t.to] ? 'enough for ' + t.to : lv > cpLv(t.train) ? 'up to level ' + lv : 'towards level ' + (lv + 1)) + '. ' + esc(t.forName) + ' needs ' + t.to + '.</p></div></section>';
  }
  if (t) return '<section class="cp-next"><div><small>Do this next</small>' + pick + '<strong><img class="ic" src="' + cpSk[t.train].icon + '" alt=""><span>Train ' + cpSk[t.train].name + ' to ' + t.to + '</span></strong><p>' + cpN(t.xp) + ' XP to go. ' + esc(t.forName) + ' is waiting on it.</p></div><div class="hm-btns"><button class="hm-btn" onclick="cpReached(\'' + t.train + '\',' + t.to + ')">I\u2019m ' + t.to + ' now</button></div></section>';
  if (!u) return '<section class="cp-next"><div><small>Do this next</small>' + pick + '<strong>Nothing fits that</strong><p>Pick a longer time, or set how long your own steps take.</p></div></section>';
  return u ? '<section class="cp-next"><div><small>Do this next</small>' + pick + '<strong>' + cpReach(u) + '</strong><p>' + esc(u.forName) + ' is waiting on it.</p></div></section>' : '';
}

function cpDraw() {
  var el = $cp('planner-list'); cpMenuClose();
  if (!cpReady) return;
  cpConvert(); cpPendLoad(); cpTidy(); syncPlanFromProgress();
  if (!planItems.length) return cpDrawEmpty(el);
  if ($cp('g-done')) cpDoneOpen = $cp('g-done').querySelector('details').open;
  var steps = planItems.filter(function(i) { return i.itemType !== 'note'; }), notes = planItems.filter(function(i) { return i.itemType === 'note' && !i.done; });
  var gaps = cpGaps(), open = cpOpen(), done = planItems.filter(function(i) { return i.done; }), nd = steps.length - open.length;
  var walk = cpWalk(planItems), goals = steps.filter(function(i) { return i._isGoal; });
  var ready = [], lock = [];
  open.forEach(function(i) { (cpMissing(i).n ? lock : ready).push(i); });
  var time = cpTotal(open, walk), title = (cpMeta() || {}).name ? esc(cpMeta().name) : goals.length ? esc(goals[0].name) + (goals.length === 2 ? ' and ' + esc(goals[1].name) : goals.length > 2 ? ' and ' + (goals.length - 1) + ' more goals' : '') : 'My path';
  var h = cpPathsBar() + '<div class="cp-top"><div><h1>' + title + '</h1><p>' + (open.length ? cpS(open.length, 'step') + ' to go, ' + ready.length + ' ready now' : 'All done') + '</p>' + (time.mins ? '<p><button class="hm-link" onclick="cpTimeBox()">' + cpT(time.mins, true) + ' left</button>' + (time.unknown ? ', plus ' + cpS(time.unknown, 'step') + ' with no time set' : '') + '</p>' : '') + '</div>' +
    '<div class="cp-acts"><button class="hm-btn" onclick="cpAdd()">Add</button><button class="hm-btn hm-btn-2" onclick="cpSaves()">Saved paths</button><button class="hm-btn hm-btn-2" aria-haspopup="true" onclick="cpPathMenu(this)">More</button></div></div>' +
    '<div class="cp-prog"><div class="hm-bar" role="progressbar" aria-label="Path progress" aria-valuemin="0" aria-valuemax="' + steps.length + '" aria-valuenow="' + nd + '"><i style="width:' + (steps.length ? nd / steps.length * 100 : 0) + '%"></i></div><b>' + nd + ' / ' + steps.length + '</b></div>' +
    cpNextHtml(open, walk) + cpStatsNote() +
    (gaps ? '<p class="cp-gap"><span>Your path needs ' + cpS(gaps, 'more step') + ' that ' + (gaps === 1 ? 'isn\u2019t' : 'aren\u2019t') + ' on it.</span><button class="hm-link" onclick="cpFillGaps()">Add ' + (gaps === 1 ? 'it' : 'them') + '</button></p>' : '') +
    '<div class="cp-view"><button class="v" aria-pressed="' + (cpView === 'status') + '" onclick="cpSetView(\'status\')">What can I do</button><button class="v" aria-pressed="' + (cpView === 'order') + '" onclick="cpSetView(\'order\')">In order</button><button class="v" aria-pressed="' + (cpView === 'shop') + '" onclick="cpSetView(\'shop\')">Shopping list</button>' +
    (cpView !== 'order' ? '' : cpManual() ? '<button class="hm-link" onclick="cpReorder()">Use the suggested order</button>' : '<em>Least training first. Drag to change it.</em>') + '</div>';
  var ul = function(a) { return '<ul class="cp-list">' + a.map(function(i) { return cpRow(i); }).join('') + '</ul>'; };
  var doneCard = done.length ? '<section class="cp-card" id="g-done"><details' + (cpDoneOpen ? ' open' : '') + '><summary><h2>Done</h2><span>' + done.length + '</span><b class="hm-link"></b></summary>' + ul(done) + '</details></section>' : '';
  if (cpView === 'shop') h += cpShopHtml(open);
  else if (cpView === 'order') {
    var n = 0;
    h += '<div class="cp-cols one"><div class="cp-col">' + cpCard('g-ord', 'Every step', 'training sits right before the step that needs it', '<ol class="cp-list cp-ord">' + walk.rows.filter(function(r) { return !r.item || !r.item.done; }).map(function(r) {
      if (r.train) return '<li class="cp-row cp-train"><img class="ic" src="' + cpSk[r.train].icon + '" alt=""><span><b>' + cpSk[r.train].name + ' ' + r.from + ' → ' + r.to + '</b>, ' + cpN(r.xp) + ' XP, ' + cpT(cpTrainMins(r.train, CP_XP[r.to] - r.xp, CP_XP[r.to])) + '</span></li>';
      if (r.total) return '<li class="cp-row cp-train"><span><b>' + cpReach(r) + '</b></span></li>';
      return cpRow(r.item, '<button class="cp-grip" aria-label="Move ' + esc(r.item.name || 'note') + '. Use the up and down arrow keys" >⠿</button><span class="cp-num">' + (r.item.itemType === 'note' ? '' : ++n) + '</span>');
    }).join('') + '</ol>') + doneCard + '</div></div>';
  } else {
    h += '<div class="cp-stack"><div class="cp-cols"><div class="cp-col">' +
      (ready.length ? cpCard('g-ready', 'Ready now', ready.length, ul(ready)) : '') +
      (lock.length ? cpCard('g-lock', 'Locked', lock.length, ul(lock)) : '') +
      (notes.length ? cpCard('g-notes', 'Notes', notes.length, ul(notes)) : '') + doneCard +
      '</div><div class="cp-col">' + cpTrainCard(walk) + '</div></div></div>';
  }
  el.innerHTML = h;
  if (cpView === 'order') cpDrag(el.querySelector('.cp-ord'));
}
function cpReach(r) { return r.total === 'quest points' ? 'Reach ' + r.to + ' quest points' : 'Reach ' + r.total + ' ' + r.to; }
// A fresh visitor has every level at 1, which means "not known"
function cpStatsNote() {
  return Object.keys(playerStats).some(function(k) { return playerStats[k] > 1 && !(k === 'hitpoints' && playerStats[k] === 10); }) ? '' :
    '<p class="cp-gap"><span>We don\u2019t know your levels yet, so training starts from 1.</span><button class="hm-link" onclick="psOpenLookup()">Look up your name</button></p>';
}
function cpSetView(v) { cpView = v; cpDraw(); }
function cpReorder() { cpAct('Back to the suggested order', function() { planSetMeta(false); cpSuggest(); }); }

function cpLeft(order) { return completedSet.has(order) ? 'done' : cpS(planChain(order).length, 'step'); }
function cpDrawEmpty(el) {
  el.innerHTML = cpPathsBar() + '<div class="cp-pick"><h1>What are you working towards?</h1><p>Pick a goal and get every quest, level and unlock you still need for it.</p>' + cpStatsNote() +
    '<div class="cp-find"><input id="cp-q" type="text" role="combobox" aria-label="Search for a goal" aria-expanded="false" aria-controls="cp-res" autocomplete="off" placeholder="Search quests, bosses, diaries and unlocks"><ul class="cp-res" id="cp-res" role="listbox" hidden></ul></div>' +
    '<div class="cp-pop"><h2>Popular goals</h2><ul>' + CP_POPULAR.map(function(n) { var e = SPINE_DATA.filter(function(d) { return d.name === n; })[0]; return e ? '<li><button onclick="cpAddGoal(' + e.order + ')">' + cpIcon(e) + esc(n.replace(' - The Fallen Empire', '').replace('!', '').replace('Quest point cape', 'Quest point cape')) + '<span>' + cpLeft(e.order) + '</span></button></li>' : ''; }).join('') + '</ul></div>' +
    '<p class="cp-alt">Or <button class="hm-link" onclick="cpAdd(\'own\')">write your own step</button> or <button class="hm-link" onclick="cpImport()">import a path from a code</button>.</p></div>';
  var q = $cp('cp-q'), res = $cp('cp-res'), at = 0, hits = [];
  function show() {
    var t = q.value.trim().toLowerCase(); at = 0;
    hits = t ? cpSearch(t, SPINE_DATA.filter(psInMode)).slice(0, 8) : [];
    res.hidden = !t; q.setAttribute('aria-expanded', !!t);
    res.innerHTML = hits.map(function(e, n) { return '<li role="option" id="cp-o' + n + '" aria-selected="' + (n === 0) + '" data-n="' + n + '">' + cpIcon(e) + esc(e.name) + '<span>' + cpLeft(e.order) + '</span></li>'; }).join('') || '<li class="none">Nothing called that. Try fewer letters.</li>';
    mark();
  }
  function mark() { res.querySelectorAll('[role=option]').forEach(function(l, n) { l.setAttribute('aria-selected', n === at); if (n === at) l.scrollIntoView({ block: 'nearest' }); }); q.setAttribute('aria-activedescendant', hits.length ? 'cp-o' + at : ''); }
  q.oninput = show;
  q.onkeydown = function(e) {
    if (e.key === 'ArrowDown' && hits.length) { at = (at + 1) % hits.length; mark(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && hits.length) { at = (at + hits.length - 1) % hits.length; mark(); e.preventDefault(); }
    else if (e.key === 'Enter' && hits[at]) cpAddGoal(hits[at].order);
    else if (e.key === 'Escape') { q.value = ''; show(); }
  };
  res.onclick = function(e) { var l = e.target.closest('[data-n]'); if (l) cpAddGoal(hits[l.dataset.n].order); };
}
function cpSearch(t, arr) {
  return arr.filter(function(d) { return d.name.toLowerCase().indexOf(t) >= 0; }).sort(function(a, b) {
    var x = a.name.toLowerCase().indexOf(t), y = b.name.toLowerCase().indexOf(t); return (x > 0) - (y > 0) || a.name.length - b.name.length; });
}

// ── Menus ──
var cpMenuBtn = null;
function cpMenuClose(focus) { var m = $cp('cp-menu'); if (m) m.remove(); if (cpMenuBtn && focus) cpMenuBtn.focus(); cpMenuBtn = null; }
function cpMenuShow(btn, items) {
  if (cpMenuBtn === btn) return cpMenuClose();
  cpMenuClose();
  var m = document.createElement('div'); m.id = 'cp-menu'; m.className = 'cp-menu';
  items.forEach(function(x) { if (!x) return; var b = document.createElement('button'); b.textContent = x[0]; if (x[2]) b.className = 'bad'; b.onclick = function() { cpMenuClose(); x[1](); }; m.appendChild(b); });
  document.body.appendChild(m); cpMenuBtn = btn;
  var r = btn.getBoundingClientRect(), up = r.bottom + m.offsetHeight + 8 > innerHeight && r.top > m.offsetHeight;
  m.style.top = (up ? r.top - m.offsetHeight - 4 : r.bottom + 4) + scrollY + 'px';
  m.style.left = Math.max(8, r.right - m.offsetWidth) + 'px';
  m.firstChild.focus({ preventScroll: true });
}
document.addEventListener('click', function(e) { if (cpMenuBtn && !e.target.closest('#cp-menu') && !cpMenuBtn.contains(e.target)) cpMenuClose(); });
document.addEventListener('keydown', function(e) {
  var m = $cp('cp-menu');
  if (e.key === 'Escape') {
    if (m) return cpMenuClose(true);
    if ($cp('detail-overlay').classList.contains('open')) closeDetailBtn();
    closeTreeView();
  }
  if (m && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { var b = [].slice.call(m.children), n = b.indexOf(document.activeElement); b[(n + (e.key === 'ArrowDown' ? 1 : b.length - 1)) % b.length].focus(); e.preventDefault(); }
});
function cpRowMenu(btn, id) {
  var i = cpItem(id);
  cpMenuShow(btn, [
    i.spineOrder ? ['Details', function() { openDetail(i.spineOrder); }] : null,
    i.kc ? ['Change kills', function() { cpKcBox(i.kc.o, id); }] : null,
    i.itemType === 'note' || i.done ? null : ['Set how long it takes', function() { cpMinsBox(id); }],
    [i.itemType === 'note' ? 'Edit note' : i.notes ? 'Edit my note' : 'Add a note to this', function() { cpNote(id); }],
    i.done ? null : ['Move to the top', function() { cpAct('Moved to the top', function() { planItems.splice(planItems.indexOf(i), 1); planItems.unshift(i); planSetMeta(true); cpView = 'order'; }); }],
    ['Remove', function() { cpRemove(id); }, true]
  ]);
}
function cpPathMenu(btn) {
  cpMenuShow(btn, [
    planItems.length ? ['Share', cpShare] : null, ['Saved paths', cpSaves], ['Import', cpImport], ['New path', function() { cpNewPath(); }], ['Rename this path', cpRename], ['Time settings', cpTimeBox],
    localStorage.getItem('osrs_custom_plan_old') ? ['Download my old path', cpOldFile] : null,
    ['Clear the path', function() { cpAct('Path cleared', function() { planItems = []; planSetMeta(false); cpSkip = 0; }); }, true],
    planOthers().length ? ['Delete this path', cpDeletePath, true] : null
  ]);
}

function cpOldFile() {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([localStorage.getItem('osrs_custom_plan_old')], { type: 'application/json' }));
  a.download = 'progressscape-old-path.json'; a.click();
}

// ============================================================
// TIME
// ============================================================
// Quest lengths are the wiki's words turned into my own rough minutes; the wiki gives no numbers.
var CP_QMIN = { 'Very Short': 10, 'Short': 20, 'Medium': 45, 'Long': 90, 'Very Long': 180 };
var CP_PACE = { relaxed: 0.35, normal: 0.6, fast: 1 };   // share of the fastest rates in plan_rates.js
// XP per hour at a normal pace for skills the efficiency rates count as trained for free alongside others
var CP_OWN = { attack: 60000, strength: 60000, defence: 60000, ranged: 70000, magic: 75000, hitpoints: 25000, prayer: 250000, fletching: 120000 };
function cpCfg() {
  var c = {}; try { c = JSON.parse(localStorage.getItem('osrs_plan_time')) || {}; } catch (e) {}
  return { pace: CP_PACE[c.pace] ? c.pace : 'normal', r: c.r && typeof c.r === 'object' ? c.r : {}, have: Number(c.have) || 0 };
}
function cpCfgSave(o) { try { localStorage.setItem('osrs_plan_time', JSON.stringify(Object.assign(cpCfg(), o))); } catch (e) {} }
function cpHave(v) { cpCfgSave({ have: Number(v) || 0 }); cpSkip = 0; cpDraw(); }
function cpSteps(k) {   // [[from XP, XP per hour]]
  var c = cpCfg(), own = Number(c.r[k]);
  if (own > 0) return [[0, own]];
  if (CP_OWN[k]) return [[0, CP_OWN[k] * CP_PACE[c.pace] / CP_PACE.normal]];
  var t = typeof PLAN_RATES !== 'undefined' ? (PLAN_RATES[ironmanMode ? 'ironman' : 'main'][k] || PLAN_RATES.main[k]) : null;
  return t ? t.map(function(s) { return [s[0], s[1] * CP_PACE[c.pace]]; }) : [[0, 50000 * CP_PACE[c.pace]]];
}
function cpTrainMins(k, from, to) {
  var s = cpSteps(k), m = 0;
  s.forEach(function(x, n) { var a = Math.max(from, x[0]), b = Math.min(to, n + 1 < s.length ? s[n + 1][0] : Infinity); if (b > a) m += (b - a) / x[1] * 60; });
  return m;
}
function cpTrainFor(k, from, mins) {   // XP after training for that long
  var s = cpSteps(k), xp = from;
  s.forEach(function(x, n) { var end = n + 1 < s.length ? s[n + 1][0] : Infinity; if (xp >= end || mins <= 0) return; xp = Math.max(xp, x[0]); var t = (end - xp) / x[1] * 60; if (t <= mins) { mins -= t; xp = end; } else { xp += mins / 60 * x[1]; mins = 0; } });
  return xp;
}
function cpKph(e) { var b = e && bossFor(e); return b && b.killsPerHour > 0 ? b.killsPerHour : 0; }
function cpRateOf(i) {   // { p: chance per kill, text, e: the boss } for a log item, or null
  if (!i.link || i.link.k !== 'clog') return null;
  var c = CLOG_DATA.filter(function(x) { return x.name === i.link.r; })[0], p = c && psParseRate(c.rate), e = p && p < 1 ? planSource(i) : null;
  return e && e.type === 'Boss' ? { p: p, text: c.rate, e: e } : null;
}
function cpMins(i) {
  if (i.mins) return i.mins;
  if (i.kc) { var h = cpKph(cpEntry(i.kc.o)); return h ? Math.max(0, i.kc.n - planKc(i.kc.o)) / h * 60 : null; }
  var d = cpRateOf(i); if (d) return cpKph(d.e) ? 1 / d.p / cpKph(d.e) * 60 : null;
  var q = i.spineOrder && cpQuest(i.name); if (q) return CP_QMIN[q.length] || null;
  if (i.type === 'Boss' && i.spineOrder) { var b = cpKph(cpEntry(i.spineOrder)); return b ? Math.max(10, 60 / b) : null; }   // as a step, a boss means one kill
  return null;
}
function cpT(m, cap) {
  var a = cap ? 'About ' : 'about ';
  if (m < 60) return a + Math.max(1, m < 10 ? Math.round(m) : Math.round(m / 5) * 5) + ' min';
  var h = m / 60; h = h < 10 ? Math.round(h * 2) / 2 : Math.round(h);
  return a + cpN(h) + (h === 1 ? ' hour' : ' hours');
}
function cpTotal(open, walk) {
  var t = { mins: 0, unknown: 0 };
  open.forEach(function(i) { var m = cpMins(i); if (m) t.mins += m; else t.unknown++; });
  walk.rows.forEach(function(r) { if (r.train) t.mins += cpTrainMins(r.train, CP_XP[r.to] - r.xp, CP_XP[r.to]); });
  return t;
}
function cpParseMins(s) {   // "45", "45 min", "1.5h", "2h 30m"
  s = String(s).toLowerCase().replace(/,/g, ''); var h = s.match(/([\d.]+)\s*h/), m = s.match(/([\d.]+)\s*m/), n = s.match(/^\s*([\d.]+)\s*$/);
  return Math.round((h ? h[1] * 60 : 0) + (m ? +m[1] : 0) + (n ? +n[1] : 0)) || 0;
}
function cpMinsBox(id) {
  var i = cpItem(id);
  var o = psDialog('cp-note', 'How long will it take?', '<form class="cp-body"><p class="cp-say">' + esc(i.name) + '</p><label>Time <small>(like 45 min or 2h 30m. Leave it blank to use the site\u2019s guess)</small><input id="cp-mn" autocomplete="off"></label><button class="hm-btn" type="submit">Save</button></form>');
  if (!o) return;
  var inp = $cp('cp-mn'); inp.value = i.mins ? (i.mins >= 60 ? Math.floor(i.mins / 60) + 'h ' : '') + (i.mins % 60 || i.mins < 60 ? i.mins % 60 + 'm' : '') : ''; inp.focus();
  o.querySelector('form').onsubmit = function(e) { e.preventDefault(); var v = inp.value.trim(), m = cpParseMins(v); if (v && !m) { inp.setCustomValidity('Try 45 min or 2h'); inp.reportValidity(); inp.oninput = function() { inp.setCustomValidity(''); }; return; } cpClose(o); cpAct('Time saved', function() { var x = cpItem(id); if (m) x.mins = m; else delete x.mins; }); };
}
function cpTimeBox() {
  var c = cpCfg(), walk = cpWalk(planItems), ks = []; walk.rows.forEach(function(r) { if (r.train && ks.indexOf(r.train) < 0) ks.push(r.train); });
  var o = psDialog('cp-time', 'Time settings', '<div class="cp-body"><fieldset><legend>How do you train?</legend>' +
    [['relaxed', 'Relaxed', 'mostly AFK'], ['normal', 'Normal', 'decent methods'], ['fast', 'Fast', 'the best XP in the game']].map(function(p) { return '<label class="cp-rad"><input type="radio" name="cp-pace" value="' + p[0] + '"' + (c.pace === p[0] ? ' checked' : '') + '><span>' + p[1] + ' <small>' + p[2] + '</small></span></label>'; }).join('') + '</fieldset>' +
    (ks.length ? '<h3>XP an hour for this path</h3><p class="cp-say">Type your own to replace the estimate.</p><div class="cp-rates">' + ks.map(function(k) { return '<label><img class="ic" src="' + cpSk[k].icon + '" alt="">' + cpSk[k].name + '<input type="number" min="1" step="1000" inputmode="numeric" data-k="' + k + '" value="' + (c.r[k] || '') + '"></label>'; }).join('') + '</div>' : '') +
    '<p class="cp-say">These are rough guides. Skill rates come from <a href="https://wiseoldman.net/ehp/main" target="_blank" rel="noopener">Wise Old Man</a>, scaled to your pace. Quest times are guessed from the wiki\u2019s short, medium and long. Drops use the average number of kills. Farming counts your hands-on time, not the growing.</p><button class="hm-btn" type="button" data-ok="1">Done</button></div>');
  if (!o) return;
  function hints() { o.querySelectorAll('[data-k]').forEach(function(x) { var k = x.dataset.k, keep = cpCfg().r[k]; var r = cpCfg().r; delete r[k]; var s = null; cpCfgSave({ r: r }); s = cpSteps(k); if (keep) { r[k] = keep; cpCfgSave({ r: r }); } var xp = cpXp(k), v = s[0][1]; s.forEach(function(y) { if (y[0] <= xp) v = y[1]; }); x.placeholder = cpN(Math.round(v / 100) * 100); }); }
  hints();
  o.addEventListener('change', function(e) {
    if (e.target.name === 'cp-pace') cpCfgSave({ pace: e.target.value });
    else if (e.target.dataset.k) { var r = cpCfg().r, v = Math.round(Number(e.target.value)); if (v > 0) r[e.target.dataset.k] = Math.min(5e6, v); else delete r[e.target.dataset.k]; cpCfgSave({ r: r }); }
    hints(); cpDraw();
  });
  o.querySelector('[data-ok]').onclick = function() { cpClose(o); };
}

// ============================================================
// KILL GOALS AND DROPS
// ============================================================
function cpOdds(i) {
  if (i.kc) { var k = planKc(i.kc.o); return '<div class="hm-bar cp-kc" role="img" aria-label="' + k + ' of ' + i.kc.n + ' kills"><i style="width:' + Math.min(100, k / i.kc.n * 100) + '%"></i></div>'; }
  var d = cpRateOf(i); if (!d) return '';
  var n = planKc(d.e.order), c = n ? Math.round(dropProbability(d.p, n) * 100) : 0;
  return '<p class="cp-also">' + esc(d.text) + ' from ' + esc(d.e.name) + (n ? '. At ' + cpS(n, 'kill') + ', ' + (c < 1 ? 'under 1' : c > 99 ? 'over 99' : c) + '% of players would have it' : '') + '</p>';
}
function cpLinkItem(f) {
  var e = f.e, clog = f.k === 'clog';
  return { id: planUid(), itemType: 'existing', link: { k: f.k, r: clog ? e.name : e.id }, name: e.name, type: clog ? 'Collection log' : 'Combat task', skillReqs: '', location: clog ? e.source : e.boss || '', notes: '', done: false };
}
function cpKcBox(order, id) {
  var e = cpEntry(order), i = id && cpItem(id), now = planKc(order), pair = typeof PAIRED_BOSSES !== 'undefined' && PAIRED_BOSSES[e.name];
  var o = psDialog('cp-note', 'Kill goal for ' + esc(e.name), '<form class="cp-body"><label>Total kills you want<input id="cp-kn" type="number" min="1" max="1000000" inputmode="numeric" required value="' + (i ? i.kc.n : now < 50 ? 50 : (Math.floor(now / 100) + 1) * 100) + '"></label>' +
    (pair ? '<p class="cp-say">You have ' + cpS(now, 'kill') + ', both forms together. Looking up your name updates it.</p>' : '<label>Kills you have now <small>(looking up your name updates this)</small><input id="cp-kh" type="number" min="0" max="1000000" inputmode="numeric" value="' + now + '"></label>') + '<button class="hm-btn" type="submit">' + (i ? 'Save' : 'Add goal') + '</button></form>');
  if (!o) return;
  $cp('cp-kn').focus(); $cp('cp-kn').select();
  o.querySelector('form').onsubmit = function(ev) {
    ev.preventDefault();
    var n = Math.round(+$cp('cp-kn').value), h = pair ? now : Math.max(0, Math.round(+$cp('cp-kh').value) || 0); if (!(n > 0)) return;
    cpClose(o);
    var name = cpN(n) + ' ' + e.name + (n === 1 ? ' kill' : ' kills');
    cpAct(i ? 'Kill goal saved' : 'Added ' + name, function() {
      if (h !== now) { bossKC[order] = h; saveToStorage(); }
      var x = i ? cpItem(id) : { id: planUid(), itemType: 'custom', type: 'Boss', skillReqs: '', location: '', notes: '', done: false };
      x.name = name; x.kc = { o: order, n: n }; x.done = false;
      if (!i) { planAddItem(x); if (!cpManual()) cpSuggest(); }
    });
  };
}

// ============================================================
// SEVERAL PATHS
// ============================================================
function cpPathName(p) {   // for a path in osrs_plan_others, or the one in use
  if (p.meta && p.meta.name) return p.meta.name;
  var g = p.items.filter(function(i) { return i && i._isGoal; });
  return g.length ? String(g[0].name) + (g.length > 1 ? ' and ' + (g.length - 1) + ' more' : '') : p.items.length ? 'My path' : 'New path';
}
function cpPathsBar() {
  var a = planOthers(); if (!a.length) return '';
  // `at` is when a path was made, so the tabs stay put when you switch
  var all = [{ at: (cpMeta() || {}).at || 0, h: '<button aria-current="true">' + esc(cpPathName({ meta: cpMeta(), items: planItems })) + '</button>' }]
    .concat(a.map(function(p, n) { return { at: (p.meta && p.meta.at) || 0, h: '<button onclick="cpSwitch(' + n + ')">' + esc(cpPathName(p)) + '</button>' }; }));
  all.sort(function(x, y) { return x.at - y.at; });
  return '<nav class="cp-paths" aria-label="Your paths">' + all.map(function(x) { return x.h; }).join('') + '<button class="new" onclick="cpNewPath()">+ New path</button></nav>';
}
function cpOthersSave(a) { localStorage.setItem('osrs_plan_others', JSON.stringify(a)); }
function cpUse(p) { planItems = planClean(p.items); localStorage.setItem('osrs_plan_meta', JSON.stringify(Object.assign({ v: 2 }, p.meta))); cpSkip = 0; cpDoneOpen = false; }
function cpSwitch(n) {
  cpAct('', function() { var a = planOthers(), p = a[n], cur = { meta: cpMeta(), items: planItems }; if (!p) return; if (cur.items.length || (cur.meta && cur.meta.name)) a[n] = cur; else a.splice(n, 1); cpUse(p); cpOthersSave(a); });
  if (!cpManual() && planItems.length) { cpPendLoad(); cpSuggest(); savePlan(); cpDraw(); }
}
var CP_MAX = 10;   // paths kept at once. Anyone who already has more keeps them all
function cpCount() { var m = cpMeta(); return planOthers().length + (planItems.length || (m && m.name) ? 1 : 0); }
function cpFull() { if (cpCount() < CP_MAX) return false; planToast('You have ' + cpCount() + ' saved paths. Delete one to make room'); return true; }
function cpAsNew(p, msg) {   // puts a path in use and keeps the one that was
  if (cpFull()) return;
  p.meta.at = Date.now();
  cpAct(msg, function() { var a = planOthers(), m = cpMeta(); if (planItems.length || (m && m.name)) a.push({ meta: m, items: planItems }); cpUse(p); cpOthersSave(a); });
  cpView = 'status'; cpDraw(); window.scrollTo(0, 0);
}
function cpAskName(title, val, ok, fn) {
  var o = psDialog('cp-note', title, '<form class="cp-body"><label>Name<input id="cp-pn" maxlength="40" autocomplete="off" placeholder="Like Quest cape, or Bossing"></label><button class="hm-btn" type="submit">' + ok + '</button></form>');
  if (!o) return;
  var i = $cp('cp-pn'); i.value = val; i.focus(); i.select();
  o.querySelector('form').onsubmit = function(e) { e.preventDefault(); var v = i.value.trim(); cpClose(o); fn(v); };
}
function cpNewPath() { if (!cpFull()) cpAskName('New path', '', 'Create', function(v) { cpAsNew({ meta: { v: 2, manual: false, name: v || 'New path' }, items: [] }, 'New path ready'); }); }
function cpRename() { cpAskName('Rename this path', (cpMeta() || {}).name || '', 'Save', function(v) { cpAct('Path renamed', function() { planMetaSave({ name: v }); }); }); }
function cpDeletePath() { cpAct('Deleted ' + cpPathName({ meta: cpMeta(), items: planItems }), function() { var a = planOthers(), p = a.shift(); if (p) { cpUse(p); cpOthersSave(a); } }); }

// ---- SAVED PATHS ----
// Every path saves itself, so this lists them all. Saving a copy adds one to osrs_plan_others that stays as it is until it's opened.
function cpSaves() {
  var d = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
  var o = psDialog('cp-saves', 'Saved paths', '<div class="cp-body"><form id="cp-sf"><label>Save a copy of this path<input id="cp-sn" maxlength="40" autocomplete="off"></label><button class="hm-btn" type="submit">Save copy</button></form>' +
    '<h3 id="cp-sh"></h3><p class="cp-say">Paths save by themselves, in this browser only.</p><ul class="cp-hits cp-saved" id="cp-sl"></ul>' +
    '<form id="cp-si"><label>Add a path from a code<input id="cp-sc" autocomplete="off" placeholder="Paste a code or link"></label><button class="hm-btn hm-btn-2" type="submit">Open code</button></form><p class="cp-say" id="cp-ss" role="status"></p></div>');
  if (!o) return;
  var say = $cp('cp-ss');
  $cp('cp-sf').hidden = !planItems.length;
  $cp('cp-sn').value = (cpPathName({ meta: cpMeta(), items: planItems }).slice(0, 33) + ' ' + d).slice(0, 40);
  $cp('cp-sf').onsubmit = function(e) {
    e.preventDefault(); var v = $cp('cp-sn').value.trim(); say.textContent = '';
    if (!v) { $cp('cp-sn').focus(); return; }
    if (cpFull()) return;
    psTrack('save_path_copy');
    cpAct('Saved ' + v, function() { var a = planOthers(); a.push({ meta: Object.assign({}, cpMeta(), { v: 2, name: v, at: Date.now() }), items: JSON.parse(JSON.stringify(planItems)) }); cpOthersSave(a); });
  };
  $cp('cp-si').onsubmit = async function(e) {
    e.preventDefault();
    try { var p = await cpDecode($cp('cp-sc').value); cpClose(o); cpOffer(p, 'Add this path?'); }
    catch (x) { say.textContent = 'That isn\u2019t a path code. Check you copied all of it.'; }
  };
  $cp('cp-sl').onclick = function(e) {
    var b = e.target.closest('button'); if (!b) return;
    var n = Number(b.dataset.n), p = planOthers()[n];
    if (b.dataset.b === 'open') { cpClose(o); cpSwitch(n); window.scrollTo(0, 0); }
    if (b.dataset.b === 'del' && p) cpAct('Deleted ' + cpPathName(p), function() { var a = planOthers(); a.splice(n, 1); cpOthersSave(a); });
    if (b.dataset.b === 'code') cpCopy(b.dataset.code, b, 'Copy code');
  };
  cpSavesDraw();
}
function cpSavesDraw() {
  var ul = $cp('cp-sl'); if (!ul) return;
  var cur = { meta: cpMeta(), items: planItems }, all = planOthers().map(function(p, n) { return { p: p, n: n }; });
  if (planItems.length || (cur.meta && cur.meta.name)) all.push({ p: cur, n: -1 });
  all.sort(function(x, y) { return ((x.p.meta || {}).at || 0) - ((y.p.meta || {}).at || 0); });   // same order as the tabs
  $cp('cp-sh').textContent = 'Your paths, ' + all.length + ' of ' + Math.max(CP_MAX, all.length);
  ul.innerHTML = all.length ? all.map(function(x) {
    var st = x.p.items.filter(function(i) { return i && i.itemType !== 'note'; }), nd = st.filter(function(i) { var l = planLinkedDone(i); return l === null ? i.done : l; }).length, nm = esc(cpPathName(x.p));
    return '<li><div>' + nm + '<small>' + cpS(st.length, 'step') + ', ' + nd + ' done' + (x.n < 0 ? ', open now' : '') + '</small></div>' +
      (x.n < 0 ? '' : '<button class="hm-link" data-b="open" data-n="' + x.n + '" aria-label="Open ' + nm + '">Open</button>') +
      (x.p.items.length ? '<button class="hm-link" data-b="code" data-n="' + x.n + '" aria-label="Copy the code for ' + nm + '" disabled>Copy code</button>' : '') +
      (x.n < 0 ? '' : '<button class="hm-link bad" data-b="del" data-n="' + x.n + '" aria-label="Delete ' + nm + '">Delete</button>') + '</li>';
  }).join('') : '<li>Nothing saved yet.</li>';
  // codes are made up front, because Safari only lets a tap copy something that's ready
  all.forEach(function(x) {
    var b = ul.querySelector('[data-b=code][data-n="' + x.n + '"]');
    if (b) cpEncode(x.p).then(function(c) { b.dataset.code = c; b.disabled = false; }, function() { b.remove(); });
  });
}
function cpCopy(text, btn, label) {
  function ok() { btn.textContent = 'Copied'; setTimeout(function() { btn.textContent = label; }, 2000); }
  function hand() { var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; btn.parentNode.appendChild(t); t.select(); var did = document.execCommand('copy'); t.remove(); btn.focus(); if (did) ok(); else planToast('Your browser blocked copying'); }
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, hand); else hand();
}

// ============================================================
// SHARING
// ============================================================
// A link holds the path itself, squashed: [1, name, manual, steps]. Progression entries are just their
// id (a plain number when they're only there for another step). It sits after the # so no server sees it.
function cpPack(items) {
  return items.map(function(i) {
    var g = i._isGoal ? 1 : 0, own = i.spineOrder && cpEntry(i.spineOrder);
    if (own) return i.auto && !i.notes && !i.mins ? i.spineOrder : [i.spineOrder, i.auto ? 2 : g, i.notes || '', i.mins || 0];
    if (i.link) return [i.link.k === 'clog' ? 'c' : 't', i.link.r, g, i.notes || '', i.mins || 0];
    if (i.kc) return ['k', i.kc.o, i.kc.n, i.notes || ''];
    if (i.itemType === 'note') return ['n', i.text];
    return ['x', i.name, i.skillReqs || '', i.notes || '', i.mins || 0, i.type || ''];
  });
}
function cpUnpack(a) {
  function one(x) {
    if (typeof x === 'number') x = [x, 2];
    if (!Array.isArray(x)) return null;
    var it = { id: planUid(), done: false, notes: '', skillReqs: '', location: '' };
    if (typeof x[0] === 'number') { var e = cpEntry(x[0]); return e ? Object.assign(planEntryItem(e), { done: false, notes: x[2], mins: x[3], _isGoal: x[1] === 1, auto: x[1] === 2 }) : null; }
    if (x[0] === 'c' || x[0] === 't') { var f = x[0] === 'c' ? CLOG_DATA.filter(function(c) { return c.name === x[1]; })[0] : CA_DATA.filter(function(c) { return c.id === x[1]; })[0]; return f ? Object.assign(cpLinkItem({ k: x[0] === 'c' ? 'clog' : 'ca', e: f }), { _isGoal: !!x[2], notes: x[3], mins: x[4] }) : null; }
    if (x[0] === 'k') { var b = cpEntry(x[1]), n = Math.round(Number(x[2])); return b && n > 0 ? Object.assign(it, { itemType: 'custom', type: 'Boss', kc: { o: b.order, n: n }, name: cpN(n) + ' ' + b.name + (n === 1 ? ' kill' : ' kills'), notes: x[3], _isGoal: true }) : null; }
    if (x[0] === 'n') return Object.assign(it, { itemType: 'note', text: x[1] });
    return x[0] === 'x' ? Object.assign(it, { itemType: 'custom', name: x[1], skillReqs: x[2], notes: x[3], mins: x[4], type: x[5] }) : null;
  }
  return planClean(a.slice(0, 2000).map(one).filter(Boolean));
}
function cpB64(u8) { var s = ''; u8.forEach(function(b) { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function cpUn64(t) { var s = atob(t.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(s.length); for (var n = 0; n < s.length; n++) u[n] = s.charCodeAt(n); return u; }
async function cpEncode(p) {   // the path in use, unless it's given another
  p = p || { meta: cpMeta(), items: planItems };
  var raw = new TextEncoder().encode(JSON.stringify([1, cpPathName(p), (p.meta || {}).manual ? 1 : 0, cpPack(planClean(p.items))]));
  if (typeof CompressionStream === 'undefined') return 'j' + cpB64(raw);
  return 'z' + cpB64(new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()));
}
// Reads a link, a bare code, or a code from the old page. Throws if it's none of those.
async function cpDecode(text) {
  text = String(text).trim(); var h = text.indexOf('#p='); if (h >= 0) text = text.slice(h + 3);
  if (!text || text.length > 200000) throw new Error('bad');
  var d = null;
  if (/^[zj][\w-]+$/.test(text)) try {
    var u = cpUn64(text.slice(1));
    if (text[0] === 'z') {
      var rd = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts = [], size = 0, x;
      while (!(x = await rd.read()).done) { size += x.value.length; if (size > 1e6) { rd.cancel(); throw new Error('too big'); } parts.push(x.value); }
      u = new Uint8Array(await new Blob(parts).arrayBuffer());
    }
    d = JSON.parse(new TextDecoder().decode(u));
  } catch (e) { d = null; }
  if (d) { if (d[0] !== 1 || !Array.isArray(d[3])) throw new Error('bad'); return { name: String(d[1] || '').slice(0, 40), manual: !!d[2], items: cpUnpack(d[3]) }; }
  return { name: '', manual: true, items: planFromShareCode(text) };
}
async function cpShare() {
  var o = psDialog('cp-share', 'Share this path', '<div class="cp-body"><p class="cp-say">Anyone with the link gets their own copy, matched to their own progress. Your ticks and levels aren\u2019t in it.</p><label>Link<input id="cp-ln" readonly value="Making the link..."></label><div class="hm-btns"><button class="hm-btn" type="button" data-b="copy" disabled>Copy link</button><button class="hm-btn hm-btn-2" type="button" data-b="file">Download as a file</button></div><p class="cp-say" id="cp-ls" role="status"></p></div>');
  if (!o) return;
  psTrack('share_path');
  var inp = $cp('cp-ln'), btn = o.querySelector('[data-b=copy]'), url = location.origin + location.pathname + '#p=' + await cpEncode();
  inp.value = url; btn.disabled = false; btn.focus();
  if (url.length > 2000) $cp('cp-ls').textContent = 'This path is big, so the link is ' + cpN(url.length) + ' characters. Some chat apps cut links that long. The file always works.';
  btn.onclick = function() {
    function ok() { btn.textContent = 'Copied'; setTimeout(function() { btn.textContent = 'Copy link'; }, 2000); }
    function hand() { inp.select(); document.execCommand('copy'); ok(); }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, hand); else hand();
  };
  o.querySelector('[data-b=file]').onclick = function() {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'ProgressScape path', name: cpPathName({ meta: cpMeta(), items: planItems }), manual: cpManual(), items: planItems }, null, 1)], { type: 'application/json' }));
    a.download = 'progressscape-path.json'; a.click(); setTimeout(function() { URL.revokeObjectURL(a.href); }, 1000);
  };
}
async function cpOpenShared(code) {
  try { cpOffer(await cpDecode(code), 'Someone shared a path with you'); }
  catch (e) { planToast('That link is broken or cut short'); }
}
function cpOffer(p, title) {
  var steps = p.items.filter(function(i) { return i.itemType !== 'note'; }); if (!p.items.length) { planToast('That path is empty'); return; }
  var mine = steps.filter(function(i) { return planLinkedDone(i); }).length, name = p.name || cpPathName({ items: p.items });
  p.items.forEach(function(i) { i.done = false; delete i.synced; });
  var o = psDialog('cp-note', title, '<div class="cp-body"><p class="cp-big">' + esc(name) + '</p><p class="cp-say">' + cpS(steps.length, 'step') + (mine ? '. You\u2019ve already done ' + mine : '') + '.</p><div class="hm-btns"><button class="hm-btn" type="button" data-b="new">' + (planItems.length ? 'Add as a new path' : 'Use this path') + '</button>' + (planItems.length ? '<button class="hm-btn hm-btn-2" type="button" data-b="mix">Add to my current path</button>' : '') + '</div>' + (planItems.length ? '<p class="cp-say">Your current path is kept either way.</p>' : '') + '</div>');
  if (!o) return;
  o.querySelector('[data-b=new]').onclick = function() { cpClose(o); cpAsNew({ meta: { v: 2, manual: p.manual, name: name }, items: p.items }, 'Added ' + name); };
  var mix = o.querySelector('[data-b=mix]');
  if (mix) mix.onclick = function() { cpClose(o); cpAct('Added ' + name + ' to your path', function() {
    planItems = planItems.concat(p.items.filter(function(i) { return i.spineOrder ? !planHasItem('spine', i.spineOrder) : i.link ? !planHasItem(i.link.k, i.link.r) : true; }));
    if (!cpManual()) cpSuggest(); }); };
}
function cpImport() {
  var o = psDialog('cp-share', 'Import a path', '<form class="cp-body"><label>Paste a link or code<input id="cp-ic" autocomplete="off"></label><div class="hm-btns"><button class="hm-btn" type="submit">Open</button><button class="hm-btn hm-btn-2" type="button" data-b="file">Choose a file</button></div><input type="file" accept=".json,application/json" hidden><p class="cp-say" id="cp-is" role="status"></p></form>');
  if (!o) return;
  var file = o.querySelector('[type=file]'), say = $cp('cp-is'); $cp('cp-ic').focus();
  o.querySelector('form').onsubmit = async function(e) { e.preventDefault(); try { var p = await cpDecode($cp('cp-ic').value); cpClose(o); cpOffer(p, 'Import this path?'); } catch (x) { say.textContent = 'That isn\u2019t a path link or code. Check you copied all of it.'; } };
  o.querySelector('[data-b=file]').onclick = function() { file.click(); };
  file.onchange = async function() {
    try {
      var d = JSON.parse(await file.files[0].text()), arr = Array.isArray(d) ? d : d.items;   // older files are just the list of steps
      var p = { name: Array.isArray(d) ? '' : String(d.name || '').slice(0, 40), manual: Array.isArray(d) || !!d.manual, items: planClean(arr).map(function(i) { i.id = planUid(); return i; }) };
      cpClose(o); cpOffer(p, 'Import this path?');
    } catch (x) { say.textContent = 'That isn\u2019t a ProgressScape path file.'; file.value = ''; }
  };
}

// ============================================================
// SHOPPING LIST
// ============================================================
// Quest items are free text from the wiki ("8 oak planks", "Rope (obtainable during the quest)"), so each
// line is matched to a real item by name. Anything that can't be matched is listed as written.
var cpNames = null;
function cpFindItem(t) {
  if (!cpNames) { cpNames = {}; BANK_ITEMS.forEach(function(r) { var k = r[1].toLowerCase(), o = cpNames[k]; if (!o || (!(o[3] & 1) && (r[3] & 1))) cpNames[k] = r; }); }
  var v = [t, t.replace(/s$/, ''), t.replace(/es$/, ''), t.replace(/ies$/, 'y'), t.replace(/ves$/, 'f'), t.replace(/^(\w+)s of /, '$1 of '), t.replace(/^(normal|regular|unnoted|empty|cut|lit) /, ''), t.replace(/^(normal|regular|unnoted|empty|cut|lit) /, '').replace(/s$/, '')];
  for (var n = 0; n < v.length; n++) if (cpNames[v[n]]) return cpNames[v[n]];
  return null;
}
function cpParseItem(text) {
  var full = String(text).replace(/\u2019/g, "'"), t = full.toLowerCase().replace(/\s*\((?!unf\)|\d+\)|[a-z]\))[^)]*\)?/g, '').replace(/[.:]\s*$/, '').trim();
  t = t.replace(/^(at least|around|about|approximately|up to|~)\s*/, '').replace(/^(any|some|an?|the|one)\s+/, '');
  var q = 1, num = false, m = t.match(/^~?([\d,]+)\+?(?:\s*-\s*([\d,]+))?\s*x?\s+(.+)$/);
  if (m) { q = parseInt((m[2] || m[1]).replace(/,/g, ''), 10) || 1; num = true; t = m[3].replace(/^(unnoted|sets? of|pieces? of)\s+/, ''); }
  if (/^coins?$/.test(t)) t = 'coins';
  var first = t.split(/\s+or\s+|,|\s+for\s+|\s+to\s+|\s+if\s+|\s+\u2013\s+/)[0].trim();
  return { q: q, num: num, tool: /^(pickaxe|axe)$/.test(first) ? first : '', row: cpFindItem(t) || cpFindItem(first), alt: /\bor\b/i.test(full.replace(/\([^)]*\)/g, '')), during: /during (the |this )?quest/i.test(full), text: full };
}
function cpBank() {
  try { var b = JSON.parse(localStorage.getItem('ps_bank') || '{}'); b = b.UI && b.UI.bank; if (!Array.isArray(b) || !b.length) return null; var o = {}; b.forEach(function(r) { if (Array.isArray(r)) o[r[0]] = (o[r[0]] || 0) + (Number(r[1]) || 0); }); return o; } catch (e) { return null; }
}
function cpShopHtml(open) {
  if (typeof BANK_ITEMS === 'undefined') {
    if (_psLazy.items === 'failed') return '<p class="cp-load">The item list didn\u2019t load. Refresh the page to try again.</p>';
    psLazy('items', function() { cpDraw(); });
    return '<p class="cp-load" role="status">Working out your list...</p>';
  }
  var bank = cpBank(), byName = {}, need = {}, during = [], self = [], quests = 0;
  if (bank) BANK_ITEMS.forEach(function(r) { if (bank[r[0]]) { var k = r[1].toLowerCase(); byName[k] = (byName[k] || 0) + bank[r[0]]; } });
  open.forEach(function(i) {
    var q = i.spineOrder && cpQuest(i.name); if (!q || !q.items || !q.items.length) return;
    quests++;
    var ticked = psQTicks()[i.spineOrder] || [];
    q.items.forEach(function(x) {
      var raw = psQTxt(x), p = cpParseItem(raw); if (ticked.indexOf(raw) >= 0) return;
      if (p.during) { during.push([raw, i.name]); return; }
      if (p.tool) { var have = Object.keys(byName).some(function(n) { return n === p.tool || n.slice(-p.tool.length - 1) === ' ' + p.tool; }); var kt = 'tool:' + p.tool; need[kt] = need[kt] || { name: 'Any ' + p.tool, n: 1, have: have ? 1 : 0, qs: [], price: null }; if (need[kt].qs.indexOf(i.name) < 0) need[kt].qs.push(i.name); return; }
      if (!p.row) { self.push([raw + (x.sub && x.sub.length ? ' ' + x.sub.join(', ') : ''), i.name]); return; }
      var r = p.row, k = r[1].toLowerCase(), o = need[k] = need[k] || { name: r[1], id: r[0], sum: 0, one: 0, qs: [], alt: '', have: byName[k] || 0, trade: !!(r[3] & 1) || r[0] === 995, row: r };
      if (p.num) o.sum += p.q; else o.one = 1;   // a plain "Rope" is assumed to be the same one each time
      if (p.alt && !o.alt) o.alt = p.text; if (o.qs.indexOf(i.name) < 0) o.qs.push(i.name);
    });
  });
  if (!quests) return '<p class="cp-load">No quests left on this path need any items.</p>';
  var got = (cpMeta() || {}).got || {}, buy = [], own = [], total = 0, unknown = 0;
  Object.keys(need).forEach(function(k) {
    var o = need[k]; if (o.sum !== undefined) o.n = Math.max(o.sum, o.one);
    o.k = k; o.left = Math.max(0, o.n - o.have);
    if (!o.left) { own.push(o); return; }
    if (o.id === 995) o.price = 1; else if (o.trade) { var g = window.GE_PRICES && window.GE_PRICES[String(o.id)]; o.price = g && g.high || o.row[7] || null; }
    o.cost = o.price ? o.price * o.left : null; o.got = !!got[k];
    if (!o.got) { if (o.cost) total += o.cost; else unknown++; }
    buy.push(o);
  });
  buy.sort(function(a, b) { return a.got - b.got || (b.cost || 0) - (a.cost || 0) || a.name.localeCompare(b.name); });
  function where(a) { return esc(a.slice(0, 2).join(', ')) + (a.length > 2 ? ' and ' + (a.length - 2) + ' more' : ''); }
  function list(a) { return '<ul class="cp-list cp-plain">' + a.map(function(x) { return '<li>' + esc(x[0]) + '<small>' + esc(x[1]) + '</small></li>'; }).join('') + '</ul>'; }
  function fold(id, t, n, body) { return n ? '<section class="cp-card" id="' + id + '"><details><summary><h2>' + t + '</h2><span>' + n + '</span><b class="hm-link"></b></summary>' + body + '</details></section>' : ''; }
  return '<div class="cp-cols one"><div class="cp-col">' +
    '<section class="cp-card"><div class="cp-hd"><h2>To get</h2><span>' + (ironmanMode ? cpS(buy.filter(function(o) { return !o.got; }).length, 'item') : 'about ' + cpN(total) + ' gp' + (unknown ? ', plus ' + cpS(unknown, 'item') + ' with no price' : '')) + '</span><button class="hm-link cp-copy" onclick="cpShopCopy(this)">Copy list</button></div>' +
    (bank ? '' : '<p class="cp-also">To take off what you already own, paste your bank into the <a href="bank.html">Bank Sorter</a> first.</p>') +
    '<ul class="cp-list cp-buy">' + buy.map(function(o) {
      return '<li class="cp-row' + (o.got ? ' done' : '') + '" data-t="' + esc(cpN(o.left) + ' ' + o.name) + '"><button class="cp-tick" role="checkbox" aria-checked="' + o.got + '" aria-label="Got ' + esc(o.name) + '" onclick="cpGot(this)" data-k="' + esc(o.k) + '">' + (o.got ? '✓' : '') + '</button><div class="cp-main"><div class="cp-name">' + (o.left > 1 ? cpN(o.left) + ' ' : '') + esc(o.name) + '</div><div class="cp-sub"><span>' + where(o.qs) + '</span>' + (o.have ? '<span>you have ' + cpN(o.have) + ' of ' + cpN(o.n) + '</span>' : '') + (o.id && !o.trade ? '<span>can\u2019t be bought</span>' : '') + '</div>' + (o.alt ? '<p class="cp-also">' + esc(o.alt) + '</p>' : '') + '</div>' + (o.cost && !ironmanMode && o.id !== 995 ? '<span class="cp-gp">' + cpN(o.cost) + ' gp</span>' : '') + '</li>';
    }).join('') + '</ul></section>' +
    fold('s-self', 'Check these yourself', self.length, '<p class="cp-also">Gear, food and anything the site couldn\u2019t match to one item.</p>' + list(self)) +
    fold('s-dur', 'You can get these during the quest', during.length, list(during)) +
    fold('s-own', 'Already in your bank', own.length, list(own.map(function(o) { return [cpN(o.n) + ' ' + o.name, o.qs.join(', ')]; }))) +
    '<p class="cp-also">Covers the ' + cpS(quests, 'quest') + ' left on this path. Diaries and bosses aren\u2019t included. Items used by several quests are added up.</p></div></div>';
}
function cpGot(b) { var k = b.dataset.k, g = Object.assign({}, (cpMeta() || {}).got); if (g[k]) delete g[k]; else g[k] = 1; planMetaSave({ got: g }); cpDraw(); }
function cpShopCopy(b) {
  var t = [].map.call(document.querySelectorAll('.cp-buy .cp-row:not(.done)'), function(l) { return l.dataset.t; }).join('\n');
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(function() { b.textContent = 'Copied'; setTimeout(function() { b.textContent = 'Copy list'; }, 2000); }, function() { planToast('Your browser blocked copying'); });
}

// ── Dialogs ──
function cpClose(o) { o.querySelector('.ps-lk-x').click(); }
function cpNote(id) {
  var i = cpItem(id), isNote = i.itemType === 'note';
  var o = psDialog('cp-note', isNote ? 'Edit note' : 'Note on ' + esc(i.name), '<form class="cp-body"><label>Your note<input id="cp-nt" maxlength="300" autocomplete="off"></label><button class="hm-btn" type="submit">Save</button></form>');
  if (!o) return;
  var inp = $cp('cp-nt'); inp.value = (isNote ? i.text : i.notes) || ''; inp.focus();
  o.querySelector('form').onsubmit = function(e) { e.preventDefault(); var v = inp.value.trim(); cpClose(o); cpAct('Note saved', function() { var x = cpItem(id); if (isNote) x.text = v; else x.notes = v; }); };
}
function cpAdd(tab) {
  var o = psDialog('cp-add', 'Add to your path', '<div class="cp-body"><div class="cp-view"><button class="v" data-t="find">Find a goal or step</button><button class="v" data-t="own">Write my own</button><button class="v" data-t="note">Note</button></div><div id="cp-tab"></div></div>');
  if (!o) return;
  o.querySelectorAll('.v').forEach(function(b) { b.onclick = function() { go(b.dataset.t); }; });
  function go(t) {
    o.querySelectorAll('.v').forEach(function(b) { b.setAttribute('aria-pressed', b.dataset.t === t); });
    var el = $cp('cp-tab');
    if (t === 'find') {
      el.innerHTML = '<input id="cp-s" aria-label="Search" placeholder="Quest, boss, log item, combat task..." autocomplete="off"><ul class="cp-hits" id="cp-h"></ul>';
      $cp('cp-s').oninput = hits; hits();
    } else if (t === 'own') {
      el.innerHTML = '<form><label>What do you want to do?<input id="cp-on" maxlength="120" autocomplete="off"></label><label>Levels it needs <small>(optional, like Attack 70; Slayer 85)</small><input id="cp-or" maxlength="200" autocomplete="off"></label><button class="hm-btn" type="submit">Add step</button></form>';
      el.querySelector('form').onsubmit = function(e) { e.preventDefault(); var n = $cp('cp-on').value.trim(), r = $cp('cp-or').value.trim(); if (!n) return $cp('cp-on').focus(); cpClose(o);
        cpAct('Added ' + n, function() { planItems.push({ id: planUid(), itemType: 'custom', name: n, type: '', skillReqs: r, location: '', notes: '', done: false }); }); };
    } else {
      el.innerHTML = '<form><label>Your note<input id="cp-on" maxlength="300" autocomplete="off"></label><button class="hm-btn" type="submit">Add note</button></form>';
      el.querySelector('form').onsubmit = function(e) { e.preventDefault(); var n = $cp('cp-on').value.trim(); if (!n) return $cp('cp-on').focus(); cpClose(o); cpAct('Note added', function() { planItems.push({ id: planUid(), itemType: 'note', text: n, done: false }); }); };
    }
    el.querySelector('input').focus();
  }
  var found = [];
  function hits() {
    var t = $cp('cp-s').value.trim().toLowerCase();
    found = !t ? CP_POPULAR.map(function(n) { return { k: 'spine', e: SPINE_DATA.filter(function(d) { return d.name === n; })[0] }; })
      : cpSearch(t, SPINE_DATA.filter(psInMode)).slice(0, 12).map(function(e) { return { k: 'spine', e: e }; })
        .concat(cpSearch(t, CLOG_DATA).slice(0, 8).map(function(e) { return { k: 'clog', e: e }; }), cpSearch(t, CA_DATA).slice(0, 8).map(function(e) { return { k: 'ca', e: e }; }));
    $cp('cp-h').innerHTML = found.map(function(f, n) {
      var e = f.e, ref = f.k === 'spine' ? e.order : f.k === 'clog' ? e.name : e.id, inn = planHasItem(f.k, ref), dn = f.k === 'spine' && completedSet.has(e.order), c = f.k === 'spine' && !dn ? planChain(e.order).length : f.k !== 'spine' && !inn ? planPrereqsOf(cpLinkItem(f)).length + 1 : 0;
      return '<li>' + (f.k === 'spine' ? cpIcon(e) : cpIcon({ link: { k: f.k } })) + '<div>' + esc(e.name) + '<small>' + (f.k === 'spine' ? e.type : f.k === 'clog' ? 'Collection log, ' + esc(e.source) : 'Combat task, ' + esc(e.boss || e.tier)) + '</small></div>' +
        (dn ? '<span class="in">Done</span>' : (c > 1 ? '<button class="hm-link" data-n="' + n + '" data-all="1">Add all ' + c + ' steps</button>' : '') + (f.k === 'spine' && e.type === 'Boss' ? '<button class="hm-link" data-n="' + n + '" data-kc="1">Kill goal</button>' : '') + (inn ? '<span class="in">In path</span>' : '<button class="hm-link" data-n="' + n + '">' + (c > 1 ? 'Just this' : 'Add') + '</button>')) + '</li>';
    }).join('') || '<li>Nothing called that. Try fewer letters.</li>';
  }
  o.addEventListener('click', function(ev) {
    var b = ev.target.closest('[data-n]'); if (!b) return;
    var f = found[b.dataset.n], e = f.e;
    if (b.dataset.kc) { cpClose(o); return cpKcBox(e.order); }
    if (b.dataset.all && f.k === 'spine') { cpClose(o); return cpAddGoal(e.order); }
    if (b.dataset.all) { cpClose(o); return cpAct('Added ' + e.name + ' and the steps it needs', function() { planAddItem(cpLinkItem(f)); if (!cpManual()) cpSuggest(); }); }
    cpAct('Added ' + e.name, function() {
      if (f.k === 'spine') { planItems.push(planEntryItem(e)); if (!cpManual()) cpSuggest(); }
      else planItems.push(cpLinkItem(f));
    });
    hits();
  });
  go(tab || 'find');
}

// ── Drag to reorder: works with mouse and touch, and arrow keys on the grip ──
function cpDrag(list) {
  function rows() { return [].slice.call(list.querySelectorAll('.cp-row[data-id]')); }
  function place(id, target, after) {
    if (!target || target === id) return cpDraw();
    var from = planItems.findIndex(function(i) { return i.id === id; }), to = planItems.findIndex(function(i) { return i.id === target; }) + (after ? 1 : 0);
    cpMove(id, from < to ? to - 1 : to);
  }
  list.addEventListener('keydown', function(e) {
    if (!e.target.classList.contains('cp-grip') || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    var r = rows(), row = e.target.closest('.cp-row'), n = r.indexOf(row), t = r[n + (e.key === 'ArrowUp' ? -1 : 1)], id = row.dataset.id;
    if (!t) return;
    place(id, t.dataset.id, e.key === 'ArrowDown');
    var b = document.querySelector('.cp-row[data-id="' + id + '"] .cp-grip'); if (b) b.focus();
  });
  list.addEventListener('pointerdown', function(e) {
    var g = e.target.closest('.cp-grip'); if (!g || e.button) return;
    e.preventDefault();
    var row = g.closest('.cp-row'), y0 = e.clientY + scrollY, last = e.clientY, over = null, after = false, others = rows().filter(function(r) { return r !== row; });
    row.classList.add('drag'); g.setPointerCapture(e.pointerId);
    var tick = setInterval(function() { var d = last < 90 ? -14 : last > innerHeight - 70 ? 14 : 0; if (d) { scrollBy({ top: d, behavior: 'instant' }); upd(); } }, 16);
    function upd() {
      row.style.transform = 'translateY(' + (last + scrollY - y0) + 'px)';
      if (over) over.classList.remove('over-a', 'over-b');
      over = null;
      others.forEach(function(r) { var b = r.getBoundingClientRect(); if (last >= b.top - 30 && last <= b.bottom + 30 && (!over || Math.abs(last - (b.top + b.bottom) / 2) < over._d)) { over = r; r._d = Math.abs(last - (b.top + b.bottom) / 2); after = last > (b.top + b.bottom) / 2; } });
      if (over) over.classList.add(after ? 'over-b' : 'over-a');
    }
    function move(ev) { last = ev.clientY; upd(); }
    function end(ev) { clearInterval(tick); g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', end); g.removeEventListener('pointercancel', end);
      if (ev.type === 'pointercancel' || !over) cpDraw(); else place(row.dataset.id, over.dataset.id, after); }
    g.addEventListener('pointermove', move); g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  });
}

// ── Start ──
buildPathTo = function(order) { closeDetailBtn(); cpAddGoal(order); };   // already on the path page, so no preview step
// Another tab changed something: show that, so this tab never saves over it
var cpTabT;
window.addEventListener('storage', function(e) { if (!e.key || PS_DATA_KEYS.indexOf(e.key) >= 0) { clearTimeout(cpTabT); cpTabT = setTimeout(cpReload, 60); } });
var cpReady = false;
$cp('planner-list').innerHTML = '<p class="cp-load" role="status">Loading your path...</p>';
psLazy('quest', function() {
  cpReady = true;
  cpConvert();
  if (!cpManual() && planItems.length) { cpSuggest(); localStorage.setItem('osrs_custom_plan', JSON.stringify(planItems)); }
  cpDraw();
  if (window.__cpShared) { var c = window.__cpShared; window.__cpShared = null; cpOpenShared(c); }
});
window.addEventListener('hashchange', function() { if (location.hash.indexOf('#p=') === 0) { var c = location.hash.slice(3); history.replaceState(null, '', location.pathname + location.search); cpOpenShared(c); } });
