/* DMDL Player Headshots v4 (our own copy, hosted on GitHub Pages).
   Loaded by one line in the league's "Player Headshots" home page message.
   Photo chain (v4, Dec 20): 1) ESPN headshot, keyed by the espn_id in MFL's own player export (transparent PNG, same framing for everyone);
   2) MFL's own photo (/player_photos_2014/<id>_thumb.jpg); 3) silhouette. ESPN's images are hotlinked, not copied, and are unlicensed but widely tolerated
   for a private non-commercial league (see claude/DMDL_Player_Photo_Sources.md). If ESPN changes anything the chain falls back to MFL's photo.
   The id map (MFL id to ESPN id) comes from MFL's players export, fetched at most once a day and kept in localStorage.
   No team logo on the photo (removed Dec 19; team and position are written beside the name). Styles are injected here.
   Runs once even if the message is set to show in both header and footer.
   To roll back to the MFL-only photos: set USE_ESPN to false. */
(function () {
  if (window.__dmdlHeadshots) return;
  window.__dmdlHeadshots = true;

  // ---- Config (one place to change things) ----
  var USE_ESPN = true;
  var ESPN_URL = 'https://a.espncdn.com/combiner/i?img=/i/headshots/nfl/players/full/{id}.png&w=96&h=70';
  var MFL_PHOTO = '/player_photos_2014/{id}_thumb.jpg'; // MFL's own photos, same site as the league
  var MAP_KEY = 'dmdl_espn_map_v1', MAP_TTL = 24 * 60 * 60 * 1000; // MFL asks for the player list no more than once a day
  var P = { red: '#c8102e', amber: '#f6a73c', amberHi: '#ffd08a', white: '#e6e8ec', backdrop: '#e6e8ec' };
  var ESPN_MAP = null; // MFL id -> ESPN id
  // Team logos: our own copies on GitHub Pages, named by MFL team code. Set USE_LOGOS false to hide them.
  var USE_LOGOS = true;
  var LOGO_URL = 'https://synergy327.github.io/DMDL-Helmets/dmdl_nfl_{code}.png';
  var LOGO_CODES = ' ari atl bal buf car chi cin cle dal den det gbp hou ind jac kcc lac lar lvr mia min nep nos nyg nyj phi pit sea sfo tbb ten was ';
  P.chip = P.backdrop; // logo chip uses the same color as the headshot backdrop, so one value controls both (dark logos stay visible)

  var css = [
    '.dmdl-hs{box-sizing:border-box;width:45px;height:45px;border-radius:50%;border:2px solid ' + P.red + ';vertical-align:middle;margin-right:10px;object-fit:cover;object-position:50% 12%;background:' + P.backdrop + '}',
    'a.dmdl-link,a.dmdl-link:hover{text-decoration:none}',
    'a.dmdl-link:hover .dmdl-ln{color:' + P.amberHi + '}',
    '.dmdl-pt{display:flex;align-items:center;gap:8px}',
    '.dmdl-pw{position:relative;width:60px;height:46px;flex:none}',
    '.dmdl-ph{box-sizing:border-box;position:absolute;left:7px;top:0;width:46px;height:46px;border-radius:50%;border:2px solid ' + P.red + ';background:' + P.backdrop + ';object-fit:cover;object-position:50% 12%}',
    '.dmdl-pn{flex:1;min-width:0;line-height:1.15}',
    '.dmdl-ln{font-family:Oswald,sans-serif;font-size:17.9px;text-transform:uppercase;color:' + P.amber + ';white-space:nowrap}',
    '.dmdl-fn{font-family:Oswald,sans-serif;font-size:14.9px;text-transform:uppercase;color:' + P.white + ';white-space:nowrap}',
    '.dmdl-fn *{font-size:13px}',
    '.dmdl-tl{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:22px;height:22px;border-radius:50%;background:' + P.chip + ';vertical-align:middle;margin-right:4px}',
    '.dmdl-tl img{width:16px;height:16px;display:block}',
    '.dmdl-pd{flex:none;width:62px;text-align:center;font-family:Oswald,sans-serif;font-size:14.9px;line-height:1.3;text-transform:uppercase;color:' + P.white + '}'
  ].join('\n');
  var st = document.createElement('style');
  st.id = 'dmdl-headshots-css';
  st.textContent = css;
  document.head.appendChild(st);

  var SIL = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#2a1c16"/><circle cx="48" cy="38" r="17" fill="#b89f8a"/><path d="M14 96a34 30 0 0 1 68 0z" fill="#b89f8a"/></svg>');
  var timer = null;

  function photo(id, cls) {
    var i = new Image();
    i.className = cls;
    i.alt = '';
    i.loading = 'lazy';
    i.decoding = 'async';
    var mfl = MFL_PHOTO.replace('{id}', id);
    var espn = USE_ESPN && ESPN_MAP && ESPN_MAP[id];
    var step = 0;
    i.onerror = function () {
      step++;
      if (espn && step === 1) { i.src = mfl; return; }
      i.onerror = null;
      i.src = SIL;
    };
    i.src = espn ? ESPN_URL.replace('{id}', espn) : mfl;
    return i;
  }

  // MFL id -> ESPN id, from MFL's own players export. Cached for a day.
  function loadMap(cb) {
    if (!USE_ESPN) return cb();
    try {
      var c = JSON.parse(localStorage.getItem(MAP_KEY) || 'null');
      if (c && c.m && Date.now() - c.t < MAP_TTL) { ESPN_MAP = c.m; return cb(); }
    } catch (e) {}
    var yr = (location.pathname.match(/\/(\d{4})\//) || [])[1] || new Date().getFullYear();
    var lg = (location.search.match(/[?&]L=(\d+)/) || location.pathname.match(/\/home\/(\d+)/) || [])[1] || '';
    fetch('/' + yr + '/export?TYPE=players&DETAILS=1&JSON=1' + (lg ? '&L=' + lg : ''), { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var m = {};
        [].concat((j.players && j.players.player) || []).forEach(function (p) { if (p.espn_id) m[p.id] = p.espn_id; });
        ESPN_MAP = m;
        try { localStorage.setItem(MAP_KEY, JSON.stringify({ t: Date.now(), m: m })); } catch (e) {}
        cb();
      })
      .catch(function () { cb(); }); // no map: MFL photos only
  }

  function add() {
    var full = document.body.id === 'body_options_07';
    document.querySelectorAll('table.report td a[class*="position_"][href*="P="]').forEach(function (a) {
      if (a.dataset.hs) return;
      if (a.closest('#body_ajax_ls,#LS_TopTableHolder,.ls_other_game,thead,th')) return;
      var m = a.href.match(/[?&]P=(\d+)/);
      if (!m) return;
      a.dataset.hs = 1;
      var t = full && a.closest('td.player') && a.textContent.trim().match(/^(.+?),\s*(.+?)\s+([A-Z]{2,3})\s+([A-Z]{2,3})$/);
      if (!t) {
        a.parentNode.insertBefore(photo(m[1], 'dmdl-hs'), a);
        return;
      }
      var w = document.createElement('div');
      w.className = 'dmdl-pt';
      w.innerHTML = '<div class="dmdl-pw"></div><div class="dmdl-pn"><div class="dmdl-ln"></div><div class="dmdl-fn"></div></div><div class="dmdl-pd"><div></div><div></div></div>';
      var pw = w.querySelector('.dmdl-pw');
      pw.insertBefore(photo(m[1], 'dmdl-ph'), pw.firstChild);
      w.querySelector('.dmdl-ln').textContent = t[1];
      var fn = w.querySelector('.dmdl-fn');
      fn.textContent = t[2];
      var d = w.querySelectorAll('.dmdl-pd div');
      d[0].textContent = t[4];
      d[1].textContent = t[3];
      var code = t[3].toLowerCase();
      if (USE_LOGOS && LOGO_CODES.indexOf(' ' + code + ' ') > -1) {
        var chip = document.createElement('span');
        chip.className = 'dmdl-tl';
        var li = new Image();
        li.alt = '';
        li.onerror = function () { chip.style.display = 'none'; };
        li.src = LOGO_URL.replace('{code}', code);
        chip.appendChild(li);
        d[1].insertBefore(chip, d[1].firstChild);
      }
      var n = a.nextSibling;
      while (n) {
        var nx = n.nextSibling;
        if (n.nodeType === 1 && n.tagName === 'A') break;
        if ((n.textContent || '').trim() || (n.nodeType === 1 && n.tagName !== 'BR')) {
          fn.appendChild(document.createTextNode(' '));
          fn.appendChild(n);
        }
        n = nx;
      }
      a.textContent = '';
      a.classList.add('dmdl-link');
      a.appendChild(w);
    });
  }

  function queue() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; add(); }, 150);
  }

  function start() {
    // Submit Lineup page: also load our lineup enhancements (dmdl_lineup.js). Set LINEUP_JS to '' to switch it off.
    var LINEUP_JS = 'https://synergy327.github.io/DMDL-Helmets/dmdl_lineup.js';
    if (LINEUP_JS && document.body.id === 'body_lineup') {
      var ls = document.createElement('script');
      ls.src = LINEUP_JS;
      document.head.appendChild(ls);
    }
    loadMap(function () {
      add();
      new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
