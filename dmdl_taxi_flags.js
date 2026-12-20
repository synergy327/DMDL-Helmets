/* DMDL Taxi Squad flags (our own file, hosted on GitHub Pages).
   Marks Taxi Squad players who break or are close to breaking the bylaws, anywhere their name shows
   (rosters, lineups, live scoring, transactions). Read only: it never changes the league.
   Rules from the DMDL bylaws, section 4B:
   - A Taxi Squad player over 150 fantasy points for Weeks 1 to 17 (full season total, whoever rostered him)
     must be promoted within 24 hours. Red pill: "TAXI 150+ PROMOTE".
   - A player gets the season he is added plus two more (3 seasons), then must be promoted or dropped when the
     league rolls into the next season. We use his NFL draft year as the start of the clock (a taxi player has to be a
     true rookie when added), so this is a close estimate, not MFL's own record. Amber pill in his third season:
     "LAST TAXI YEAR". Red pill if the third season is already over: "PAST 3 SEASONS".
   - Amber pill "NEAR 150" at 135 points or more, as a heads up.
   Data comes from MFL's own exports on the same page (no key): rosters, season player scores, player details.
   On the league home page it also draws a small "Taxi Watch" box at the top listing every flagged player
   with his team, points and the rule he is tripping (red first).
   If anything fails to load it does nothing. Safe to load twice. */
(function () {
  if (window.__dmdlTaxi) return;
  window.__dmdlTaxi = true;

  var OVER = window.__dmdlTaxiOver || 150;
  var NEAR = window.__dmdlTaxiNear || 135;
  var path = location.pathname.match(/\/(\d{4})\//);
  var year = path ? parseInt(path[1], 10) : new Date().getFullYear();
  var lm = location.search.match(/[?&]L=(\d+)/);
  var league = (typeof window.league_id !== 'undefined' && window.league_id) || (lm && lm[1]) || (location.pathname.match(/\/home\/(\d+)/) || [])[1];
  if (!league) return;

  var css = [
    'a.dm-tx::after{display:inline-block;margin-left:6px;padding:1px 5px;border-radius:2px;font:700 9px/1.4 Oswald,Arial,sans-serif;letter-spacing:.8px;text-transform:uppercase;vertical-align:middle;white-space:nowrap}',
    'a.dm-tx-over::after{content:"Taxi 150+ promote";background:#ff3b30;color:#fff}',
    'a.dm-tx-past::after{content:"Past 3 seasons";background:#ff3b30;color:#fff}',
    'a.dm-tx-last::after{content:"Last taxi year";border:1px solid #f6a73c;color:#f6a73c}',
    'a.dm-tx-near::after{content:"Near 150";border:1px solid #f6a73c;color:#f6a73c}',
    'a.dm-tx-over,a.dm-tx-past{color:#ff3b30 !important}',
    '#dm-taxi-watch{background:#141214;border:1px solid #2a282c;border-left:3px solid #c8102e;margin:8px 0 12px;padding:8px 14px;font-family:Oswald,Arial,sans-serif;color:#e6e8ec}',
    '#dm-taxi-watch .t{font:600 11px/1 Oswald,Arial,sans-serif;letter-spacing:2px;color:#8a8d93;text-transform:uppercase;margin:0 0 6px}',
    '#dm-taxi-watch .r{display:flex;align-items:center;gap:10px;padding:3px 0;font-size:13px}',
    '#dm-taxi-watch .r b{flex:0 0 150px;font-weight:600}',
    '#dm-taxi-watch .r span.n{color:#8a8d93;flex:1}',
    '#dm-taxi-watch .p{display:inline-block;min-width:112px;text-align:center;padding:1px 5px;border-radius:2px;font:700 9px/1.5 Oswald,Arial,sans-serif;letter-spacing:.8px;text-transform:uppercase;white-space:nowrap}',
    '#dm-taxi-watch .p.red{background:#ff3b30;color:#fff}',
    '#dm-taxi-watch .p.amb{border:1px solid #f6a73c;color:#f6a73c}',
    '#dm-taxi-watch .ok{color:#8a8d93;font-size:13px}'
  ].join('\n');
  var st = document.createElement('style');
  st.id = 'dmdl-taxi-css';
  st.textContent = css;
  document.head.appendChild(st);

  var flags = null, timer = null;

  function getJSON(type, extra, yr) {
    var url = '/' + (yr || year) + '/export?TYPE=' + type + '&L=' + league + (extra || '') + '&JSON=1';
    return fetch(url, { credentials: 'same-origin' }).then(function (r) { return r.json(); });
  }
  function arr(x) { return x === undefined || x === null ? [] : [].concat(x); }

  function load() {
    return getJSON('rosters').then(function (R) {
      var ids = [], owner = {};
      arr(R.rosters && R.rosters.franchise).forEach(function (f) {
        arr(f.player).forEach(function (p) { if (/TAXI/i.test(p.status || '')) { ids.push(p.id); owner[p.id] = f.id; } });
      });
      if (!ids.length) { flags = {}; return; }
      return Promise.all([
        getJSON('playerScores', '&W=YTD&YEAR=' + year + '&PLAYERS=' + ids.join(',')),
        getJSON('players', '&DETAILS=1&PLAYERS=' + ids.join(',')),
        getJSON('league'),
        getJSON('playerScores', '&W=YTD&YEAR=' + (year - 1) + '&PLAYERS=' + ids.join(','), year - 1).catch(function () { return {}; })
      ]).then(function (res) {
        var team = {};
        arr(res[2].league && res[2].league.franchises && res[2].league.franchises.franchise).forEach(function (f) { team[f.id] = f.name; });
        var score = {}, draft = {}, name = {};
        var total = 0;
        arr(res[0].playerScores && res[0].playerScores.playerScore).forEach(function (p) { score[p.id] = parseFloat(p.score) || 0; total += score[p.id]; });
        // Offseason: the new year has no scores yet, so use last season's totals for the 150 test.
        // That keeps a Week 17 crossing flagged until he is promoted in February.
        if (total === 0) {
          score = {};
          arr(res[3].playerScores && res[3].playerScores.playerScore).forEach(function (p) { score[p.id] = parseFloat(p.score) || 0; });
        }
        arr(res[1].players && res[1].players.player).forEach(function (p) { draft[p.id] = parseInt(p.draft_year, 10) || 0; name[p.id] = p.name; });
        flags = {};
        ids.forEach(function (id) {
          var pts = score[id] || 0, dy = draft[id] || 0, cls = '';
          if (pts >= OVER) cls = 'dm-tx-over';
          else if (dy && year > dy + 2) cls = 'dm-tx-past';
          else if (dy && year === dy + 2) cls = 'dm-tx-last';
          else if (pts >= NEAR) cls = 'dm-tx-near';
          if (cls) flags[id] = { cls: cls, pts: pts, dy: dy, name: name[id] || '', team: team[owner[id]] || '' };
        });
      });
    });
  }

  function mark() {
    if (!flags) return;
    var links = document.querySelectorAll('a[href*="P="]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.getAttribute('data-tx')) continue;
      var m = a.getAttribute('href').match(/[?&]P=(\d+)/);
      if (!m) continue;
      a.setAttribute('data-tx', '1');
      var f = flags[m[1]];
      if (!f) continue;
      a.classList.add('dm-tx', f.cls);
      a.title = 'Taxi Squad: ' + f.pts.toFixed(1) + ' pts this season' + (f.dy ? ', drafted ' + f.dy : '');
    }
  }

  function plain(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  function fixName(n) { var m = /^(.+?),\s*(.+)$/.exec(n || ''); return m ? m[2] + ' ' + m[1] : (n || ''); }

  function watch() {
    if (!flags || !/\/home\//.test(location.pathname)) return;
    var box = document.getElementById('dm-taxi-watch');
    if (!box) {
      var host = document.getElementById('withmenus') || document.getElementById('contentframe');
      if (!host) return;
      box = document.createElement('div');
      box.id = 'dm-taxi-watch';
      host.insertBefore(box, host.firstChild);
    }
    var order = { 'dm-tx-over': 0, 'dm-tx-past': 1, 'dm-tx-last': 2, 'dm-tx-near': 3 };
    var label = { 'dm-tx-over': ['red', 'Taxi 150+ promote', 'over 150 points, promote within 24 hours'], 'dm-tx-past': ['red', 'Past 3 seasons', 'third taxi season is over, promote or drop'], 'dm-tx-last': ['amb', 'Last taxi year', 'third taxi season, promote or drop at rollover'], 'dm-tx-near': ['amb', 'Near 150', 'close to the 150 point limit'] };
    var list = [];
    for (var id in flags) list.push(flags[id]);
    list.sort(function (a, b) { return (order[a.cls] - order[b.cls]) || (b.pts - a.pts); });
    var h = '<div class="t">Taxi Watch</div>';
    if (!list.length) h += '<div class="ok">No Taxi Squad player is over a limit right now.</div>';
    for (var i = 0; i < list.length; i++) {
      var f = list[i], l = label[f.cls];
      h += '<div class="r"><span class="p ' + l[0] + '">' + l[1] + '</span><b>' + plain(fixName(f.name)) + '</b><span class="n">' + plain(f.team) + ' &middot; ' + f.pts.toFixed(1) + ' pts &middot; ' + l[2] + '</span></div>';
    }
    if (box.getAttribute('data-h') !== h) { box.innerHTML = h; box.setAttribute('data-h', h); }
  }

  function queue() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; try { mark(); watch(); } catch (e) {} }, 200);
  }

  load().then(function () {
    mark();
    try { watch(); } catch (e) {}
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
  }).catch(function () {});
})();
