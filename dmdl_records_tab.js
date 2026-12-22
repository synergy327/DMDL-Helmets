/* DMDL Record Book: the Historical League Records screen (our own version).
   Needs dmdl_history_core.js (data) and dmdl_history_calc.js (math), loaded before this file.
   Mounts in <div id="dmdl-records"></div>. Test league only until Mike says roll it out. */
(function () {
  'use strict';
  var ENABLED = true;
  if (!ENABLED || window.__dmdlRecordsTab) return;
  window.__dmdlRecordsTab = true;

  var P = { red: '#c8102e', amber: '#f6a73c', amberHi: '#ffd08a', white: '#e6e8ec', silver: '#c9ccd1', mute: '#a9adb5',
            panel: '#141214', line: '#2a262b', ok: '#5fe39a', black: '#0b0a0b' };
  var view = 'overall', kind = 'all', rows = 10, pts = 'all', activeOnly = false;
  var root, data, calc;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function f2(n) { return (Math.round(n * 100) / 100).toFixed(2); }
  function rec(w, l, t) { return w + '-' + l + '-' + t; }
  function pct(p) { return p.toFixed(3).replace(/^0/, ''); }

  var css = '' +
    '#dmdl-records{font-family:Oswald,"Arial Narrow",Arial,sans-serif;color:' + P.white + ';background:' + P.black + ';border:1px solid ' + P.line + ';border-radius:6px;padding:14px;margin:8px 0}' +
    '#dmdl-records *{box-sizing:border-box}' +
    '#dmdl-records .rb-head{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:10px}' +
    '#dmdl-records h2{margin:0;font-size:24px;letter-spacing:2px;text-transform:uppercase;color:' + P.white + ';border-left:4px solid ' + P.red + ';padding-left:10px}' +
    '#dmdl-records .rb-sub{color:' + P.mute + ';font-size:12px;letter-spacing:1px;text-transform:uppercase}' +
    '#dmdl-records .rb-nav,#dmdl-records .rb-filters{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}' +
    '#dmdl-records button,#dmdl-records select{font-family:inherit;font-size:13px;letter-spacing:1px;text-transform:uppercase;background:' + P.panel + ';color:' + P.silver + ';border:1px solid ' + P.line + ';border-radius:4px;padding:7px 12px;cursor:pointer}' +
    '#dmdl-records button.on{background:' + P.red + ';color:#fff;border-color:' + P.red + '}' +
    '#dmdl-records .rb-filters button.on{background:' + P.amber + ';color:' + P.black + ';border-color:' + P.amber + '}' +
    '#dmdl-records .rb-box{background:' + P.panel + ';border:1px solid ' + P.line + ';border-radius:6px;margin:12px 0;overflow:hidden}' +
    '#dmdl-records .rb-box h3{margin:0;padding:9px 14px;font-size:15px;letter-spacing:2px;text-transform:uppercase;color:' + P.amberHi + ';border-bottom:1px solid ' + P.line + ';background:#1b181b}' +
    '#dmdl-records .rb-scroll{overflow-x:auto}' +
    '#dmdl-records table{border-collapse:collapse;width:100%;font-size:14px}' +
    '#dmdl-records th{font-weight:400;text-align:left;color:' + P.mute + ';font-size:12px;letter-spacing:1px;text-transform:uppercase;padding:7px 10px;border-bottom:1px solid ' + P.line + ';white-space:nowrap}' +
    '#dmdl-records td{padding:7px 10px;border-bottom:1px solid #1d1a1e;white-space:nowrap}' +
    '#dmdl-records tr:last-child td{border-bottom:0}' +
    '#dmdl-records td.n,#dmdl-records th.n{text-align:right}' +
    '#dmdl-records td.rk{color:' + P.mute + ';width:34px}' +
    '#dmdl-records .own{display:inline-flex;align-items:center;gap:8px}' +
    '#dmdl-records .own img{width:30px;height:11px;object-fit:contain}' +
    '#dmdl-records .own small{color:' + P.mute + ';font-size:11px;margin-left:4px}' +
    '#dmdl-records .hi{color:' + P.amberHi + '}' +
    '#dmdl-records .up{background:rgba(95,227,154,.14)}' +
    '#dmdl-records .dn{background:rgba(200,16,46,.16)}' +
    '#dmdl-records .act{color:' + P.black + ';background:' + P.amber + ';border-radius:3px;padding:1px 6px;font-size:11px;letter-spacing:1px;margin-left:6px}' +
    '#dmdl-records .rb-prog{height:6px;background:' + P.line + ';border-radius:3px;overflow:hidden;margin:8px 0}' +
    '#dmdl-records .rb-prog i{display:block;height:100%;background:' + P.red + '}' +
    '#dmdl-records .rb-note{color:' + P.mute + ';font-size:12px;margin:8px 2px}' +
    '#dmdl-records .rb-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}' +
    '@media(max-width:800px){#dmdl-records .rb-two{grid-template-columns:1fr}#dmdl-records h2{font-size:20px}#dmdl-records td,#dmdl-records th{padding:6px 8px}}';

  function style() {
    if (document.getElementById('dmdl-records-css')) return;
    var s = document.createElement('style'); s.id = 'dmdl-records-css'; s.textContent = css; document.head.appendChild(s);
  }

  // ---------- names and pictures ----------
  function ownerObj(k) { return data.owners[k] || { display: k, seasons: [] }; }
  function last(k) { var s = ownerObj(k).seasons; return s[s.length - 1] || {}; }
  function ownerName(k) { return ownerObj(k).display || k; }
  function shortName(k) { var n = ownerName(k).split(' '); return n.length > 1 ? n[0] + ' ' + n[n.length - 1].charAt(0) + '.' : n[0]; }
  function ownerCell(k, team) {
    var l = last(k), img = l.icon ? '<img src="' + esc(l.icon) + '" alt="" onerror="this.style.display=\'none\'">' : '';
    return '<span class="own">' + img + '<span>' + esc(ownerName(k)) + (team === false ? '' : '<small>' + esc(l.team || '') + '</small>') + '</span></span>';
  }
  function isActive(k) { var s = ownerObj(k).seasons, y = data.years[data.years.length - 1]; return s.some(function (x) { return x.y === y; }); }
  function shown(k) { return !activeOnly || isActive(k); }
  function complete(y) {
    var latest = data.years[data.years.length - 1];
    if (y < latest) return true;
    var s = data.seasons[y], mx = 0;
    data.games.forEach(function (g) { if (g.y === y && g.a.r !== '' && g.w > mx) mx = g.w; });
    return mx >= s.endWeek;
  }
  function seasonTip(k, y) {
    var s = ownerObj(k).seasons.filter(function (x) { return x.y === y; })[0];
    return s ? s.team : '';
  }

  // ---------- views ----------
  function viewOverall() {
    var list = calc.overall(data.games, kind).filter(function (o) { return shown(o.owner); });
    var yrs = data.years.slice().reverse();
    var h = '<div class="rb-box"><h3>Overall record</h3><div class="rb-scroll"><table><tr><th>#</th><th>Owner</th><th class="n">W-L-T</th><th class="n">Pct</th><th class="n">GP</th><th class="n">PF</th><th class="n">PA</th>';
    yrs.forEach(function (y) { h += '<th class="n">' + y + '</th>'; });
    h += '</tr>';
    list.forEach(function (o, i) {
      h += '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(o.owner) + '</td><td class="n hi">' + rec(o.w, o.l, o.t) + '</td><td class="n">' + pct(o.pct) + '</td><td class="n">' + o.gp + '</td><td class="n">' + Math.round(o.pf).toLocaleString() + '</td><td class="n">' + Math.round(o.pa).toLocaleString() + '</td>';
      yrs.forEach(function (y) {
        var s = o.seasons[y];
        if (!s) { h += '<td class="n" style="color:' + P.line + '">-</td>'; return; }
        var gp = s.w + s.l + s.t, p = gp ? (s.w + s.t / 2) / gp : 0;
        h += '<td class="n ' + (p >= 0.65 ? 'up' : p <= 0.35 ? 'dn' : '') + '" title="' + esc(seasonTip(o.owner, y)) + '">' + rec(s.w, s.l, s.t) + '</td>';
      });
      h += '</tr>';
    });
    return h + '</table></div></div><div class="rb-note">Records are by owner. A team that changed hands counts for the owner who ran it that year. Season columns show the record in the games selected above.</div>';
  }

  function viewSeries() {
    var ov = calc.overall(data.games, kind).filter(function (o) { return shown(o.owner); });
    var m = calc.series(data.games, kind), keys = ov.map(function (o) { return o.owner; });
    var h = '<div class="rb-box"><h3>Series record (head to head)</h3><div class="rb-scroll"><table><tr><th>Owner</th>';
    keys.forEach(function (k) { h += '<th class="n" title="' + esc(ownerName(k)) + '">' + esc(shortName(k)) + '</th>'; });
    h += '<th class="n">Total</th></tr>';
    keys.forEach(function (a) {
      var tw = 0, tl = 0, tt = 0;
      h += '<tr><td>' + ownerCell(a, false) + '</td>';
      keys.forEach(function (b) {
        if (a === b) { h += '<td class="n" style="background:#0f0d0f"></td>'; return; }
        var c = (m[a] || {})[b];
        if (!c) { h += '<td class="n" style="color:' + P.line + '">-</td>'; return; }
        tw += c.w; tl += c.l; tt += c.t;
        h += '<td class="n ' + (c.w > c.l ? 'up' : c.w < c.l ? 'dn' : '') + '" title="PF ' + f2(c.pf) + '  PA ' + f2(c.pa) + '">' + c.w + '-' + c.l + (c.t ? '-' + c.t : '') + '</td>';
      });
      h += '<td class="n hi">' + rec(tw, tl, tt) + '</td></tr>';
    });
    return h + '</table></div></div><div class="rb-note">Read across: the row owner\'s record against the column owner. Green means the row owner leads the series.</div>';
  }

  function table(title, head, body) {
    return '<div class="rb-box"><h3>' + esc(title) + '</h3><div class="rb-scroll"><table><tr>' + head + '</tr>' + body + '</table></div></div>';
  }
  function th(arr) { return arr.map(function (x) { return '<th' + (x.charAt(0) === '#' ? ' class="n"' : '') + '>' + esc(x.replace(/^#/, '')) + '</th>'; }).join(''); }

  function viewPoints() {
    var out = '<div class="rb-filters">' +
      ['all|All seasons', 'season|Single season', 'week|Single week'].map(function (s) { var p = s.split('|'); return '<button data-pts="' + p[0] + '" class="' + (pts === p[0] ? 'on' : '') + '">' + p[1] + '</button>'; }).join('') + '</div>';
    var pair = [];
    if (pts === 'all') {
      var t = calc.allSeasonTotals(data.games, kind).filter(function (r) { return shown(r.owner); });
      [['Most points scored', 'desc'], ['Fewest points scored', 'asc']].forEach(function (d) {
        var l = calc.top(t, 'pts', rows, d[1]);
        pair.push(table(d[0] + ' (all seasons)', th(['#', 'Owner', '#Seasons', '#Avg', '#Points']),
          l.map(function (r, i) { return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td class="n">' + r.seasons + '</td><td class="n">' + f2(r.avg) + '</td><td class="n hi">' + f2(r.pts) + '</td></tr>'; }).join('')));
      });
    } else if (pts === 'season') {
      var s = calc.seasonTotals(data.games, kind).filter(function (r) { return shown(r.owner) && complete(r.y); });
      [['Most points in a season', 'desc'], ['Fewest points in a season', 'asc']].forEach(function (d) {
        var l = calc.top(s, 'pts', rows, d[1]);
        pair.push(table(d[0], th(['#', 'Owner', 'Year', '#Games', '#Points']),
          l.map(function (r, i) { return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td>' + r.y + '</td><td class="n">' + r.gp + '</td><td class="n hi">' + f2(r.pts) + '</td></tr>'; }).join('')));
      });
    } else {
      var w = calc.weekScores(data.games, kind).filter(function (r) { return shown(r.owner); });
      [['Most points in a week', 'desc'], ['Fewest points in a week', 'asc']].forEach(function (d) {
        var l = calc.top(w, 'pts', rows, d[1]);
        pair.push(table(d[0], th(['#', 'Owner', 'Year', 'Week', '#Points', 'Against']),
          l.map(function (r, i) { return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td>' + r.y + '</td><td>' + r.w + '</td><td class="n hi">' + f2(r.pts) + '</td><td>' + esc(shortName(r.vs)) + '</td></tr>'; }).join('')));
      });
    }
    return out + '<div class="rb-two">' + pair.join('') + '</div>';
  }

  function streakRow(r, i) {
    return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td class="n hi">' + r.len + '</td><td>' + r.from.y + ' wk ' + r.from.w + '</td><td>' + r.to.y + ' wk ' + r.to.w + (r.active ? '<span class="act">ACTIVE</span>' : '') + '</td></tr>';
  }

  function viewMisc() {
    var g = calc.gameRows(data.games, kind).filter(function (r) { return shown(r.winner) && shown(r.loser); });
    var st = calc.streaks(data.games, kind);
    st.winning = st.winning.filter(function (r) { return shown(r.owner); });
    st.losing = st.losing.filter(function (r) { return shown(r.owner); });
    function gameTbl(title, key, dir, extra) {
      var l = calc.top(g, key, rows, dir);
      return table(title, th(['#', 'Winner', '#Pts', 'Loser', '#Pts', 'Year', 'Week', extra]),
        l.map(function (r, i) {
          return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.winner, false) + '</td><td class="n">' + f2(r.winPts) + '</td><td>' + ownerCell(r.loser, false) + '</td><td class="n">' + f2(r.losePts) + '</td><td>' + r.y + '</td><td>' + r.w + '</td><td class="n hi">' + f2(r[key]) + '</td></tr>';
        }).join(''));
    }
    var sh = th(['#', 'Owner', '#Games', 'From', 'To']);
    return '<div class="rb-two">' +
      gameTbl('Most combined points in a game', 'combined', 'desc', '#Combined') + gameTbl('Fewest combined points in a game', 'combined', 'asc', '#Combined') +
      gameTbl('Largest point difference', 'diff', 'desc', '#Margin') + gameTbl('Smallest point difference', 'diff', 'asc', '#Margin') +
      table('Longest winning streaks', sh, st.winning.slice(0, rows).map(streakRow).join('')) +
      table('Longest losing streaks', sh, st.losing.slice(0, rows).map(streakRow).join('')) +
      '</div><div class="rb-note">Streaks run across seasons: a streak that starts late in one year and keeps going into the next is one streak. A tie ends it. Bye weeks do not.</div>';
  }

  // ---------- shell ----------
  function shell(inner) {
    var nav = [['overall', 'Overall'], ['series', 'Series'], ['points', 'Team points'], ['misc', 'Misc and streaks']].map(function (v) {
      return '<button data-view="' + v[0] + '" class="' + (view === v[0] ? 'on' : '') + '">' + v[1] + '</button>';
    }).join('');
    var fl = [['all', 'All games'], ['reg', 'Regular season'], ['post', 'Playoffs']].map(function (v) {
      return '<button data-kind="' + v[0] + '" class="' + (kind === v[0] ? 'on' : '') + '">' + v[1] + '</button>';
    }).join('');
    var sel = '<select data-rows>' + [10, 25, 50].map(function (n) { return '<option value="' + n + '"' + (rows === n ? ' selected' : '') + '>Top ' + n + '</option>'; }).join('') + '</select>' +
      '<button data-active class="' + (activeOnly ? 'on' : '') + '">Current owners only</button>';
    var yrs = data ? data.years[0] + ' to ' + data.years[data.years.length - 1] : '';
    return '<div class="rb-head"><h2>Record Book</h2><span class="rb-sub">' + esc(yrs) + '</span></div>' +
      '<div class="rb-nav">' + nav + '</div><div class="rb-filters">' + fl + sel + '</div>' + inner;
  }

  function render() {
    var inner = view === 'series' ? viewSeries() : view === 'points' ? viewPoints() : view === 'misc' ? viewMisc() : viewOverall();
    var errs = data.errors.length ? '<div class="rb-note">Some seasons could not load: ' + esc(data.errors.join('; ')) + '</div>' : '';
    root.innerHTML = shell(inner + errs);
  }

  function renderLoading() {
    var s = window.DMDLHistory.state, p = s.total ? Math.round(100 * s.done / s.total) : 3;
    root.innerHTML = '<div class="rb-head"><h2>Record Book</h2></div><div class="rb-sub">Building the record book</div>' +
      '<div class="rb-prog"><i style="width:' + p + '%"></i></div><div class="rb-note">' + esc(s.msg || 'Starting') + '. The first visit takes a few minutes while we read every past season. After that it opens right away.</div>';
  }

  function onClick(e) {
    var t = e.target.closest('button'); if (!t || !data) return;
    if (t.hasAttribute('data-view')) view = t.getAttribute('data-view');
    else if (t.hasAttribute('data-kind')) kind = t.getAttribute('data-kind');
    else if (t.hasAttribute('data-pts')) pts = t.getAttribute('data-pts');
    else if (t.hasAttribute('data-active')) activeOnly = !activeOnly;
    else return;
    render();
  }
  function onChange(e) { if (e.target.hasAttribute && e.target.hasAttribute('data-rows')) { rows = parseInt(e.target.value, 10); render(); } }

  function start() {
    root = document.getElementById('dmdl-records');
    if (!root || !window.DMDLHistory || !window.DMDLHistoryCalc) return false;
    calc = window.DMDLHistoryCalc;
    style();
    root.addEventListener('click', onClick); root.addEventListener('change', onChange);
    window.DMDLHistory.onProgress(function () { if (!data) renderLoading(); });
    renderLoading();
    window.DMDLHistory.load().then(function (d) { data = d; render(); try { window.DMDLHistory.startLive(function (nd) { data = nd; render(); }); } catch (e) {} }).catch(function (e) {
      root.innerHTML = '<div class="rb-note">The record book could not load: ' + esc(e && e.message) + '</div>';
    });
    return true;
  }

  var tries = 0;
  (function wait() { if (start() || ++tries > 60) return; setTimeout(wait, 250); })();
})();
