// ============================================================
// skills_nav.js — ProgressScape
// Your levels in the Skills menu and on the Skills page. The links themselves are in each page's HTML.
// ============================================================
(function() {
  var XP = PS_XP_TABLE;
  function draw() {
    var known = Object.keys(playerStats).some(function(k) { return k !== 'hitpoints' && playerStats[k] > 1; });
    document.querySelectorAll('[data-sk]').forEach(function(a) {
      var k = a.dataset.sk, l = playerStats[k] || 1, tile = a.classList.contains('sk-tile');
      a.querySelector(tile ? 'strong' : '.ps-dd-val').textContent = known ? l : '';
      if (!tile) return;
      var x = playerXP && playerXP[k], real = x > 0 && psLevelFromXp(x) === l; if (!real) x = XP[l - 1];
      a.style.setProperty('--w', !known ? 0 : l > 98 ? '100%' : Math.max(0, Math.min(100, (x - XP[l - 1]) / (XP[l] - XP[l - 1]) * 100)) + '%');
      a.querySelector('small').textContent = !known ? 'Guide' : l > 98 ? 'Maxed' : real ? (XP[l] - x).toLocaleString('en-GB') + ' XP to ' + (l + 1) : 'Guide';
    });
    var s = document.getElementById('sk-look'); if (s) s.hidden = known;
    var t = document.getElementById('sk-total'); if (t) t.textContent = known ? 'Total level: ' + SKILLS.reduce(function(n, k) { return n + (playerStats[k.name.toLowerCase()] || 1); }, 0).toLocaleString('en-GB') : '';
  }
  // Attack, Strength and Defence share the Melee page: mark the one that is open
  function mark() {
    if (!/skill-melee/.test(location.pathname)) return;
    var h = location.hash.slice(1); if (!/^(attack|strength|defence|hitpoints)$/.test(h)) return;
    document.querySelectorAll('.sk-row[data-sk]').forEach(function(a) { if (a.dataset.sk === h) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  draw(); mark();
  document.addEventListener('ps:data', draw);
  window.addEventListener('hashchange', function() { mark(); psMenuClose(); });
})();
