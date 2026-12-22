/* DMDL Record Book loader. The home page message holds only <div id="dmdl-records"></div> and this one script tag.
   Settings (team art, snapshot links) live here, so changing them is a GitHub upload, not an MFL edit. */
(function () {
  if (window.__dmdlRecLoader) return; window.__dmdlRecLoader = 1;
  var B = 'https://synergy327.github.io/DMDL-Helmets/';
  // The duplicate test league (13253) has no history of its own: read the live league's seasons.
  if (/\/home\/13253/.test(location.pathname) && !window.DMDL_HISTORY_LEAGUE) window.DMDL_HISTORY_LEAGUE = '22116';
  // Old team art, keyed by team name in lowercase. MFL only keeps today's art per slot, so past teams are listed here.
  window.DMDL_TEAM_ART = window.DMDL_TEAM_ART || {
    'san diego snail trails': { icon: B + 'helmet_san_diego_snail_trails.png', logo: B + 'banner_san_diego_snail_trails.png' },
    'cullowhee burros borrachos': { icon: B + 'helmet_burros_borrachos.png', logo: B + 'banner_cullowhee_burros_borrachos.png' },
    'folsom burros borrachos': { icon: B + 'helmet_burros_borrachos.png', logo: B + 'banner_folsom_burros_borrachos.png' }
  };
  window.DMDL_TRANS_SNAPSHOT = window.DMDL_TRANS_SNAPSHOT || B + 'dmdl_trans_snapshot.json';
  window.DMDL_HISTORY_SNAPSHOT = window.DMDL_HISTORY_SNAPSHOT || B + 'dmdl_history_snapshot.json';
  // Start the two data files downloading now, alongside the scripts.
  [window.DMDL_HISTORY_SNAPSHOT, window.DMDL_TRANS_SNAPSHOT].forEach(function (u) {
    try { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.href = u; l.crossOrigin = 'anonymous'; document.head.appendChild(l); } catch (e) {}
  });
  // Load the three scripts in parallel but run them in order.
  ['dmdl_history_core.js', 'dmdl_history_calc.js', 'dmdl_records_tab.js'].forEach(function (f) {
    var s = document.createElement('script'); s.src = B + f; s.async = false; document.head.appendChild(s);
  });
})();
