/* DMDL Record Book loader. The home page message holds only <div id="dmdl-records"></div> and this one script tag.
   Settings (team art, snapshot links) live here, so changing them is a GitHub upload, not an MFL edit. */
(function () {
  if (window.__dmdlRecLoader) return; window.__dmdlRecLoader = 1;
  var B = 'https://synergy327.github.io/DMDL-Helmets/';
  // The duplicate test league (13253) has no history of its own: read the live league's seasons.
  if (/\/home\/13253/.test(location.pathname) && !window.DMDL_HISTORY_LEAGUE) window.DMDL_HISTORY_LEAGUE = '22116';
  // Team art by era. MFL only keeps today's art per slot, so every past look is listed here.
  // team = team name (any capitalization), from/to = seasons (to defaults to from), h = helmet file, b = banner file.
  // A new row on an owner card appears whenever the art changes. 2014 teams only ever had helmets (no banner).
  var A = function (team, from, to, h, b) { return { team: team, from: from, to: to, helmet: h ? B + h : '', banner: b ? B + b : '' }; };
  window.DMDL_TEAM_ART = window.DMDL_TEAM_ART || [
    A('Brooklyn Warriors', 2014, 2014, 'helmet_brooklyn_warriors_2014.png', ''),
    A('Brooklyn Warriors', 2015, 2017, 'helmet_brooklyn_warriors_2015_2017.png', 'banner_brooklyn_warriors_2015_2017.png'),
    A('Brooklyn Warriors', 2018, 2023, 'helmet_brooklyn_warriors_2018_2023.png', 'banner_brooklyn_warriors_2018_2023.png'),
    A('South San Francisco Sad Sacks', 2018, 2020, 'helmet_south_san_francisco_sad_sacks_2018_2020.png', 'banner_south_san_francisco_sad_sacks_2018_2020.png'),
    A('South San Francisco Sad Sacks', 2021, 2025, 'helmet_south_san_francisco_sad_sacks_2021_2025.png', 'banner_south_san_francisco_sad_sacks_2021_2025.png'),
    A('Avila Beach Bearded Clam Divers', 2016, 2016, 'helmet_avila_beach_bearded_clam_divers_2016.png', 'banner_avila_beach_bearded_clam_divers_2016.png'),
    A('Avila Beach Bearded Clam Divers', 2017, 2017, 'helmet_avila_beach_bearded_clam_divers_2017.png', 'banner_avila_beach_bearded_clam_divers_2017.png'),
    A('San Luis Obispo Moondoggies', 2018, 2021, 'helmet_san_luis_obispo_moondoggies_2018_2021.png', 'banner_san_luis_obispo_moondoggies_2018_2021.png'),
    A('Salmon Nellas', 2016, 2018, 'helmet_salmon_nellas_2016_2018.png', 'banner_salmon_nellas_2016_2018.png'),
    A('Macon Whoopee', 2016, 2018, 'helmet_macon_whoopee_2016_2018.png', 'banner_macon_whoopee_2016_2018.png'),
    A('Tivy Valley Titty Twisters', 2017, 2017, 'helmet_tivy_valley_titty_twisters_2017.png', 'banner_tivy_valley_titty_twisters_2017.png'),
    A('San Diego Snail Trails', 2019, 2020, 'helmet_san_diego_snail_trails.png', 'banner_san_diego_snail_trails.png'),
    A('Cullowhee Burros Borrachos', 2016, 2016, 'helmet_burros_borrachos.png', 'banner_cullowhee_burros_borrachos.png'),
    A('Folsom Burros Borrachos', 2014, 2015, 'helmet_burros_borrachos.png', 'banner_folsom_burros_borrachos.png')
  ];
  window.DMDL_TRANS_SNAPSHOT = window.DMDL_TRANS_SNAPSHOT || B + 'dmdl_trans_snapshot.json';
  window.DMDL_HISTORY_SNAPSHOT = window.DMDL_HISTORY_SNAPSHOT || B + 'dmdl_history_snapshot.json';
  window.DMDL_DRAFT_SNAPSHOT = window.DMDL_DRAFT_SNAPSHOT || B + 'dmdl_draft_snapshot.json';
  // Start the two data files downloading now, alongside the scripts.
  [window.DMDL_HISTORY_SNAPSHOT, window.DMDL_TRANS_SNAPSHOT].forEach(function (u) {
    try { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.href = u; l.crossOrigin = 'anonymous'; document.head.appendChild(l); } catch (e) {}
  });
  // Load the three scripts in parallel but run them in order.
  ['dmdl_history_core.js', 'dmdl_history_calc.js', 'dmdl_records_tab.js'].forEach(function (f) {
    var s = document.createElement('script'); s.src = B + f; s.async = false; document.head.appendChild(s);
  });
})();
