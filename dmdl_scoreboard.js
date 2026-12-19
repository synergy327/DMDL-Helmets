/* DMDL Live Scoring page: swap the small preview icons for each team's helmet.
   Loaded by the "Updated Scoreboard" home page message (Header and Footer both checked, so this
   file can load twice; the guard below makes the second load do nothing).
   The scoreboard redraws itself during live games and can reset the picture without adding or
   removing anything, so this watches for added elements, watches for the picture source
   changing, and also re-checks once a second as a backup.
   The scoreboard sizes and spacing live in the skin (DMDL_skin.css), not here. */
(function () {
  if (window.__dmdlScoreboard) return;
  window.__dmdlScoreboard = true;

  var base = 'https://synergy327.github.io/DMDL-Helmets/';
  var map = {
    '0001': 'clayton_cochinos',
    '0002': 'minkler_motor_boaters',
    '0003': 'concord_slurricanes',
    '0004': 'west_pittsburg_wolfes',
    '0005': 'san_francisco_samurai',
    '0006': 'sacramento_butt_thunder',
    '0007': 'pleasant_hill_rapscallions',
    '0008': 'placerville_beerdawgs',
    '0009': 'dublin_hooligans',
    '0010': 'stockton_lightning',
    '0011': 'fresno_firebrands',
    '0012': 'kissimmee_buttcheeks'
  };

  function swap() {
    var imgs = document.querySelectorAll('img.ls_og_icon');
    for (var k = 0; k < imgs.length; k++) {
      var m = /franchise_icon(\d{4})/.exec(imgs[k].src);
      if (m && map[m[1]]) { imgs[k].src = base + map[m[1]] + '.png'; }
    }
  }

  function start() {
    /* only the Live Scoring page has the preview icons; do nothing (and watch nothing) elsewhere */
    if (!document.getElementById('body_ajax_ls')) return;
    swap();
    new MutationObserver(swap).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    setInterval(swap, 1000);
  }

  if (document.body) { start(); } else { document.addEventListener('DOMContentLoaded', start); }
})();
