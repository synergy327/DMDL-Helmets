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
  var view = 'highlights', kind = 'reg', rows = 10, pts = 'all', activeOnly = false;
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
    '#dmdl-records button.rb-hof{background:' + P.amber + ';color:' + P.black + ';border-color:' + P.amber + ';font-weight:600}#dmdl-records button.rb-hof:hover{background:' + P.amberHi + '}' +
    '#dmdl-records button.on{background:' + P.red + ';color:#fff;border-color:' + P.red + '}' +
    '#dmdl-records .rb-filters button.on{background:' + P.amber + ';color:' + P.black + ';border-color:' + P.amber + '}' +
    '#dmdl-records .rb-hg{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;padding:10px}' +
    '#dmdl-records .rb-hc{position:relative}#dmdl-records .rb-hn{position:absolute;top:7px;right:8px;font-size:10px;font-weight:700;letter-spacing:.06em;background:' + P.amber + ';color:' + P.black + ';border-radius:6px;padding:0 6px}' +
    '#dmdl-records .rb-hc{background:rgba(255,255,255,.04);border:1px solid ' + P.line + ';border-radius:6px;padding:8px 10px;cursor:pointer}#dmdl-records .rb-hc:hover{border-color:' + P.amber + '}' +
    '#dmdl-records .rb-hc .k{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:' + P.mute + ';margin:0}#dmdl-records .rb-hc .v{font-size:20px;font-weight:600;color:' + P.amberHi + ';margin:2px 0 0}#dmdl-records .rb-hc .w{font-size:13px;color:' + P.white + ';margin:0}#dmdl-records .rb-hc .m{font-size:11px;color:' + P.mute + ';margin:2px 0 0}' +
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
    '#dmdl-records td.pg{min-width:34px;text-align:center;color:' + P.white + '}#dmdl-records td.pg-x{background:#1b181b}' +
    '#dmdl-records td.tl-i{white-space:normal;min-width:150px;line-height:1.35}#dmdl-records td.tl-w{color:' + P.mute + '}' +
    '#dmdl-records .tpl{cursor:pointer}#dmdl-records span.tpl:hover{text-decoration:underline;text-decoration-color:' + P.amber + '}#dmdl-records td.tpl:hover{outline:2px solid ' + P.amberHi + ';outline-offset:-2px}' +
    '#dmdl-records .rb-tpb{margin-left:auto;font-size:12px;padding:5px 10px;color:' + P.amberHi + ';border-color:' + P.amber + '}' +
    '#dmdl-records .rb-note{color:' + P.mute + ';font-size:12px;margin:8px 2px}' +
    '#dmdl-records .rb-notes{border:1px solid ' + P.line + ';border-left:3px solid ' + P.amber + ';background:#141114;border-radius:4px;margin:8px 0}' +
    '#dmdl-records button.rb-ntb{display:block;width:100%;text-align:left;background:transparent;border:0;color:' + P.amberHi + ';padding:8px 12px;letter-spacing:2px}' +
    '#dmdl-records .rb-ntbody{padding:0 12px 8px}#dmdl-records .rb-ntbody .rb-note{margin:6px 0;color:' + P.silver + ';line-height:1.45}' +
    '#dmdl-records .rb-sec{display:block;width:100%;text-align:left;background:' + P.panel + ';color:' + P.white + ';border:1px solid ' + P.line + ';border-left:3px solid ' + P.red + ';border-radius:4px;padding:9px 12px;margin:8px 0 0;cursor:pointer;font-family:inherit;font-size:15px;letter-spacing:.5px}' +
    '#dmdl-records .rb-sec small{color:' + P.mute + ';font-size:12px;margin-left:8px;letter-spacing:0}' +
    '#dmdl-records .rb-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}' +
    '#dmdl-records .rb-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;padding:10px}' +
    '#dmdl-records .rb-card{background:#0f0d10;border:1px solid ' + P.line + ';border-radius:6px;padding:10px 12px}' +
    '#dmdl-records .rb-ch{display:flex;align-items:center;gap:10px}' +
    '#dmdl-records .rb-ch img{width:48px;height:36px;object-fit:contain;flex:none}' +
    '#dmdl-records .rb-cn{font-size:17px;letter-spacing:1px;text-transform:uppercase}' +
    '#dmdl-records .rb-you{color:' + P.black + ';background:' + P.amber + ';font-size:10px;border-radius:3px;padding:1px 5px;letter-spacing:1px;font-weight:700}' +
    '#dmdl-records .rb-former{color:' + P.mute + ';font-size:10px;border:1px solid ' + P.line + ';border-radius:3px;padding:1px 5px;letter-spacing:1px}' +
    '#dmdl-records .rb-cs{margin:8px 0 4px;color:' + P.mute + ';font-size:12px;text-transform:uppercase;letter-spacing:1px}#dmdl-records .rb-cs b{color:' + P.amberHi + ';font-size:16px;margin-right:6px}' +
    '#dmdl-records .rb-ct{font-size:12px;color:' + P.silver + ';margin:4px 0 6px;line-height:1.5}' +
    '#dmdl-records .rb-teams{border-top:1px solid ' + P.line + ';margin-top:6px;padding-top:6px;font-size:12px}#dmdl-records .rb-teams div{display:flex;align-items:center;gap:6px;padding:2px 0}#dmdl-records .rb-teams div{flex-wrap:wrap}#dmdl-records .rb-teams img{display:block;object-fit:contain;cursor:zoom-in;flex:none}#dmdl-records .rb-teams img.hm{width:46px;height:34px;order:1}#dmdl-records .rb-teams img.bn{width:104px;height:39px;order:2}#dmdl-records .rb-teams span{font-size:13px;order:3}#dmdl-records .rb-teams small{order:4}#dmdl-records .rb-teams small{margin-left:auto;color:' + P.mute + '}' +
    '#dmdl-records th.srt{cursor:pointer;user-select:none}#dmdl-records th.srt:hover{color:' + P.white + '}#dmdl-records th.sd:after{content:" \\25BC";color:' + P.amber + '}#dmdl-records th.sa:after{content:" \\25B2";color:' + P.amber + '}' +
    '@media(max-width:800px){#dmdl-records .rb-two{grid-template-columns:1fr}#dmdl-records h2{font-size:20px}#dmdl-records td,#dmdl-records th{padding:6px 8px}}@media(max-width:600px){#dmdl-records .rb-hm{display:none}}';

  function style() {
    if (document.getElementById('dmdl-records-css')) return;
    var s = document.createElement('style'); s.id = 'dmdl-records-css'; s.textContent = css + css.split('#dmdl-records').join('#dmdl-pop') + '#dmdl-records .own[data-ot]{cursor:pointer}#dmdl-records .own[data-ot]:hover>span{text-decoration:underline}'; document.head.appendChild(s);
  }

  // ---------- names and pictures ----------
  function ownerObj(k) { return data.owners[k] || { display: k, seasons: [] }; }
  function last(k) { var s = ownerObj(k).seasons; return s[s.length - 1] || {}; }
  function ownerName(k) { return ownerObj(k).display || k; }
  function shortName(k) { var n = ownerName(k).split(' '); return n.length > 1 ? n[0] + ' ' + n[n.length - 1].charAt(0) + '.' : n[0]; }
  // MFL keeps one picture file per franchise slot, so an old season shows whatever the slot holds NOW.
  // We only trust a picture from the league's current file set if the same owner still holds that slot.
  // Missing art can be supplied with window.DMDL_TEAM_ART = { 'team name in lowercase': { icon: url, logo: url } }.
  function nmz(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function eraFor(team, y) {
    var list = window.DMDL_TEAM_ART || [], n = nmz(team);
    if (!Array.isArray(list)) list = Object.keys(list).map(function (t) { return { team: t, from: 0, to: 9999, helmet: list[t].icon || '', banner: list[t].logo || '' }; });
    for (var i = 0; i < list.length; i++) {
      var e = list[i], en = nmz(e.team), to = e.to || e.from || 0;
      if (en && (en === n || n.indexOf(en) === 0 || en.indexOf(n) === 0) && y >= (e.from || 0) && y <= to) return { era: en + '|' + (e.from || 0), helmet: e.helmet || '', banner: e.banner || '' };
    }
    return null;
  }
  // Returns { helmet, banner, era }. MFL stores the mini banner in its "icon" file and the helmet in its "logo" file.
  function art(k, x) {
    var ov = eraFor(x.team, x.y);
    if (ov) return ov;
    var ls = data.seasons[data.years[data.years.length - 1]], cf = ls && ls.franchises[x.f];
    function ok(u) { return !!u && (u.indexOf(ls.league + '_franchise') < 0 || (cf && cf.ownerKey === k)); }
    // 2014 teams only ever had helmets (no banner): show the helmet alone and keep 2014 as its own row.
    if (x.y === 2014) return { helmet: ok(x.logo) ? x.logo : (ok(x.icon) ? x.icon : ''), banner: '', era: 'mfl2014' };
    return { helmet: ok(x.logo) ? x.logo : '', banner: ok(x.icon) ? x.icon : '', era: '' };
  }
  function bestArt(k) {
    var ss = ownerObj(k).seasons;
    for (var i = ss.length - 1; i >= 0; i--) { var a = art(k, ss[i]); if (a.helmet || a.banner) return a; }
    return { helmet: '', banner: '', era: '' };
  }
  function ownerCell(k, team) {
    var l = last(k), ba = bestArt(k), u = ba.banner || ba.helmet, img = u ? '<img src="' + esc(u) + '" alt="" onerror="this.style.display=\'none\'">' : '';
    return '<span class="own"' + (data.owners[k] ? ' data-ot="' + esc(k) + '"' : '') + '>' + img + '<span>' + esc(ownerName(k)) + (team === false ? '' : '<small>' + esc(l.team || '') + '</small>') + '</span></span>';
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
    var list = calc.overall(data.games, kind).filter(function (o) { return shown(o.owner); }).sort(function (a, b) { return b.w - a.w || a.l - b.l || b.pct - a.pct; });   // most wins first, to match the W-L-T column
    var yrs = data.years.slice().reverse();
    var h = '<div class="rb-box"><h3>Overall record</h3><div class="rb-scroll"><table><tr><th>#</th><th>Owner</th><th class="n">W-L-T</th><th class="n">Pct</th><th class="n">GP</th><th class="n">Titles</th><th class="n">PF</th><th class="n">PA</th>';
    yrs.forEach(function (y) { h += '<th class="n">' + y + '</th>'; });
    h += '</tr>';
    list.forEach(function (o, i) {
      h += '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(o.owner) + '</td><td class="n hi">' + rec(o.w, o.l, o.t) + '</td><td class="n">' + pct(o.pct) + '</td><td class="n">' + o.gp + '</td><td class="n hi">' + (trophies(o.owner) || '') + '</td><td class="n">' + Math.round(o.pf).toLocaleString() + '</td><td class="n">' + Math.round(o.pa).toLocaleString() + '</td>';
      yrs.forEach(function (y) {
        var s = o.seasons[y];
        if (!s) { h += '<td class="n" style="color:' + P.line + '">-</td>'; return; }
        var gp = s.w + s.l + s.t, p = gp ? (s.w + s.t / 2) / gp : 0;
        h += '<td class="n ' + (p >= 0.65 ? 'up' : p <= 0.35 ? 'dn' : '') + '" title="' + esc(seasonTip(o.owner, y)) + '">' + rec(s.w, s.l, s.t) + '</td>';
      });
      h += '</tr>';
    });
    return h + '</table></div></div><div class="rb-note">Records are by owner. A team that changed hands counts for the owner who ran it that year. Season columns show the record in the games selected above. Owners are ordered by most wins. Click Pct to order by win percentage instead.</div>';
  }

  function viewSeries() {
    var ov = calc.overall(data.games, kind).filter(function (o) { return shown(o.owner); });
    var m = calc.series(data.games, kind), keys = ov.map(function (o) { return o.owner; });
    var h = '<div class="rb-box"><h3>Series record (head to head)</h3><div class="rb-scroll"><table data-nosort="1"><tr><th>Owner</th>';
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
      var s = calc.seasonTotals(data.games, kind).filter(function (r) { return shown(r.owner) && seasonOver(r.y); });
      [['Most points in a season', 'desc'], ['Fewest points in a season', 'asc']].forEach(function (d) {
        var l = calc.top(s, 'pts', rows, d[1]);
        pair.push(table(d[0], th(['#', 'Owner', 'Year', '#Games', '#Points']),
          l.map(function (r, i) { return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td>' + r.y + '</td><td class="n">' + r.gp + '</td><td class="n hi">' + f2(r.pts) + '</td></tr>'; }).join('')));
      });
      var pk = {};
      data.games.forEach(function (g) {
        if (g.post || g.a.r === '' || g.b.r === '' || (g.a.s === 0 && g.b.s === 0 && g.a.r === 'T')) return;   // regular season, played games only
        [g.a, g.b].forEach(function (sd) { var sk = g.y + '|' + g.w + '|' + sd.f; if (pk[sk]) return; pk[sk] = 1; var k = sd.o + '|' + g.y, r = pk[k] || (pk[k] = { owner: sd.o, y: g.y, pts: 0, gp: 0 }); r.pts += sd.opt; r.gp++; });
      });
      var pl = Object.keys(pk).filter(function (k) { return k.indexOf('|') > 0 && k.split('|').length === 2; }).map(function (k) { return pk[k]; }).filter(function (r) { return shown(r.owner) && seasonOverReg(r.y); });
      [['Fewest potential points in a season (regular season)', 'asc'], ['Most potential points in a season (regular season)', 'desc']].forEach(function (d) {
        var l = calc.top(pl, 'pts', rows, d[1]);
        pair.push(table(d[0], th(['#', 'Owner', 'Year', '#Games', '#Potential', '#Actual']),
          l.map(function (r, i) { var act = calc.seasonTotals(data.games, 'reg').filter(function (z) { return z.owner === r.owner && z.y === r.y; })[0]; return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td>' + r.y + '</td><td class="n">' + r.gp + '</td><td class="n hi">' + f2(r.pts) + '</td><td class="n">' + (act ? f2(act.pts) : '-') + '</td></tr>'; }).join('')));
      });
    } else {
      var w = calc.weekScores(data.games, kind).filter(function (r) { return shown(r.owner); });
      [['Most points in a week', 'desc'], ['Fewest points in a week', 'asc']].forEach(function (d) {
        var l = calc.top(w, 'pts', rows, d[1]);
        pair.push(table(d[0], th(['#', 'Owner', 'Year', 'Week', '#Points', 'Against']),
          l.map(function (r, i) { return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td>' + r.y + '</td><td>' + r.w + '</td><td class="n hi">' + f2(r.pts) + '</td><td>' + esc(shortName(r.vs)) + '</td></tr>'; }).join('')));
      });
    }
    return out + '<div class="rb-two">' + pair.join('') + '</div>' + (pts === 'season' ? '<div class="rb-note">Potential points are the most a team could have scored each week with its best possible lineup (MFL\'s optimal points), regular season only, no playoffs. Actual is the points really scored. Most points in a season above follows the All games / Regular season / Playoffs buttons.</div>' : '');
  }

  function streakRow(r, i) {
    return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td class="n hi">' + r.len + '</td><td>' + r.from.y + ' wk ' + r.from.w + '</td><td>' + r.to.y + ' wk ' + r.to.w + (r.active && isActive(r.owner) ? '<span class="act">ACTIVE</span>' : '') + '</td></tr>';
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
      '</div><div class="rb-note">Streaks run across seasons: a streak that starts late in one year and keeps going into the next is one streak. A tie ends it. Bye weeks do not. ' + (kind === 'reg' ? 'On the Regular season button only regular season games count, so playoff games never add to a streak or break it. That is why a streak can carry from one season into the next even if the team lost in the playoffs or missed them.' : kind === 'post' ? 'On the Playoffs button only Diablo Bowl bracket games count (including its 3rd place game), so a streak is a run of playoff wins or losses.' : kind === 'suck' ? 'On the Suckoffs button only Suckoffs bracket games count (including its 3rd place game).' : 'On the All games button the regular season and every bracket game count together, so a playoff loss ends a streak.') + ' ACTIVE shows only for current owners.</div>' + '<div class="rb-two">' + suckPicksBox() + '</div>';
  }

  // ---------- shell ----------
  // ---------- titles (from the playoff brackets) ----------
  var honorsCache = null, honorsFor = null;
  function honors() {
    if (honorsCache && honorsFor === data) return honorsCache;
    var h = {}, byYear = [];
    function add(k, type, y) { if (!k) return; var o = h[k] || (h[k] = { champ: [], second: [], third: [], queen: [], queen2: [], queen3: [] }); o[type].push(y); }
    data.years.forEach(function (y) {
      var s = data.seasons[y], row = { y: y }, prev = '';
      (s.brackets || []).forEach(function (b) {
        if (!b.rounds.length) return;
        var lr = b.rounds.reduce(function (a, r) { return r.w > a.w ? r : a; }, b.rounds[0]);
        var g = lr.g[0]; if (!g || (!g[1] && !g[3])) return;               // final not played yet
        var wi = g[1] >= g[3] ? 0 : 2, li = wi === 0 ? 2 : 0;
        var wo = (s.franchises[g[wi]] || {}).ownerKey, lo = (s.franchises[g[li]] || {}).ownerKey, t = b.title || '';
        if (/champion/i.test(t)) { add(wo, 'champ', y); add(lo, 'second', y); row.champ = wo; row.second = lo; prev = 'main'; }
        else if (/3rd/i.test(t)) { if (prev === 'main') { add(wo, 'third', y); row.third = wo; } else if (prev === 'suck') { add(wo, 'queen3', y); row.queen3 = wo; } prev = ''; }   // a 3rd place game right after the Suckoffs belongs to the Suckoffs
        else if (/queen|suckoff/i.test(t + ' ' + (b.name || ''))) { add(wo, 'queen', y); add(lo, 'queen2', y); row.queen = wo; row.queen2 = lo; prev = 'suck'; }
      });
      byYear.push(row);
    });
    honorsCache = { by: h, years: byYear }; honorsFor = data;
    return honorsCache;
  }
  function trophies(k) { var o = honors().by[k]; return o ? o.champ.length : 0; }

  function meKey() {   // the owner who is logged in, from MFL's franchise id for the newest season (the commissioner view, 0000, has none)
    try {
      var id = (typeof franchise_id !== 'undefined' && franchise_id) ? String(franchise_id) : '';
      if (!id || id === '0000' || !data) return '';
      var sn = data.seasons[data.years[data.years.length - 1]], f = sn && sn.franchises[id];
      return f ? (f.ownerKey || '') : '';
    } catch (e) { return ''; }
  }
  // Suckoffs picks: the 1st, 2nd and 3rd place finishers of a season's Suckoffs earn picks 1.13, 2.13 and 3.13 in the next year's rookie draft.
  // A pick only counts if MFL's draft for that year actually has it (the 2016 draft had a 1.13 only).
  var SUCK_DRAFT = { 2016: [1], 2017: [1, 2, 3], 2018: [1, 2, 3], 2019: [1, 2, 3], 2020: [1, 2, 3], 2021: [1, 2, 3], 2022: [1, 2, 3], 2023: [1, 2, 3], 2024: [1, 2, 3], 2025: [1, 2, 3], 2026: [1, 2, 3] };
  function suckPicks() {
    var by = {}, list = [];
    honors().years.forEach(function (row) {
      [['queen', 1], ['queen2', 2], ['queen3', 3]].forEach(function (pr) {
        var o = row[pr[0]], d = row.y + 1; if (!o) return;
        if ((SUCK_DRAFT[d] || []).indexOf(pr[1]) < 0) return;
        var e = by[o] || (by[o] = { owner: o, picks: [], n: 0 }); e.picks.push({ r: pr[1], d: d, s: row.y }); e.n++;
        list.push(o);
      });
    });
    return Object.keys(by).map(function (k) { by[k].picks.sort(function (a, b) { return a.d - b.d; }); return by[k]; }).sort(function (a, b) { return b.n - a.n || a.picks[0].d - b.picks[0].d; });
  }
  function suckPicksBox() {
    var l = suckPicks(); if (!l.length) return '';
    var body = l.map(function (e, i) {
      return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(e.owner, false) + '</td><td class="n hi">' + e.n + '</td><td>' + e.picks.map(function (p) { return p.r + '.13 (' + p.d + ' draft)'; }).join(', ') + '</td></tr>';
    }).join('');
    return table('Most Suckoffs picks won', th(['#', 'Owner', '#Picks', 'Picks (from that year\'s Suckoffs, used in the next rookie draft)']), body) +
      '<div class="rb-note">Finish 1st in the Suckoffs and you win pick 1.13 in the next rookie draft. 2nd wins 2.13 and 3rd (the Suckoffs 3rd place game winner) wins 3.13. The pick is counted for the owner who finished there, even if the pick was traded later. The 2016 draft only had a 1.13, so 2015 counts the winner only. Whoever won the Suckoffs 3rd place game gets the credit. MFL shows the 2018 draft 3.13 with a different team and no trade note, and that does not change who is credited.</div>';
  }
  function viewOwners(only) {
    var hn = honors().by, ov = calc.overall(data.games, 'reg'), rec0 = {};
    ov.forEach(function (o) { rec0[o.owner] = o; });
    var cy = data.years[data.years.length - 1];
    var keys = Object.keys(data.owners).filter(function (k) { return k !== 'unknown' && rec0[k]; });
    function firstYear(k) { var m = 9999; data.owners[k].seasons.forEach(function (x) { if (x.y < m) m = x.y; }); return m; }
    function lastYear(k) { var m = 0; data.owners[k].seasons.forEach(function (x) { if (x.y > m) m = x.y; }); return m; }
    var me = meKey();
    keys.sort(function (a, b) {   // seniority: who joined first, then who stayed longer, then most games
      var aa = isActive(a) ? 1 : 0, bb = isActive(b) ? 1 : 0;
      if (aa !== bb) return bb - aa;
      return firstYear(a) - firstYear(b) || lastYear(b) - lastYear(a) || (rec0[b].gp || 0) - (rec0[a].gp || 0);
    });
    var hiScore = {};   // regular season highest scorer of each finished season (most points for)
    (function () {
      var best = {};
      calc.seasonTotals(data.games, 'reg').forEach(function (r) { if (!seasonOverReg(r.y)) return; if (!best[r.y] || r.pts > best[r.y].pts) best[r.y] = r; });
      Object.keys(best).forEach(function (y) { var k = best[y].owner; (hiScore[k] = hiScore[k] || []).push(+y); });
    })();
    function card(k) {
      var o = data.owners[k], r = rec0[k], ss = o.seasons.slice().sort(function (a, b) { return a.y - b.y; }), l = ss[ss.length - 1];
      var ba = bestArt(k), img = ba.helmet || ba.banner;
      var teams = [];
      ss.forEach(function (x) {
        var a = art(k, x), t = teams[teams.length - 1];
        if (t && nmz(t.team) === nmz(x.team) && (t.era || '') === (a.era || '') && x.y - t.to <= 1) { t.to = x.y; if (a.helmet) t.helmet = a.helmet; if (a.banner) t.banner = a.banner; } else teams.push({ team: x.team, helmet: a.helmet, banner: a.banner, era: a.era, from: x.y, to: x.y });
      });
      function yr(a, b) { return a === b ? '' + a : a + ' to ' + b; }
      var hh = hn[k] || { champ: [], second: [], third: [], queen: [] };
      var lines = [];
      if (hh.champ.length) lines.push('<span class="hi">Diablo Bowl champion</span> ' + hh.champ.join(', '));
      if (hh.second.length) lines.push('Runner-up ' + hh.second.join(', '));
      if (hh.third.length) lines.push('Third place ' + hh.third.join(', '));
      if (hh.queen.length) lines.push('Queen of the Suckoffs ' + hh.queen.join(', '));
      if (hiScore[k]) lines.push('Highest scorer (regular season) ' + hiScore[k].sort().join(', '));
      var act = isActive(k);
      return '<div class="rb-card"><div class="rb-ch">' + (img ? '<img src="' + esc(img) + '" alt="" onerror="this.style.display=\'none\'">' : '') +
        '<div><div class="rb-cn">' + esc(o.display) + (act ? '' : ' <span class="rb-former">FORMER</span>') + (k === me ? ' <span class="rb-you">YOU</span>' : '') + '</div><div class="rb-sub">' + yr(ss[0].y, l.y) + ' - ' + ss.length + (ss.length === 1 ? ' season' : ' seasons') + '</div></div>' + (tx && tradeCount(k) ? '<button class="rb-tpb" data-tp="' + esc(k) + '">Trades (' + tradeCount(k) + ')</button>' : '') + '</div>' +
        '<div class="rb-cs"><b>' + rec(r.w, r.l, r.t) + '</b> <span>' + pct(r.pct) + ' regular season</span></div>' +
        (lines.length ? '<div class="rb-ct">' + lines.join('<br>') + '</div>' : '') +
        '<div class="rb-teams">' + teams.slice().reverse().map(function (t) { return '<div data-zt="' + esc(t.team) + '" data-zy="' + yr(t.from, t.to) + '" data-zh="' + esc(t.helmet || '') + '" data-zb="' + esc(t.banner || '') + '">' + (t.helmet ? '<img class="hm" src="' + esc(t.helmet) + '" alt="" onerror="this.style.display=\'none\'">' : '') + (t.banner ? '<img class="bn" src="' + esc(t.banner) + '" alt="" onerror="this.style.display=\'none\'">' : '') + '<span>' + esc(t.team) + '</span><small>' + yr(t.from, t.to) + (t.helmet && !t.banner ? ' - helmet only' : '') + '</small></div>'; }).join('') + '</div></div>';
    }
    if (only) return (rec0[only] && data.owners[only]) ? card(only) : '';
    var cur = keys.filter(isActive), old = keys.filter(function (k) { return !isActive(k); });
    if (me && cur.indexOf(me) > 0) { cur.splice(cur.indexOf(me), 1); cur.unshift(me); }   // the logged-in owner's card comes first
    return '<div class="rb-box"><h3>Current owners</h3><div class="rb-cards">' + cur.map(card).join('') + '</div></div>' +
      '<div class="rb-box"><h3>Former owners</h3><div class="rb-cards">' + old.map(card).join('') + '</div></div>' +
      '<div class="rb-note">Owners are listed by seniority, the one who joined first on top, current owners first and then former owners. When you are logged in as an owner, your card comes first and is tagged YOU. Titles come from the playoff brackets: the Diablo Bowl final, the third place game and the Suckoffs final. Highest scorer is the team with the most regular season points in a finished season (the same record as Most points in a season under Team points). Records are regular season. Each team row shows a new helmet and banner whenever the art changed, newest first. 2014 teams only had helmets, so they show no banner. Click any picture to enlarge it.</div>';
  }

  // ---------- transactions ----------
  var ntOpen = !(window.matchMedia && window.matchMedia('(max-width:600px)').matches), dr = null, tx = null, txm = 'trades', txs = 'season', pgAll = false, pst = '', ppos = '', tlY = '', tlA = '', tlB = '', tlOpen = {}, tfY = '', pn = null, pnBusy = false;
  var TXM = [['trades', 'Trades'], ['adds', 'Adds'], ['moves', 'Total moves'], ['drops', 'Drops'], ['taxiir', 'Taxi and IR moves'], ['props', 'Trade proposals sent']];
  function cnt(x) { return String(x || '').split(',').filter(Boolean).length; }
  function aggregate(list) {
    var fr = {}, trades = [];
    function F(id) { return fr[id] || (fr[id] = { fa: 0, wv: 0, bb: 0, dr: 0, tx: 0, taxi: 0, ir: 0, tp: 0, tr: 0, rj: 0, rv: 0 }); }
    list.forEach(function (x) {
      var ty = x.type, id = x.franchise; if (!id) return;
      if (ty === 'TRADE') { trades.push([+x.timestamp, id, x.franchise2, x.franchise1_gave_up || '', x.franchise2_gave_up || '']); F(id).tx++; if (x.franchise2) F(x.franchise2).tx++; }
      else if (ty === 'FREE_AGENT') { var p = String(x.transaction || '').split('|'); F(id).fa += cnt(p[0]); F(id).dr += cnt(p[1]); F(id).tx++; }
      else if (ty === 'WAIVER') { F(id).wv += cnt(x.added); F(id).dr += cnt(x.dropped); F(id).tx++; }
      else if (ty === 'BBID_WAIVER') { var q = String(x.transaction || '').split('|'); F(id).bb += cnt(q[0]); F(id).dr += cnt(q[2]); F(id).tx++; }
      else if (ty === 'TAXI') { F(id).taxi += cnt(x.promoted) + cnt(x.demoted); F(id).tx++; }
      else if (ty === 'IR') { F(id).ir += cnt(x.activated) + cnt(x.deactivated); F(id).tx++; }
      else if (ty === 'TRADE_PROPOSAL') F(id).tp++;
      else if (ty === 'TRADE_REJECTION') F(id).rj++;
      else if (ty === 'TRADE_REVOKE') F(id).rv++;
    });
    return { fr: fr, trades: trades };
  }
  async function loadDraft() {
    var url = window.DMDL_DRAFT_SNAPSHOT; if (!url) return;
    try {
      var r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) return; dr = await r.json(); if (view === 'draft') render();
      var cy = data.years[data.years.length - 1], cur = data.seasons[cy];
      if (cur) {                                   // the newest draft always comes live (one call); any failure keeps the saved copy
        try {
          var j = await (await fetch('/' + cy + '/export?TYPE=draftResults&L=' + cur.league + '&JSON=1', { credentials: 'include' })).json();
          var u = [].concat((j.draftResults && j.draftResults.draftUnit) || []), cnt = {}, made = 0;
          u.forEach(function (x) { [].concat(x.draftPick || []).forEach(function (k) { if (k && k.player && k.franchise) { cnt[k.franchise] = (cnt[k.franchise] || 0) + 1; made++; } }); });
          if (made > 0) { dr.drafts[cy] = cnt; if (view === 'draft') render(); }
        } catch (e) {}
      }
    } catch (e) {}
  }
  function viewDraft() {
    if (!dr) return '<div class="rb-note">Loading draft picks...</div>';
    var single = [], car = {};
    Object.keys(dr.drafts).forEach(function (ys) {
      var y = +ys, ds = data.seasons[y]; if (!ds) return;
      Object.keys(dr.drafts[ys]).forEach(function (fid) {
        var f = ds.franchises[fid]; if (!f || !shown(f.ownerKey)) return;
        var n = dr.drafts[ys][fid];
        single.push({ owner: f.ownerKey, y: y, n: n, team: f.team || '' });
        var c = car[f.ownerKey] || (car[f.ownerKey] = { owner: f.ownerKey, n: 0, d: 0, best: 0 }); c.n += n; c.d++; if (n > c.best) c.best = n;
      });
    });
    single.sort(function (a, b) { return b.n - a.n || a.y - b.y; });
    var cl = Object.keys(car).map(function (k) { return car[k]; }).sort(function (a, b) { return b.n - a.n || b.d - a.d; });
    var drafts = Object.keys(dr.drafts).length;
    return '<div class="rb-two">' +
      table('Most picks made in a single draft', th(['#', 'Owner', 'Year', '#Picks']), single.slice(0, rows).map(function (r, i) {
        return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td>' + r.y + '</td><td class="n">' + r.n + '</td></tr>'; }).join('')) +
      table('Most picks made in a career', th(['#', 'Owner', '#Picks', '#Drafts', '#Avg', '#Most in one']), cl.slice(0, rows).map(function (r, i) {
        return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td class="n">' + r.n + '</td><td class="n">' + r.d + '</td><td class="n">' + (r.n / r.d).toFixed(1) + '</td><td class="n">' + r.best + '</td></tr>'; }).join('')) +
      '</div><div class="rb-note">Rookie drafts only, ' + Math.min.apply(null, Object.keys(dr.drafts)) + ' to ' + Math.max.apply(null, Object.keys(dr.drafts)) + ' (' + drafts + ' drafts). The 2014 startup draft is left out. A pick counts for the team that made it, so picks acquired in trades count and picks traded away do not. Owners with no pick in a draft (or no team that year) show no row for it, and #Drafts counts only drafts where they made at least one pick. The newest draft is read live from MFL; older drafts come from a saved copy.</div>';
  }
  async function loadTx() {
    var url = window.DMDL_TRANS_SNAPSHOT; if (!url) return;
    try {
      var r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) return;
      tx = await r.json();
      var cy = data.years[data.years.length - 1], cur = data.seasons[cy];
      if (cur) {                                   // the current season always comes live (one call)
        try {
          var j = await (await fetch('/' + cy + '/export?TYPE=transactions&L=' + cur.league + '&JSON=1', { credentials: 'include' })).json();
          var a = aggregate([].concat((j.transactions && j.transactions.transaction) || []));
          tx.seasons = tx.seasons.filter(function (x) { return x.year !== cy; });
          tx.seasons.push({ year: cy, league: cur.league, fr: a.fr, trades: a.trades });
        } catch (e) {}
      }
      if (view === 'tx' || view === 'owners') render();
    } catch (e) {}
  }
  function txRows() {
    var out = [];
    tx.seasons.forEach(function (s) {
      var ds = data.seasons[s.year]; if (!ds) return; var by = {};
      function get(id) { var f = ds.franchises[id]; if (!f) return null; var k = f.ownerKey; return by[k] || (by[k] = { owner: k, y: s.year, trades: 0, adds: 0, drops: 0, moves: 0, taxiir: 0, props: 0 }); }
      Object.keys(s.fr).forEach(function (id) { var r = get(id); if (!r) return; var x = s.fr[id]; r.adds += x.fa + x.wv + x.bb; r.drops += x.dr; r.moves += x.tx; r.taxiir += x.taxi + x.ir; r.props += x.tp; });
      s.trades.forEach(function (t) { [t[1], t[2]].forEach(function (id) { var r = get(id); if (r) r.trades++; }); });
      Object.keys(by).forEach(function (k) { out.push(by[k]); });
    });
    return out;
  }

  function partnerData() {
    var pair = {}, own = {};
    function O(k) { return own[k] || (own[k] = { owner: k, n: 0, p: {} }); }
    tx.seasons.forEach(function (s) {
      var ds = data.seasons[s.year]; if (!ds) return;
      s.trades.forEach(function (t) {
        var a = ds.franchises[t[1]], b = ds.franchises[t[2]]; if (!a || !b) return;
        var ka = a.ownerKey, kb = b.ownerKey; if (!ka || !kb || ka === kb) return;
        var key = ka < kb ? ka + '||' + kb : kb + '||' + ka;
        var q = pair[key] || (pair[key] = { a: ka < kb ? ka : kb, b: ka < kb ? kb : ka, n: 0, first: s.year, lastY: s.year });
        q.n++; if (s.year < q.first) q.first = s.year; if (s.year > q.lastY) q.lastY = s.year;
        var oa = O(ka), ob = O(kb); oa.n++; ob.n++; oa.p[kb] = (oa.p[kb] || 0) + 1; ob.p[ka] = (ob.p[ka] || 0) + 1;
      });
    });
    return { pairs: Object.keys(pair).map(function (k) { return pair[k]; }), own: own };
  }
  function shortName(k) { var n = ownerName(k).split(/\s+/); return n.length > 1 ? n[0] + ' ' + n[n.length - 1].charAt(0) + '.' : n[0]; }
  function viewPartners() {
    var d = partnerData(), vis = function (k) { return shown(k) && (pgAll || isActive(k)); };
    var pairs = d.pairs.filter(function (q) { return shown(q.a) && shown(q.b); }).sort(function (x, y) { return y.n - x.n || x.first - y.first; });
    var top = pairs.slice(0, rows);
    var t1 = table('Most trades between two owners', th(['#', 'Owner', 'Owner', '#Trades', '#First', '#Latest']),
      top.map(function (q, i) { return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(q.a, false) + '</td><td>' + ownerCell(q.b, false) + '</td><td class="n hi"><span class="tpl" data-tp="' + esc(q.a) + '" data-tpo="' + esc(q.b) + '">' + q.n + '</span></td><td class="n">' + q.first + '</td><td class="n">' + q.lastY + '</td></tr>'; }).join(''));
    var sum = Object.keys(d.own).filter(shown).map(function (k) {
      var o = d.own[k], ps = Object.keys(o.p).sort(function (x, y) { return o.p[y] - o.p[x]; }), tp = ps[0];
      var never = Object.keys(d.own).length; return { owner: k, n: o.n, np: ps.length, top: tp, tn: tp ? o.p[tp] : 0 };
    }).sort(function (x, y) { return y.n - x.n; }).slice(0, rows);
    var t2 = table('Trades by owner and favorite partner', th(['#', 'Owner', '#Trades', '#Partners', 'Favorite partner', '#With them']),
      sum.map(function (r, i) { return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td class="n hi"><span class="tpl" data-tp="' + esc(r.owner) + '">' + r.n + '</span></td><td class="n">' + r.np + '</td><td>' + (r.top ? ownerCell(r.top, false) : '-') + '</td><td class="n">' + r.tn + '</td></tr>'; }).join(''));
    var ks = Object.keys(d.own).filter(vis).sort(function (x, y) { return d.own[y].n - d.own[x].n; });
    var mx = 1; ks.forEach(function (a) { ks.forEach(function (b) { if (a !== b && (d.own[a].p[b] || 0) > mx) mx = d.own[a].p[b]; }); });
    var head = '<th></th>' + ks.map(function (k) { return '<th class="n" title="' + esc(ownerName(k)) + '">' + esc(shortName(k)) + '</th>'; }).join('') + '<th class="n">Total</th>';
    var body = ks.map(function (a) {
      var tot = 0;
      var cells = ks.map(function (b) {
        if (a === b) return '<td class="pg-x"></td>';
        var v = d.own[a].p[b] || 0; tot += v;
        return '<td class="n pg' + (v ? ' tpl' : '') + '"' + (v ? ' data-tp="' + esc(a) + '" data-tpo="' + esc(b) + '"' : '') + ' style="' + (v ? 'background:rgba(246,167,60,' + (0.12 + 0.55 * v / mx).toFixed(2) + ')' : '') + '" title="' + esc(ownerName(a) + ' and ' + ownerName(b) + ': ' + v) + '">' + (v || '') + '</td>';
      }).join('');
      return '<tr><td><span class="tpl" data-tp="' + esc(a) + '">' + ownerCell(a, false) + '</span></td>' + cells + '<td class="n hi">' + tot + '</td></tr>';
    }).join('');
    var grid = '<div class="rb-box"><h3>Trade partner grid</h3><div class="rb-scroll"><table data-nosort="1"><tr>' + head + '</tr>' + body + '</table></div></div>';
    var tog = '<div class="rb-filters"><button data-pall class="' + (pgAll ? 'on' : '') + '">' + (pgAll ? 'Showing all owners in the grid' : 'Grid: current owners only') + '</button></div>';
    return t1 + t2 + tog + grid + '<div class="rb-note">Counts are completed trades between two owners, all seasons, grouped by owner (not team slot). The grid reads across: a number is how many trades the owner on the left made with the owner at the top. Darker gold means more trades.</div>';
  }

  // ---------- trade list (names, picks, blind bid money) ----------
  function pnLoad() { if (pn) return; try { pn = JSON.parse(localStorage.getItem('dmdl_pnames') || '{}') || {}; } catch (e) { pn = {}; } }
  async function pnFetch() {
    if (pnBusy || !tx) return; pnLoad();
    var need = {}; tx.seasons.forEach(function (s) { s.trades.forEach(function (t) { (t[3] + ',' + t[4]).split(',').forEach(function (x) { if (/^\d+$/.test(x) && pn[x] === undefined) need[x] = 1; }); }); });
    var ids = Object.keys(need); if (!ids.length) return;
    pnBusy = true;
    var cy = data.years[data.years.length - 1];
    // MFL drops retired players from newer player lists, so older seasons are asked for whatever is still missing
    var passes = [cy, 2024, 2022, 2020, 2019, 2016, 2015, 2014].filter(function (y, i, a) { return data.seasons[y] && a.indexOf(y) === i; });
    try {
      for (var q = 0; q < passes.length && ids.length; q++) {
        var y = passes[q], lg = data.seasons[y].league;
        for (var i = 0; i < ids.length; i += 150) {
          var resp = await fetch('/' + y + '/export?TYPE=players&L=' + lg + '&PLAYERS=' + ids.slice(i, i + 150).join(',') + '&JSON=1', { credentials: 'include' }), j = {};
          if (!resp.ok) throw new Error('mfl ' + resp.status);          // rate limited: keep what we have, try again next visit
          try { j = JSON.parse(await resp.text()); } catch (e) {}
          [].concat((j.players && j.players.player) || []).forEach(function (p) {
            var n = String(p.name || '').split(', '); pn[p.id] = (n.length > 1 ? n[1] + ' ' + n[0] : n[0]) + ' (' + (p.position || '?') + ')';
          });
        }
        ids = ids.filter(function (x) { return !pn[x]; });
      }
      ids.forEach(function (x) { pn[x] = ''; });          // asked every season, MFL has no name: remember that
    } catch (e) {}
    try { localStorage.setItem('dmdl_pnames', JSON.stringify(pn)); } catch (e) {}
    pnBusy = false; if (view === 'tx' && txs === 'trades') render(); tpBody();
  }
  function itemLabel(x, year) {
    var m;
    if (/^\d+$/.test(x)) return esc((pn && pn[x]) || ('Player ' + x + (pn && pn[x] === '' ? ' (name not in MFL)' : '')));
    if ((m = x.match(/^FP_(\d+)_(\d+)_(\d+)$/))) {
      var ds = data.seasons[+m[2]] || data.seasons[data.years[data.years.length - 1]], f = ds && ds.franchises[m[1]];
      return m[2] + ' round ' + m[3] + ' pick' + (f ? ' (from ' + esc(ownerName(f.ownerKey)) + ')' : '');
    }
    if ((m = x.match(/^DP_(\d+)_(\d+)$/))) return year + ' rookie draft pick ' + (+m[1] + 1) + '.' + ('0' + (+m[2] + 1)).slice(-2);
    if ((m = x.match(/^BB_([\d.]+)$/))) return '$' + (+m[1]) + ' blind bid money';
    return esc(x);
  }

  function allTrades() {
    var all = [], owners = {};
    tx.seasons.forEach(function (s) {
      var ds = data.seasons[s.year]; if (!ds) return;
      s.trades.forEach(function (t) {
        var a = ds.franchises[t[1]], b = ds.franchises[t[2]]; if (!a || !b) return;
        owners[a.ownerKey] = 1; owners[b.ownerKey] = 1;
        all.push({ ts: t[0], y: s.year, a: a.ownerKey, b: b.ownerKey, ga: t[3], gb: t[4] });
      });
    });
    return { all: all, owners: owners };
  }
  function tradeCount(k) { if (!tx) return 0; var n = 0; allTrades().all.forEach(function (t) { if (t.a === k || t.b === k) n++; }); return n; }

  // ---------- trade popup: every trade for one owner (or one pair), opened by clicking a name or a number ----------
  var tp = null;
  function tpClose() { var ov = document.getElementById('rb-tp'); if (ov) ov.remove(); document.removeEventListener('keydown', tpKey); tp = null; }
  function tpKey(ev) { if (ev.key === 'Escape') tpClose(); }
  function tpBody() {
    if (!tp || !tx) return;
    var box = document.getElementById('rb-tp-body'); if (!box) return;
    var at = allTrades().all.filter(function (t) { return t.a === tp.o || t.b === tp.o; }), partners = {}, yrs = {};
    at.forEach(function (t) { var q = t.a === tp.o ? t.b : t.a; partners[q] = (partners[q] || 0) + 1; yrs[t.y] = 1; });
    var l = at.filter(function (t) { var q = t.a === tp.o ? t.b : t.a; return (!tp.b || q === tp.b) && (!tp.y || String(t.y) === String(tp.y)); }).sort(function (x, y) { return y.ts - x.ts; });
    var pk = Object.keys(partners).sort(function (x, y) { return partners[y] - partners[x]; });
    var fav = pk[0];
    var sel = 'background:' + P.black + ';color:' + P.silver + ';border:1px solid ' + P.line + ';border-radius:4px;padding:6px 8px;font-family:inherit;font-size:13px';
    var h = '<div style="color:' + P.mute + ';font-size:13px;margin-bottom:8px">' + at.length + ' trades with ' + pk.length + ' partners' + (fav ? ' - most with ' + esc(ownerName(fav)) + ' (' + partners[fav] + ')' : '') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><select data-tpb style="' + sel + '"><option value="">All partners</option>' + pk.map(function (q) { return '<option value="' + esc(q) + '"' + (tp.b === q ? ' selected' : '') + '>' + esc(ownerName(q)) + ' (' + partners[q] + ')</option>'; }).join('') + '</select>' +
      '<select data-tpy style="' + sel + '"><option value="">All seasons</option>' + Object.keys(yrs).sort().reverse().map(function (y) { return '<option value="' + y + '"' + (String(tp.y) === y ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></div>' +
      '<div style="color:' + P.mute + ';font-size:12px;margin-bottom:6px">Showing ' + l.length + '</div>';
    function items(str, y) { var a = String(str).split(',').filter(Boolean); return a.length ? a.map(function (x) { return itemLabel(x, y); }).join('<br>') : '-'; }
    function dt(ts) { return new Date(ts * 1000).toLocaleDateString('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', year: 'numeric' }); }
    h += l.map(function (t) {
      var mine = t.a === tp.o, other = mine ? t.b : t.a, gm = mine ? t.ga : t.gb, go = mine ? t.gb : t.ga;
      return '<div style="border-top:1px solid ' + P.line + ';padding:9px 0"><div style="color:' + P.mute + ';font-size:12px;letter-spacing:1px;margin-bottom:4px">' + dt(t.ts).toUpperCase() + ' - WITH ' + esc(ownerName(other)).toUpperCase() + '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:14px;line-height:1.35"><div><div style="color:' + P.amberHi + ';font-size:11px;letter-spacing:1px">' + esc(ownerName(tp.o)).toUpperCase() + ' SENT</div>' + items(gm, t.y) + '</div>' +
        '<div><div style="color:' + P.amberHi + ';font-size:11px;letter-spacing:1px">' + esc(ownerName(other)).toUpperCase() + ' SENT</div>' + items(go, t.y) + '</div></div></div>';
    }).join('') || '<div style="color:' + P.mute + '">No trades match.</div>';
    box.innerHTML = h;
  }
  function tpOpen(o, b) {
    if (!tx) return; pnLoad(); pnFetch();
    tpClose(); tp = { o: o, b: b || '', y: '' };
    var ba = bestArt(o), img = ba.helmet || ba.banner;
    var ov = document.createElement('div'); ov.id = 'rb-tp';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(5,4,5,.88);display:flex;align-items:center;justify-content:center;padding:16px';
    var box = document.createElement('div');
    box.style.cssText = 'background:' + P.panel + ';border:1px solid ' + P.line + ';border-top:3px solid ' + P.red + ';border-radius:6px;padding:16px 18px;max-width:640px;width:100%;max-height:88vh;overflow:auto;font-family:Oswald,sans-serif;color:' + P.white;
    box.innerHTML = '<div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">' + (img ? '<img src="' + esc(img) + '" alt="" style="width:48px;height:36px;object-fit:contain" onerror="this.style.display=\'none\'">' : '') +
      '<div style="flex:1;font-size:22px;letter-spacing:.5px">' + esc(ownerName(o)) + '<span style="color:' + P.mute + ';font-size:14px;margin-left:8px">TRADES</span></div>' +
      '<button data-tpx style="background:' + P.panel + ';color:' + P.silver + ';border:1px solid ' + P.line + ';border-radius:4px;padding:6px 12px;cursor:pointer;font-family:inherit;font-size:13px;letter-spacing:1px">CLOSE</button></div><div id="rb-tp-body"></div>';
    ov.appendChild(box); document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov || (e.target.closest && e.target.closest('[data-tpx]'))) tpClose(); });
    ov.addEventListener('change', function (e) { var t = e.target; if (!tp) return; if (t.hasAttribute('data-tpb')) tp.b = t.value; else if (t.hasAttribute('data-tpy')) tp.y = t.value; tpBody(); });
    document.addEventListener('keydown', tpKey);
    tpBody();
  }
  function viewTrades() {
    pnLoad(); pnFetch();
    var at = allTrades(), all = at.all, owners = at.owners;
    var ok = Object.keys(owners).sort(function (x, y) { return ownerName(x).localeCompare(ownerName(y)); });
    var yrs = tx.seasons.map(function (s) { return s.year; }).sort(function (x, y) { return y - x; });
    function sel(att, cur, first, opts) { return '<select ' + att + '><option value="">' + first + '</option>' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(cur) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
    var oo = ok.map(function (k) { return [k, ownerName(k)]; });
    var f = '<div class="rb-filters">' + sel('data-tly', tlY, 'All seasons', yrs.map(function (y) { return [y, y]; })) + sel('data-tla', tlA, 'Any owner', oo) + sel('data-tlb', tlB, 'Any partner', oo) + '</div>';
    var l = all.filter(function (t) {
      if (tlY && String(t.y) !== String(tlY)) return false;
      if (tlA && t.a !== tlA && t.b !== tlA) return false;
      if (tlB && t.a !== tlB && t.b !== tlB) return false;
      return true;
    }).sort(function (x, y) { return y.ts - x.ts; });
    function items(str, y) { var a = String(str).split(',').filter(Boolean); return a.length ? a.map(function (x) { return itemLabel(x, y); }).join('<br>') : '-'; }
    function dt(ts) { return new Date(ts * 1000).toLocaleDateString('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', year: 'numeric' }); }
    function rowsHtml(list) {
      return list.map(function (t) {
        return '<tr><td class="tl-w">' + dt(t.ts) + '</td><td>' + ownerCell(t.a, false) + '</td><td class="tl-i">' + items(t.ga, t.y) + '</td><td>' + ownerCell(t.b, false) + '</td><td class="tl-i">' + items(t.gb, t.y) + '</td></tr>';
      }).join('');
    }
    var by = {}, ys = [];
    l.forEach(function (t) { if (!by[t.y]) { by[t.y] = []; ys.push(t.y); } by[t.y].push(t); });      // l is newest first, so ys is newest season first
    var newest = ys[0], single = !!tlY;
    var tools = single || ys.length < 2 ? '' : '<div class="rb-filters"><button data-tlall="1">Open all seasons</button><button data-tlall="0">Close all seasons</button></div>';
    var secs = ys.map(function (y) {
      var list = by[y], pe = {}; list.forEach(function (t) { pe[t.a] = 1; pe[t.b] = 1; });
      if (tlOpen[y] === undefined) tlOpen[y] = (y === newest);
      var open = single ? true : tlOpen[y];
      var head = '<button class="rb-sec" data-tlsec="' + y + '">' + (single ? '' : (open ? '&#9662; ' : '&#9656; ')) + y + '<small>' + list.length + ' trade' + (list.length === 1 ? '' : 's') + ' &middot; ' + Object.keys(pe).length + ' owners</small></button>';
      if (!open) return head;
      return head + '<div class="rb-box"><div class="rb-scroll"><table data-nosort="1"><tr>' + th(['Date', 'Owner', 'Sent', 'Owner', 'Sent']) + '</tr>' + rowsHtml(list) + '</table></div></div>';
    }).join('');
    return f + '<div class="rb-note" style="margin-top:2px">' + l.length + ' trade' + (l.length === 1 ? '' : 's') + (tlY || tlA || tlB ? ' match' : ' in all') + '. Grouped by season, newest first.</div>' + tools + (secs || '<div class="rb-box"><div class="rb-note">No trades match.</div></div>') +
      '<div class="rb-note">Within a season the newest trade is first. Dates are Pacific time. Each owner column is the owner who sent the items next to it. Picks show the owner of the team slot the pick started with. Player names load once and are saved in your browser. Click a season to open or close it.</div>';
  }

  // ---------- Awards (MFL's own League Awards report, read live) ----------
  var aw = null, awBusy = false, awErr = '', awOpen = {};
  async function loadAwards() {
    if (aw || awBusy) return; awBusy = true; awErr = '';
    try {
      var y = data.years[data.years.length - 1], r = await fetch('/' + y + '/options?L=' + (window.DMDL_HISTORY_LEAGUE || '22116') + '&O=202', { credentials: 'same-origin' }); if (!r.ok) throw new Error('http ' + r.status);
      var d = new DOMParser().parseFromString(await r.text(), 'text/html'), out = [];
      [].slice.call(d.querySelectorAll('table.report tr')).forEach(function (tr) {
        var c = tr.cells; if (!c || c.length < 3 || tr.querySelector('th')) return;
        out.push({ y: +c[0].textContent, a: c[1].textContent.trim(), t: c[2].textContent.trim(), n: c[3] ? c[3].textContent.trim() : '' });
      });
      if (!out.length) throw new Error('empty'); aw = out;
    } catch (e) { awErr = 'MFL did not answer just now. Wait a moment and press Try again.'; }
    awBusy = false; if (view === 'awards') render();
  }
  function viewAwards() {
    if (!aw) {
      if (!awBusy && !awErr) loadAwards();
      return awErr ? '<div class="rb-note">' + esc(awErr) + ' <button data-awretry>Try again</button></div>' : '<div class="rb-note">Loading from MFL...</div>';
    }
    function awName(n) { var o = (n.match(/\(/g) || []).length, c = (n.match(/\)/g) || []).length; return o > c ? n + ')' : n; }   // a name with an open bracket gets its closing bracket
    var by = {}, ys = [];
    aw.forEach(function (x) { if (!by[x.y]) { by[x.y] = []; ys.push(x.y); } by[x.y].push(x); });
    ys.sort(function (a, b) { return b - a; });
    var tools = ys.length < 2 ? '' : '<div class="rb-filters"><button data-awall="1">Open all seasons</button><button data-awall="0">Close all seasons</button></div>';
    var secs = ys.map(function (y) {
      var list = by[y];
      if (awOpen[y] === undefined) awOpen[y] = (y === ys[0]);
      var open = awOpen[y];
      var head = '<button class="rb-sec" data-awsec="' + y + '">' + (open ? '&#9662; ' : '&#9656; ') + y + '<small>' + list.length + ' award' + (list.length === 1 ? '' : 's') + '</small></button>';
      if (!open) return head;
      var body = list.map(function (x) {
        var ok = ownerByTeam(x.y, x.t);
        return '<tr><td>' + esc(awName(x.a)) + '</td><td>' + (ok ? ownerCell(ok, false) : '-') + '</td><td>' + esc(x.t) + '</td></tr>';
      }).join('');
      return head + '<div class="rb-box"><div class="rb-scroll"><table data-nosort="1"><tr>' + th(['Award', 'Owner', 'Team that year']) + '</tr>' + body + '</table></div></div>';
    }).join('');
    return tools + secs + '<div class="rb-note">Read live from MFL\'s own League Awards report. Grouped by season, newest first; click a season to open or close it. MFL lists only the awards the commissioner has entered, so some seasons have fewer awards than others. The owner comes from matching the team name for that season.</div>';
  }

  // ---------- Season records (from our own saved games, so the regular season / playoffs buttons work) ----------
  var ssort = 'TPS', sdir = 'MOST';
  function seasonOverReg(y) { var k = kind; kind = 'reg'; var r = seasonOver(y); kind = k; return r; }
  function seasonOver(y) {   // true when every game that the current All / Regular / Playoffs choice covers has been played
    var latest = data.years[data.years.length - 1]; if (y < latest) return true;
    if (kind !== 'reg') return complete(y);
    var s = data.seasons[y], mx = 0; data.games.forEach(function (g) { if (g.y === y && !g.post && g.a.r !== '' && g.w > mx) mx = g.w; });
    return mx >= s.lastReg;
  }
  function teamOf(k, y) { var ds = data.seasons[y], f; for (var id in ds.franchises) { f = ds.franchises[id]; if (f.ownerKey === k) return f.team || ''; } return ''; }
  function viewSeasons() {
    var sorts = [['TPS', 'Points scored'], ['OPPTPS', 'Points allowed'], ['WINS', 'Wins'], ['LOSSES', 'Losses'], ['TIES', 'Ties']], fld = { TPS: 'pf', OPPTPS: 'pa', WINS: 'w', LOSSES: 'l', TIES: 't' }[ssort];
    var bar = '<div class="rb-filters">' + sorts.map(function (v) { return '<button data-ssort="' + v[0] + '" class="' + (ssort === v[0] ? 'on' : '') + '">' + v[1] + '</button>'; }).join('') +
      '<button data-sdir="MOST" class="' + (sdir === 'MOST' ? 'on' : '') + '">Most</button><button data-sdir="LEAST" class="' + (sdir === 'LEAST' ? 'on' : '') + '">Least</button></div>';
    var l = [];
    calc.overall(data.games, kind).forEach(function (o) {
      if (!shown(o.owner)) return;
      Object.keys(o.seasons).forEach(function (y) { var q = o.seasons[y]; if (seasonOver(+y)) l.push({ o: o.owner, y: +y, w: q.w, l: q.l, t: q.t, pf: q.pf, pa: q.pa }); });
    });
    l.sort(function (a, b) { return (sdir === 'MOST' ? b[fld] - a[fld] : a[fld] - b[fld]) || b.y - a.y; });
    var nm = (sorts.filter(function (v) { return v[0] === ssort; })[0] || [0, ''])[1].toLowerCase();
    var body = l.slice(0, rows).map(function (x, i) {
      return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(x.o, false) + '</td><td>' + esc(teamOf(x.o, x.y)) + '</td><td class="n">' + x.y + '</td><td class="n">' + x.w + '-' + x.l + (x.t ? '-' + x.t : '') + '</td><td class="n' + (ssort === 'TPS' ? ' hi' : '') + '">' + f2(x.pf) + '</td><td class="n' + (ssort === 'OPPTPS' ? ' hi' : '') + '">' + f2(x.pa) + '</td></tr>';
    }).join('');
    return bar + table((sdir === 'MOST' ? 'Most ' : 'Least ') + nm + ' in a season', th(['#', 'Owner', 'Team that year', '#Season', '#Record', '#Points for', '#Points against']), body) +
      '<div class="rb-note">The buttons above choose which games are counted. Regular season is the regular season only: 14 games a year since 2021, and 13 weeks from 2014 to 2020 (with one double matchup week). Playoffs is the Diablo Bowl bracket and its 3rd place game. Suckoffs is the Suckoffs bracket and its 3rd place game. All games is the regular season and both brackets together. A season still being played is left out. We use our own saved games here because MFL\'s Season Records report counts playoff games and cannot be limited to the regular season for every year.</div>';
  }

  // ---------- Player records (MFL's own Player Records report, read live and shown in our style) ----------
  var pyr = '', pcnt = 25, pq = {}, pbusy = false, perr = '';
  function pUrl() {
    var y = data.years[data.years.length - 1], q = '/' + y + '/options?L=' + (window.DMDL_HISTORY_LEAGUE || '22116') + '&O=157&COUNT=' + pcnt;
    if (pyr) q += '&YEAR=' + pyr; if (pst) q += '&STATUS=' + pst; if (ppos) q += '&POSITION=' + ppos; return q;
  }
  function ownerByTeam(y, team) {
    var ds = data.seasons[y]; if (!ds) return ''; var t = String(team || '').trim().toLowerCase();
    for (var id in ds.franchises) { var f = ds.franchises[id]; if (String(f.team || '').trim().toLowerCase() === t) return f.ownerKey; }
    return '';
  }
  async function loadPlayers() {
    var u = pUrl(); if (pq[u] || pbusy) return; pbusy = true; perr = '';
    try {
      var r = await fetch(u, { credentials: 'same-origin' }); if (!r.ok) throw new Error('http ' + r.status);
      var d = new DOMParser().parseFromString(await r.text(), 'text/html'), out = [];
      [].slice.call(d.querySelectorAll('table.report tr')).forEach(function (tr) {
        var c = tr.cells; if (!c || c.length < 7 || tr.querySelector('th')) return;
        var pl = c[2].textContent.trim().replace(/\s+/g, ' '), tk = pl.split(' '), pos = tk.pop(), nfl = tk.pop(), nm = tk.join(' ').split(', ');
        var st = c[5].textContent.trim().replace(/\s+/g, ' '), m = st.match(/^(.*) - (NS|S|TS)$/);
        out.push({ rk: parseInt(c[1].textContent, 10) || '', name: nm.length > 1 ? nm[1] + ' ' + nm[0] : nm[0], pos: pos, nfl: nfl, y: +c[3].textContent, w: +c[4].textContent, team: m ? m[1] : st, s: m ? m[2] : '', pts: c[6].textContent.trim() });
      });
      if (!out.length) throw new Error('empty'); pq[u] = out;
    } catch (e) { perr = 'MFL did not answer just now. Wait a moment and press Try again.'; }
    pbusy = false; if (view === 'players') render();
  }
  function viewPlayers() {
    var u = pUrl(), l = pq[u];
    var yrs = '<select data-pyr><option value="">All years</option>' + data.years.slice().reverse().map(function (y) { return '<option value="' + y + '"' + (String(pyr) === String(y) ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select>';
    var sts = [['', 'Any status'], ['S', 'Started'], ['NS', 'Not started']].map(function (v) { return '<button data-pst="' + v[0] + '" class="' + (pst === v[0] ? 'on' : '') + '">' + v[1] + '</button>'; }).join('');
    var psel = '<select data-ppos><option value="">All positions</option>' + ['QB', 'RB', 'WR', 'TE', 'PK'].map(function (q) { return '<option value="' + q + '"' + (ppos === q ? ' selected' : '') + '>' + q + '</option>'; }).join('') + '</select>';
    var csel = '<select data-pcnt>' + [25, 50, 100].map(function (n) { return '<option value="' + n + '"' + (pcnt === n ? ' selected' : '') + '>Top ' + n + '</option>'; }).join('') + '</select>';
    var bar = '<div class="rb-filters">' + sts + yrs + psel + csel + '</div>', body;
    if (!l) {
      if (!pbusy && !perr) loadPlayers();
      body = perr ? '<div class="rb-note">' + esc(perr) + ' <button data-pretry>Try again</button></div>' : '<div class="rb-note">Loading from MFL...</div>';
    } else {
      body = table('Most points by a player in a single week', th(['#', 'Player', 'Status', 'Pos', 'NFL', 'Owner', 'Team that year', '#Season', '#Week', '#Points']),
        l.map(function (x, i) {
          var ok = ownerByTeam(x.y, x.team);
          return '<tr><td class="rk">' + (i + 1) + '</td><td>' + esc(x.name) + '</td><td>' + (x.s === 'NS' ? 'Not started' : x.s === 'TS' ? 'Taxi' : x.s === 'S' ? 'Started' : '-') + '</td><td>' + esc(x.pos) + '</td><td>' + esc(x.nfl) + '</td><td>' + (ok ? ownerCell(ok, false) : '-') + '</td><td>' + esc(x.team) + '</td><td class="n">' + x.y + '</td><td class="n">' + x.w + '</td><td class="n hi">' + esc(x.pts) + '</td></tr>';
        }).join(''));
    }
    return bar + body + '<div class="rb-note">Read live from MFL\'s own Player Records report, so it is always current. The owner comes from matching the team name for that season. Status is the tag MFL gives that player for the week: Started (S), Not started (NS) or Taxi (TS, on a taxi squad). Weeks run through the last NFL week, so playoff weeks are included.</div>';
  }
  function viewFlow() {
    var all = allTrades().all, yrs = tx.seasons.map(function (s) { return s.year; }).sort(function (a, b) { return b - a; });
    var by = {};
    function cnt(str) { var pl = 0, pk = 0; String(str).split(',').filter(Boolean).forEach(function (x) { if (/^\d+$/.test(x)) pl++; else if (/^(FP|DP)_/.test(x)) pk++; }); return [pl, pk]; }
    var withItems = 0, n = 0;
    all.forEach(function (t) {
      if (tfY && String(t.y) !== String(tfY)) return;
      if (!shown(t.a) && !shown(t.b)) return;
      n++; if (t.ga || t.gb) withItems++;
      [[t.a, t.ga, t.gb], [t.b, t.gb, t.ga]].forEach(function (s) {
        if (!shown(s[0])) return;
        var o = by[s[0]] || (by[s[0]] = { owner: s[0], tr: 0, po: 0, pi: 0, ko: 0, ki: 0 }), out = cnt(s[1]), inn = cnt(s[2]);
        o.tr++; o.po += out[0]; o.pi += inn[0]; o.ko += out[1]; o.ki += inn[1];
      });
    });
    var l = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return (b.ki - b.ko) - (a.ki - a.ko) || b.tr - a.tr; });
    function net(v) { return '<td class="n' + (v > 0 ? ' hi' : '') + '">' + (v > 0 ? '+' : '') + v + '</td>'; }
    var f = '<div class="rb-filters"><select data-tfy><option value="">All seasons</option>' + yrs.map(function (y) { return '<option value="' + y + '"' + (String(tfY) === String(y) ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></div>';
    return f + table('Pick and player flow by owner', th(['#', 'Owner', '#Trades', '#Picks out', '#Picks in', '#Net picks', '#Players out', '#Players in', '#Net players']).replace('<th class="n">Picks out','<th class="n rb-hm">Picks out').replace('<th class="n">Picks in','<th class="n rb-hm">Picks in').replace('<th class="n">Players out','<th class="n rb-hm">Players out').replace('<th class="n">Players in','<th class="n rb-hm">Players in'),
      l.map(function (r, i) {
        return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td class="n">' + r.tr + '</td><td class="n rb-hm">' + r.ko + '</td><td class="n rb-hm">' + r.ki + '</td>' + net(r.ki - r.ko) + '<td class="n rb-hm">' + r.po + '</td><td class="n rb-hm">' + r.pi + '</td>' + net(r.pi - r.po) + '</tr>'; }).join('')) +
      '<div class="rb-note">Counts every draft pick and player an owner sent out and received in completed trades. Net is in minus out, so a plus means the owner took in more than they sent. Sorted by net picks, most gained first. Picks are future picks and current rookie draft picks; blind bid money is not counted. A trade where one owner is not shown (Current owners only) still counts for the owner who is.</div>';
  }
  // MFL keeps no trade proposal records for some seasons (none for 2014, 2015, 2022 to 2025). Those seasons are left out of proposal counts so they do not show as real zeros.
  function propYears() { var o = {}; if (tx) tx.seasons.forEach(function (s) { var n = 0; Object.keys(s.fr).forEach(function (id) { n += s.fr[id].tp || 0; }); if (n > 0) o[s.year] = 1; }); return o; }
  function rangeText(a) {
    a = a.slice().sort(function (x, y) { return x - y; }); var out = [], i = 0;
    while (i < a.length) { var j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; out.push(j - i >= 2 ? a[i] + ' to ' + a[j] : a.slice(i, j + 1).join(' and ')); i = j + 1; }
    return out.length > 1 ? out.slice(0, -1).join(', ') + ' and ' + out[out.length - 1] : out[0] || '';
  }
  function propNote() {
    var py = propYears(), miss = tx.seasons.map(function (s) { return s.year; }).filter(function (y) { return !py[y]; });
    return '<div class="rb-note">Trade proposals: MFL has no proposal records for ' + rangeText(miss) + ', so those seasons are left out and these counts cover only the other seasons.</div>';
  }
  function viewTx() {
    if (!tx) return '<div class="rb-note">Loading transactions...</div>';
    var py0 = propYears();
    var rowsAll = txRows().filter(function (r) { return shown(r.owner) && (txm !== 'props' || py0[r.y]); });
    var mlabel = TXM.filter(function (m) { return m[0] === txm; })[0][1];
    var sc = [['season', 'Owner by season'], ['all', 'Owner all-time'], ['years', 'League by year'], ['partners', 'Trade partners'], ['flow', 'Pick and player flow'], ['trades', 'Trade list']].map(function (v) {
      return '<button data-txs="' + v[0] + '" class="' + (txs === v[0] ? 'on' : '') + '">' + v[1] + '</button>';
    }).join('');
    var mt = TXM.map(function (v) { return '<button data-txm="' + v[0] + '" class="' + (txm === v[0] ? 'on' : '') + '">' + v[1] + '</button>'; }).join('');
    var head = '<div class="rb-filters">' + sc + '</div>' + (txs === 'years' || txs === 'partners' || txs === 'trades' || txs === 'flow' ? '' : '<div class="rb-filters">' + mt + '</div>');
    var body = '';
    if (txs === 'partners') return head + viewPartners();
    if (txs === 'flow') return head + viewFlow();
    if (txs === 'trades') return head + viewTrades();
    if (txs === 'season') {
      var l = rowsAll.slice().sort(function (a, b) { return b[txm] - a[txm] || a.y - b.y; }).slice(0, rows);
      body = table('Most ' + mlabel.toLowerCase() + ' in a season', th(['#', 'Owner', 'Season', '#' + mlabel]),
        l.map(function (r, i) { return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td>' + r.y + '</td><td class="n hi">' + r[txm] + '</td></tr>'; }).join(''));
    } else if (txs === 'all') {
      var by = {};
      rowsAll.forEach(function (r) { var o = by[r.owner] || (by[r.owner] = { owner: r.owner, seasons: 0, total: 0, best: 0, by: 0 }); o.seasons++; o.total += r[txm]; if (r[txm] > o.best) { o.best = r[txm]; o.by = r.y; } });
      var l2 = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.total - a.total; }).slice(0, rows);
      body = table('Most ' + mlabel.toLowerCase() + ' all-time', th(['#', 'Owner', '#Seasons', '#Per season', '#Best season', '#Total']),
        l2.map(function (r, i) { return '<tr><td class="rk">' + (i + 1) + '</td><td>' + ownerCell(r.owner, false) + '</td><td class="n">' + r.seasons + '</td><td class="n">' + (r.total / r.seasons).toFixed(1) + '</td><td class="n">' + r.best + ' (' + r.by + ')</td><td class="n hi">' + r.total + '</td></tr>'; }).join(''));
    } else {
      var ys = tx.seasons.slice().sort(function (a, b) { return a.year - b.year; }).map(function (s) {
        var t = { y: s.year, trades: s.trades.length, adds: 0, drops: 0, moves: 0, props: 0 };
        Object.keys(s.fr).forEach(function (id) { var x = s.fr[id]; t.adds += x.fa + x.wv + x.bb; t.drops += x.dr; t.moves += x.tx; t.props += x.tp; });
        t.moves -= t.trades;                      // a trade is logged once per side
        t.hp = !!py0[s.year];
        return t;
      });
      var mx = {}; ['trades', 'adds', 'drops', 'moves', 'props'].forEach(function (k) { mx[k] = Math.max.apply(null, ys.filter(function (r) { return k !== 'props' || r.hp; }).map(function (r) { return r[k]; })); });
      function c(r, k) { if (k === 'props' && !r.hp) return '<td class="n">-</td>'; return '<td class="n' + (r[k] === mx[k] ? ' hi' : '') + '">' + r[k] + '</td>'; }
      body = table('League by year', th(['Season', '#Trades', '#Adds', '#Drops', '#Total moves', '#Trade proposals']),
        ys.map(function (r) { return '<tr><td>' + r.y + (r.y === data.years[data.years.length - 1] ? '<span class="act">SO FAR</span>' : '') + '</td>' + c(r, 'trades') + c(r, 'adds') + c(r, 'drops') + c(r, 'moves') + c(r, 'props') + '</tr>'; }).join('')) +
        '<div class="rb-note">Highest year in each column is gold. Counts are completed moves only: trades that went through, players added, waiver and blind bid claims that were won.</div>';
    }
    return head + body + ((txm === 'props' && (txs === 'season' || txs === 'all')) || txs === 'years' ? propNote() : '');
  }

  // One consistent place for every note, on every view: right under the buttons, above the tables.
  function notesPanel(list) {
    var tip = 'Tap or click an owner\'s picture or name in any table to open their owner card. Tap or click a column heading to sort by it; tap it again to flip the order.';
    var h = '<div class="rb-notes"><button data-nt class="rb-ntb">' + (ntOpen ? '&#9662; ' : '&#9656; ') + 'Notes</button>';
    if (ntOpen) h += '<div class="rb-ntbody"><div class="rb-note">' + tip + '</div>' + (list || []).map(function (t) { return '<div class="rb-note">' + t + '</div>'; }).join('') + '</div>';
    return h + '</div>';
  }
  function shell(inner, notes) {
    var nav = [['highlights', 'Highlights'], ['overall', 'Overall'], ['series', 'Series'], ['points', 'Team points'], ['misc', 'Misc and streaks'], ['owners', 'Owners and titles'], ['players', 'Player records'], ['awards', 'Awards'], ['seasons', 'Season records'], ['draft', 'Draft picks'], ['tx', 'Transactions']].map(function (v) {
      return '<button data-view="' + v[0] + '" class="' + (view === v[0] ? 'on' : '') + '">' + v[1] + '</button>';
    }).join('') + '<button data-hof class="rb-hof">Championship rafters &rarr;</button>';
    var fl = [['reg', 'Regular season'], ['post', 'Playoffs'], ['suck', 'Suckoffs'], ['all', 'All games']].map(function (v) {
      return '<button data-kind="' + v[0] + '" class="' + (kind === v[0] ? 'on' : '') + '">' + v[1] + '</button>';
    }).join('');
    var sel = '<select data-rows>' + [10, 25, 50, 100, 250, 5000].map(function (n) { return '<option value="' + n + '"' + (rows === n ? ' selected' : '') + '>' + (n === 5000 ? 'Show all' : 'Top ' + n) + '</option>'; }).join('') + '</select>';
    var actBtn = '<button data-active class="' + (activeOnly ? 'on' : '') + '">Current owners only</button>';
    // only show a control on the views it changes (kind: overall, series, points, misc, seasons; Top N: points, misc, draft, seasons, tx; current owners: all but awards, players, owners)
    var useKind = { overall: 1, series: 1, points: 1, misc: 1, seasons: 1 }[view], useRows = { points: 1, misc: 1, draft: 1, seasons: 1, tx: 1 }[view], useAct = !{ awards: 1, players: 1, owners: 1, highlights: 1 }[view];
    var bar = (useKind ? fl : '') + (useRows ? sel : '') + (useAct ? actBtn : '');
    var yrs = data ? data.years[0] + ' to ' + data.years[data.years.length - 1] : '';
    return '<div class="rb-head"><h2>Record Book</h2><span class="rb-sub">' + esc(yrs) + '</span></div>' +
      '<div class="rb-nav">' + nav + '</div>' + (bar ? '<div class="rb-filters">' + bar + '</div>' : '') + notesPanel(notes) + inner;
  }

  // ---------- click a column heading to sort (high to low first for numbers, again for low to high) ----------
  var sortState = {};
  function cellVal(td) {
    var x = td.textContent.trim(), m = x.match(/^(\d+)-(\d+)-(\d+)$/);
    if (m) { var g = +m[1] + +m[2] + +m[3]; return g ? (+m[1] + +m[3] / 2) + ((+m[1] + +m[3] / 2) / g) / 10 : null; }
    if (x === '' || x === '-') return null;
    if (/^[+\-\u2212]?[\d,]*\.?\d+/.test(x)) return parseFloat(x.replace(/,/g, '').replace('\u2212', '-'));
    return x.toLowerCase();
  }
  function sortKey(t, i) { var h = t.closest('.rb-box'), h3 = h && h.querySelector('h3'); return view + '|' + txs + '|' + txm + '|' + (h3 ? h3.textContent : '') + '|' + i; }
  function applySort(t, key, c, d) {
    var trs = [].slice.call(t.querySelectorAll('tr')).slice(1), first = t.querySelector('tr').children;
    var vals = trs.map(function (tr, i) { return { tr: tr, v: cellVal(tr.children[c] || tr), i: i }; });
    vals.sort(function (a, b) {
      if (a.v === null && b.v === null) return a.i - b.i;
      if (a.v === null) return 1; if (b.v === null) return -1;
      var r = typeof a.v === 'number' && typeof b.v === 'number' ? a.v - b.v : String(a.v).localeCompare(String(b.v));
      return r ? (d === 'd' ? -r : r) : a.i - b.i;
    });
    vals.forEach(function (o) { t.appendChild(o.tr.parentNode === t ? o.tr : o.tr); });
    [].forEach.call(first, function (th, j) { th.classList.remove('sd', 'sa'); if (j === c) th.classList.add(d === 'd' ? 'sd' : 'sa'); });
  }
  function enhanceTables() {
    var ts = root.querySelectorAll('table');
    [].forEach.call(ts, function (t, i) {
      if (t.hasAttribute('data-nosort')) return;
      var key = sortKey(t, i);
      [].forEach.call(t.querySelector('tr').children, function (th, j) { th.classList.add('srt'); th.setAttribute('data-col', j); });
      t.setAttribute('data-sk', key);
      var st = sortState[key]; if (st) applySort(t, key, st.c, st.d);
    });
  }
  function onSort(th) {
    var t = th.closest('table'), c = +th.getAttribute('data-col'), key = t.getAttribute('data-sk'), st = sortState[key];
    var numeric = false, rs = t.querySelectorAll('tr');
    for (var q = 1; q < rs.length && !numeric; q++) { if (rs[q].children[c]) { var cv = cellVal(rs[q].children[c]); if (cv !== null) { numeric = typeof cv === 'number'; break; } } }
    var d = st && st.c === c ? (st.d === 'd' ? 'a' : 'd') : (numeric ? 'd' : 'a');
    sortState[key] = { c: c, d: d };
    applySort(t, key, c, d);
  }

  function render() {
    var inner = view === 'highlights' ? viewHighlights() : view === 'owners' ? viewOwners() : view === 'tx' ? viewTx() : view === 'players' ? viewPlayers() : view === 'awards' ? viewAwards() : view === 'seasons' ? viewSeasons() : view === 'draft' ? viewDraft() : view === 'series' ? viewSeries() : view === 'points' ? viewPoints() : view === 'misc' ? viewMisc() : viewOverall();
    var errs = data.errors.length ? '<div class="rb-note">Some seasons could not load: ' + esc(data.errors.join('; ')) + '</div>' : '';
    var notes = [];
    inner = inner.replace(/<div class="rb-note">([\s\S]*?)<\/div>/g, function (m, t) { if (/^\s*Loading|<button/.test(t)) return m; notes.push(t); return ''; });
    root.innerHTML = shell(inner + errs, notes);
    enhanceTables();
    shapeAll();
  }

  function renderLoading() {
    var s = window.DMDLHistory.state, p = s.total ? Math.round(100 * s.done / s.total) : 3;
    root.innerHTML = '<div class="rb-head"><h2>Record Book</h2></div><div class="rb-sub">Building the record book</div>' +
      '<div class="rb-prog"><i style="width:' + p + '%"></i></div><div class="rb-note">' + esc(s.msg || 'Starting') + '. The first visit takes a few minutes while we read every past season. After that it opens right away.</div>';
  }

  // MFL files are not always where we expect (a helmet in the banner slot), so the shape of the picture decides what it is.
  function shapeImg(im, zoomed) {
    var w = im.naturalWidth, h = im.naturalHeight; if (!w || !h) return;
    var banner = w / h > 1.9;
    if (zoomed) {
      im.style.cssText = 'display:block;object-fit:contain;margin:0 auto;max-width:100%;order:' + (banner ? 2 : 1) + ';' + (banner ? 'width:420px;height:158px' : 'width:320px;height:237px');
    } else { im.classList.remove('hm', 'bn'); im.classList.add(banner ? 'bn' : 'hm'); }
  }
  function shapeAll() {
    [].forEach.call(root.querySelectorAll('.rb-teams img'), function (im) { if (im.complete) shapeImg(im, false); });
  }
  function ownClose() { var o = document.getElementById('rb-own'); if (o) o.remove(); document.removeEventListener('keydown', ownKey); }
  function ownKey(ev) { if (ev.key === 'Escape' && !document.getElementById('rb-tp') && !document.getElementById('rb-zoom')) ownClose(); }
  function ownOpen(k) {
    try {
      var html = viewOwners(k); if (!html) return;
      ownClose();
      var ba = bestArt(k);
      var ov = document.createElement('div'); ov.id = 'rb-own';
      ov.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(5,4,5,.88);display:flex;align-items:center;justify-content:center;padding:16px';
      var box = document.createElement('div'); box.id = 'dmdl-pop';
      box.style.cssText = 'background:' + P.panel + ';border:1px solid ' + P.line + ';border-top:3px solid ' + P.red + ';border-radius:6px;padding:14px;margin:0;max-width:520px;width:100%;max-height:88vh;overflow:auto';
      box.innerHTML = '<div style="text-align:right;margin-bottom:6px"><button data-otx>Close</button></div><div class="oi" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:center;margin-bottom:8px"></div><div class="rb-cards" style="display:block;padding:0">' + html + '</div>';
      var holder = box.querySelector('.oi');
      [ba.helmet, ba.banner].forEach(function (u) {
        if (!u) return;
        var im = document.createElement('img'); im.alt = '';
        im.onerror = function () { im.style.display = 'none'; };
        im.onload = function () { var ban = im.naturalWidth / im.naturalHeight > 1.9; im.style.cssText = 'display:block;object-fit:contain;' + (ban ? 'width:300px;max-width:100%;height:auto' : 'height:120px;width:auto;max-width:100%'); };
        im.src = u; holder.appendChild(im);
      });
      box.addEventListener('load', function (e) { var t = e.target; if (t && t.tagName === 'IMG' && t.closest && t.closest('.rb-teams')) shapeImg(t, false); }, true);
      box.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-otx]')) ownClose(); else onClick(e); });
      ov.addEventListener('click', function (e) { if (e.target === ov) ownClose(); });
      ov.appendChild(box); document.body.appendChild(ov);
      [].forEach.call(box.querySelectorAll('.rb-teams img'), function (im) { if (im.complete) shapeImg(im, false); });
      document.addEventListener('keydown', ownKey);
    } catch (err) { ownClose(); }
  }
  function zoom(row) {
    var hm = row.getAttribute('data-zh'), bn = row.getAttribute('data-zb'), ov = document.getElementById('rb-zoom');
    if (ov) ov.remove();
    ov = document.createElement('div'); ov.id = 'rb-zoom';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(5,4,5,.88);display:flex;align-items:center;justify-content:center;padding:16px;cursor:zoom-out';
    var box = document.createElement('div');
    box.style.cssText = 'background:' + P.panel + ';border:1px solid ' + P.line + ';border-top:3px solid ' + P.red + ';border-radius:6px;padding:18px;max-width:560px;width:100%;text-align:center;font-family:Oswald,sans-serif;color:' + P.white;
    var h = '<div style="font-size:22px;letter-spacing:.5px">' + esc(row.getAttribute('data-zt')) + '</div><div style="color:' + P.mute + ';font-size:14px;margin:2px 0 12px">' + esc(row.getAttribute('data-zy')) + '</div>' +
      '<div class="zi" style="display:flex;flex-direction:column;gap:12px;align-items:center"></div>' +
      '<div style="color:' + P.mute + ';font-size:11px;margin-top:12px">' + (hm && !bn ? 'Helmet only (no banner that season). ' : '') + 'Click anywhere or press Esc to close</div>';
    box.innerHTML = h;
    var holder = box.querySelector('.zi');
    [hm, bn].forEach(function (u) {
      if (!u) return;
      var im = document.createElement('img'); im.alt = ''; im.onload = function () { shapeImg(im, true); }; im.src = u; holder.appendChild(im);
      if (im.complete) shapeImg(im, true);
    });
    ov.appendChild(box); document.body.appendChild(ov);
    var close = function () { ov.remove(); document.removeEventListener('keydown', key); };
    var key = function (ev) { if (ev.key === 'Escape') close(); };
    ov.addEventListener('click', close); document.addEventListener('keydown', key);
  }

  function openHof() {
    var li = [].slice.call(document.querySelectorAll('li[id^=tab]')).filter(function (x) { return /hall of fame/i.test(x.textContent); })[0];
    if (!li) return;
    var n = li.id.replace('tab', '');
    if (typeof window.show_tab === 'function') window.show_tab(n); else li.click();
    var h = document.getElementById('tab' + n); if (h && h.scrollIntoView) h.scrollIntoView({ block: 'center' });
  }

  function onClick(e) {
    if (e.target.closest && e.target.closest('[data-hof]')) { e.preventDefault(); openHof(); return; }
    var oe = e.target.closest && e.target.closest('[data-ot]'); if (oe && data) { ownOpen(oe.getAttribute('data-ot')); return; }
    var hc = e.target.closest && e.target.closest('[data-hl]'); if (hc && data) { var hn = hlNav[+hc.getAttribute('data-hl')]; if (hn) { view = hn.view; kind = hn.kind || 'reg'; if (hn.pts) pts = hn.pts; if (hn.txs) txs = hn.txs; if (hn.txm) txm = hn.txm; render(); } return; }
    var zi = e.target.closest && e.target.closest('.rb-teams img'); if (zi) { var zr = zi.closest('[data-zt]'); if (zr) { zoom(zr); return; } }
    var tpe = e.target.closest && e.target.closest('[data-tp]'); if (tpe && data && tx) { tpOpen(tpe.getAttribute('data-tp'), tpe.getAttribute('data-tpo')); return; }
    var sh = e.target.closest && e.target.closest('th.srt'); if (sh && data) { onSort(sh); return; }
    var t = e.target.closest('button'); if (!t || !data) return;
    if (t.hasAttribute('data-view')) view = t.getAttribute('data-view');
    else if (t.hasAttribute('data-kind')) kind = t.getAttribute('data-kind');
    else if (t.hasAttribute('data-pts')) pts = t.getAttribute('data-pts');
    else if (t.hasAttribute('data-txm')) txm = t.getAttribute('data-txm');
    else if (t.hasAttribute('data-txs')) txs = t.getAttribute('data-txs');
    else if (t.hasAttribute('data-nt')) ntOpen = !ntOpen;
    else if (t.hasAttribute('data-hlall')) hlAll = !hlAll;
    else if (t.hasAttribute('data-awsec')) { var ay = t.getAttribute('data-awsec'); awOpen[ay] = !awOpen[ay]; }
    else if (t.hasAttribute('data-awall')) { var aon = t.getAttribute('data-awall') === '1'; (aw || []).forEach(function (x) { awOpen[x.y] = aon; }); }
    else if (t.hasAttribute('data-tlsec')) { var ty = t.getAttribute('data-tlsec'); tlOpen[ty] = !tlOpen[ty]; }
    else if (t.hasAttribute('data-tlall')) { var on = t.getAttribute('data-tlall') === '1'; tx.seasons.forEach(function (s) { tlOpen[s.year] = on; }); }
    else if (t.hasAttribute('data-pst')) pst = t.getAttribute('data-pst');
    else if (t.hasAttribute('data-pretry')) { perr = ''; }
    else if (t.hasAttribute('data-awretry')) { awErr = ''; }
    else if (t.hasAttribute('data-ssort')) ssort = t.getAttribute('data-ssort');
    else if (t.hasAttribute('data-sdir')) sdir = t.getAttribute('data-sdir');
    else if (t.hasAttribute('data-pall')) pgAll = !pgAll;
    else if (t.hasAttribute('data-active')) activeOnly = !activeOnly;
    else return;
    render();
  }
  function onChange(e) {
    var t = e.target; if (!t.hasAttribute) return;
    if (t.hasAttribute('data-rows')) { rows = parseInt(t.value, 10); render(); }
    else if (t.hasAttribute('data-ppos')) { ppos = t.value; render(); }
    else if (t.hasAttribute('data-pyr')) { pyr = t.value; render(); }
    else if (t.hasAttribute('data-pcnt')) { pcnt = parseInt(t.value, 10); render(); }
    else if (t.hasAttribute('data-tfy')) { tfY = t.value; render(); }
    else if (t.hasAttribute('data-tly')) { tlY = t.value; render(); }
    else if (t.hasAttribute('data-tla')) { tlA = t.value; render(); }
    else if (t.hasAttribute('data-tlb')) { tlB = t.value; render(); }
  }


  // ---------- Highlights: the headline records on one screen, read from the same tables as every other view ----------
  var hlCache = null, hlAll = false, hlNav = [];
  var HL_SECT = { overall: 'Standings', points: 'Records', misc: 'Records', seasons: 'Records', draft: 'Records', tx: 'Moves' };
  var HL_PICK = [
    { v: 'overall', re: /^Overall record/, label: 'Most career wins' },
    { v: 'points', p: 'all', re: /^Most points scored/, label: 'Most career points' },
    { v: 'points', p: 'season', re: /^Most points in a season/, label: 'Most points in a season' },
    { v: 'points', p: 'week', re: /^Most points in a week/, label: 'Most points in a week' },
    { v: 'points', p: 'week', re: /^Fewest points in a week/, label: 'Fewest points in a week' },
    { v: 'misc', re: /^Longest winning/, label: 'Longest winning streak', unit: ' games' },
    { v: 'misc', re: /^Longest losing/, label: 'Longest losing streak', unit: ' games' },
    { v: 'misc', re: /^Largest point difference/, label: 'Largest point difference' },
    { v: 'tx', s: 'all', m: 'trades', label: 'Most trades, career' },
    { v: 'tx', s: 'partners', label: 'Most trades between two owners' },
    { v: 'tx', s: 'all', m: 'moves', label: 'Most total moves, career' }
  ];
  function hlCombos() {
    var c = [{ view: 'overall' }, { view: 'misc' }, { view: 'seasons' }, { view: 'points', pts: 'all' }, { view: 'points', pts: 'season' }, { view: 'points', pts: 'week' }];
    if (dr) c.push({ view: 'draft' });
    if (tx) {
      ['all', 'season'].forEach(function (x) { TXM.forEach(function (m) { if (m[0] !== 'props') c.push({ view: 'tx', txs: x, txm: m[0] }); }); });
      c.push({ view: 'tx', txs: 'partners' });
    }
    return c;
  }
  function hlCollect() {
    var key = data.games.length + '|' + data.games.reduce(function (n, g) { return n + (g.y >= data.years[data.years.length - 1] ? g.a.s + g.b.s : 0); }, 0).toFixed(2) + '|' + (tx ? tx.seasons.length : 0) + '|' + (dr ? 1 : 0) + '|' + data.years.length;
    if (hlCache && hlCache.key === key) return hlCache.items;
    var items = [], seen = {};
    hlCombos().forEach(function (c) { (c.view === 'points' && c.pts === 'week' ? ['reg', 'all'] : ['reg']).forEach(function (kd) {
      var sv = { view: view, kind: kind, pts: pts, txm: txm, txs: txs, activeOnly: activeOnly, rows: rows };
      try {
        activeOnly = false; rows = 10; kind = kd; view = c.view; if (c.pts) pts = c.pts; if (c.txm) txm = c.txm; if (c.txs) txs = c.txs;
        var top = watchTop(watchRun(c.view)), first = true;
        Object.keys(top).forEach(function (t) {
          var a = top[t]; if (!a.owners.length) return;
          var id = kd + '|' + t + '|' + a.key + '|' + a.val; if (seen[id]) return; seen[id] = 1;
          items.push({ sect: HL_SECT[c.view], c: c, title: t, owners: a.owners, ent: a.entT, val: a.val, first: first, k: kd }); first = false;
        });
      } catch (e) {}
      view = sv.view; kind = sv.kind; pts = sv.pts; txm = sv.txm; txs = sv.txs; activeOnly = sv.activeOnly; rows = sv.rows;
    }); });
    hlCache = { key: key, items: items }; return items;
  }
  function hlFind(items, p) {
    for (var i = 0; i < items.length; i++) {
      var it = items[i], c = it.c;
      if (p.k ? it.k !== p.k : it.k === 'all') continue;
      if (c.view !== p.v || (p.p && c.pts !== p.p) || (p.s && c.txs !== p.s) || (p.m && c.txm !== p.m)) continue;
      if (p.re ? p.re.test(it.title) : it.first) return it;
    }
    return null;
  }
  function hlNew(it) {
    var who = it.owners.join(' & ');
    return watchItems.some(function (w) { return w.view === it.c.view && w.title === it.title && w.holder === who && w.kinds.indexOf(it.k === 'all' || it.c.view === 'tx' || it.c.view === 'draft' ? 'all' : 'reg') >= 0; });
  }
  function hlCard(label, who, ent, val, unit, nav, nw, sub) {
    hlNav.push(nav);
    return '<div class="rb-hc" data-hl="' + (hlNav.length - 1) + '" tabindex="0">' + (nw ? '<span class="rb-hn">NEW</span>' : '') + '<p class="k">' + esc(label) + '</p><p class="v">' + esc(/^\d{4,}(\.\d+)?$/.test(val) ? Number(val).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: val.indexOf('.') > 0 ? 2 : 0 }) : val) + esc(unit || '') + '</p><p class="w">' + esc(who) + '</p>' + (ent ? '<p class="m">' + esc(ent) + '</p>' : '') + (sub ? '<p class="m">' + esc(sub) + '</p>' : '') + '</div>';
  }
  // Week records: the card shows the best (or worst) single score in any game, with the regular season mark on a second line.
  function hlCardFor(items, it, label, unit, nav) {
    var al = null;
    if (it.c.view === 'points' && it.c.pts === 'week') items.forEach(function (x) { if (x.k === 'all' && x.title === it.title) al = x; });
    if (!al) return hlCard(label, it.owners.join(' & '), it.ent, it.val, unit, nav, hlNew(it), /^(overall|points|misc|seasons)$/.test(it.c.view) ? 'Regular season' : '');
    var same = al.owners.join(' & ') === it.owners.join(' & ') && al.val === it.val;
    nav.kind = 'all';
    return hlCard(label, al.owners.join(' & '), al.ent + (same ? '' : ' (playoffs)'), al.val, unit, nav, hlNew(al), 'Any game');
  }
  function hlTitles() {
    var best = 0, who = [];
    Object.keys(data.owners).forEach(function (k) { if (k === 'unknown') return; var n = trophies(k); if (n > best) { best = n; who = [k]; } else if (n === best && n) who.push(k); });
    return best ? { n: best, who: who.map(function (k) { return data.owners[k].display || k; }).join(' & ') } : null;
  }
  function viewHighlights() {
    var items = hlCollect(), picks = '', i;
    hlNav = [];
    var hlSeen = {};   // the same holder and value is shown once, so a record that sits in two tables is not repeated
    function hlKey(x) { return x.owners.join('&') + '|' + x.val; }
    HL_PICK.forEach(function (p) { var it = hlFind(items, p); if (it) hlSeen[hlKey(it)] = 1; if (it) picks += hlCardFor(items, it, p.label, p.unit, { view: p.v, pts: p.p, txs: p.s, txm: p.m }); });
    var t = hlTitles(); if (t) picks += hlCard('Most titles', t.who, '', String(t.n), '', { view: 'owners' });
    var h = '<div class="rb-box"><h3>Headline records</h3><div class="rb-hg">' + picks + '</div></div>';
    h += '<div style="margin:12px 0"><button data-hlall>' + (hlAll ? 'Hide all records' : 'Show all records') + '</button></div>';
    if (hlAll) {
      ['Standings', 'Records', 'Moves'].forEach(function (sec) {
        var cs = '';
        items.forEach(function (it) { if (it.sect === sec && it.k !== 'all' && !hlSeen[hlKey(it)]) { hlSeen[hlKey(it)] = 1; cs += hlCardFor(items, it, it.title, '', { view: it.c.view, pts: it.c.pts, txs: it.c.txs, txm: it.c.txm }); } });
        if (cs) h += '<div class="rb-box"><h3>All records: ' + sec + '</h3><div class="rb-hg">' + cs + '</div></div>';
      });
    }
    return h + '<div class="rb-note">Each card shows who holds the record right now, counting the regular season. The single week records show the best or worst score in any game (the Regular season button on the table shows the regular season mark). Only games between two teams count, so a team that was already out and just set a lineup is never included. The Regular season, All games and Playoffs buttons on each table still work. Tap a card to open the full table behind it. NEW means the record was set or tied this season. Cards update on their own as seasons are added.</div>';
  }

  // ---------- Records Watch: records set or tied this season, drawn on the league home page ----------
  // Every record table is built twice, once with the newest season and once without it. If the top row changed, a record
  // was set or tied this season. Read only. Any failure just leaves the box out; nothing else on the page is touched.
  var watchTimer = null, watchBusy = false, watchAll = false, watchItems = [];
  var WATCH_NAMES = { overall: 'Overall', series: 'Series', points: 'Team points', misc: 'Misc and streaks', seasons: 'Season records', draft: 'Draft picks', tx: 'Transactions' };
  var KIND_NAMES = { all: 'all games', reg: 'regular season', post: 'playoffs', suck: 'Suckoffs' };
  function watchRun(v) { return { overall: viewOverall, series: viewSeries, points: viewPoints, misc: viewMisc, seasons: viewSeasons, draft: viewDraft, tx: viewTx }[v](); }
  function watchCombos() {
    var c = [], kinds = ['all', 'reg', 'post', 'suck'];
    ['overall', 'misc', 'seasons'].forEach(function (v) { kinds.forEach(function (k) { c.push({ view: v, kind: k }); }); });   // Series is left out on purpose (Dec 30): it is a head to head grid, its first row is just the first owner listed, not a record holder
    ['all', 'season', 'week'].forEach(function (p) { kinds.forEach(function (k) { c.push({ view: 'points', pts: p, kind: k }); }); });
    if (dr) c.push({ view: 'draft', kind: 'all' });
    if (tx) {
      ['season', 'all'].forEach(function (x) { TXM.forEach(function (m) { c.push({ view: 'tx', txs: x, txm: m[0], kind: 'all' }); }); });
      c.push({ view: 'tx', txs: 'partners', kind: 'all' });
    }
    return c;
  }
  function watchPrev(cy) {
    var d = { years: data.years.filter(function (y) { return y < cy; }), seasons: {}, owners: {}, games: data.games.filter(function (g) { return g.y < cy; }), errors: [] };
    d.years.forEach(function (y) { d.seasons[y] = data.seasons[y]; });
    Object.keys(data.owners).forEach(function (k) {
      var o = data.owners[k], ss = o.seasons.filter(function (x) { return x.y < cy; });
      if (ss.length) d.owners[k] = { key: o.key, display: o.display, seasons: ss };
    });
    var t = tx ? Object.assign({}, tx, { seasons: tx.seasons.filter(function (x) { return x.year < cy; }) }) : null;
    var r = null; if (dr) { r = Object.assign({}, dr, { drafts: {} }); Object.keys(dr.drafts).forEach(function (y) { if (+y < cy) r.drafts[y] = dr.drafts[y]; }); }
    return { data: d, tx: t, dr: r };
  }
  // The first row of every table in a piece of HTML: who holds it (owner names plus any year or week cell) and the number shown.
  function watchTop(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html'), out = {};
    [].forEach.call(doc.querySelectorAll('.rb-box'), function (b) {
      var h = b.querySelector('h3'), t = b.querySelector('table'); if (!h || !t) return;
      var trs = [].slice.call(t.querySelectorAll('tr')), heads = [].map.call(trs[0].children, function (x) { return x.textContent.trim().toLowerCase(); });
      var tr = trs.filter(function (r) { return r.querySelector('td'); })[0]; if (!tr) return;
      var tds = [].slice.call(tr.children), owners = [], ent = [], entT = [], val = '';
      tds.forEach(function (td, i) {
        var o = td.querySelector('.own');
        if (o) { var sp = /^(owner|winner)/.test(heads[i] || '') ? o.querySelector('span') : null; if (sp) { var c = sp.cloneNode(true); [].forEach.call(c.querySelectorAll('small'), function (z) { z.remove(); }); owners.push(c.textContent.trim()); } return; }
        if (/^(year|season|week|date|opponent|vs|round|against)$/.test(heads[i] || '')) { ent.push(td.textContent.trim()); entT.push((heads[i] === 'week' ? 'wk ' : /^(vs|against|opponent)$/.test(heads[i]) ? 'vs ' : '') + td.textContent.trim()); }
        if (!val && /(^| )hi( |$)/.test(td.className)) val = td.textContent.trim();
      });
      if (!val) for (var i = 0; i < tds.length; i++) if (/(^| )n( |$)/.test(tds[i].className)) { val = tds[i].textContent.trim(); break; }
      out[h.textContent.trim()] = { key: owners.join('&') + '|' + ent.join(','), owners: owners, ent: ent.join(' '), entT: entT.join(' '), val: val };
    });
    return out;
  }
  function watchScan(done, as) {
    var cy = as || data.years[data.years.length - 1], combos = watchCombos(), prev = watchPrev(cy), full = as ? watchPrev(as + 1) : { data: data, tx: tx, dr: dr }, found = {}, i = 0;
    function step() {
      if (i >= combos.length) { done(cy, Object.keys(found).map(function (k) { return found[k]; })); return; }
      var c = combos[i++], sv = { view: view, kind: kind, pts: pts, txm: txm, txs: txs, activeOnly: activeOnly, rows: rows, data: data, tx: tx, dr: dr };
      try {
        activeOnly = false; rows = 10; view = c.view; kind = c.kind; if (c.pts) pts = c.pts; if (c.txm) txm = c.txm; if (c.txs) txs = c.txs;
        data = full.data; tx = full.tx; dr = full.dr; var f = watchTop(watchRun(c.view));
        data = prev.data; tx = prev.tx; dr = prev.dr; var p = watchTop(watchRun(c.view));
        Object.keys(f).forEach(function (t) {
          var a = f[t], b = p[t]; if (!b || a.key === b.key || !a.owners.length) return;
          var id = c.view + '|' + (c.pts || '') + '|' + t + '|' + a.key + '|' + a.val;
          if (found[id]) { found[id].kinds.push(c.kind); return; }
          var na = parseFloat(String(a.val).replace(/,/g, '')), nb = parseFloat(String(b.val).replace(/,/g, ''));
          found[id] = { view: c.view, title: t, holder: a.owners.join(' & '), ent: a.ent, val: a.val, pHolder: b.owners.join(' & '), pEnt: b.ent, pVal: b.val, tie: isFinite(na) && isFinite(nb) && na === nb, kinds: [c.kind] };
        });
      } catch (e) {}
      data = sv.data; tx = sv.tx; dr = sv.dr; view = sv.view; kind = sv.kind; pts = sv.pts; txm = sv.txm; txs = sv.txs; activeOnly = sv.activeOnly; rows = sv.rows;
      setTimeout(step, 0);
    }
    step();
  }
  function watchSoon(ms) { clearTimeout(watchTimer); watchTimer = setTimeout(runWatch, ms || 1500); }
  function runWatch() {
    if (watchBusy || !data || !/\/home\//.test(location.pathname)) return;
    watchBusy = true;
    try {
      watchScan(function (cy, items) {
        watchBusy = false;
        var order = ['overall', 'series', 'points', 'misc', 'seasons', 'draft', 'tx'];
        items.sort(function (a, b) { return order.indexOf(a.view) - order.indexOf(b.view); });
        watchItems = items; try { drawWatch(cy, items); } catch (e) {} try { if (view === 'highlights' && data && root) render(); } catch (e) {}
      });
    } catch (e) { watchBusy = false; }
  }
  function openRecordsTab() {
    var li = [].slice.call(document.querySelectorAll('li[id^=tab]')).filter(function (x) { return /historical league records/i.test(x.textContent); })[0];
    if (!li) return;
    var n = li.id.replace('tab', '');
    if (typeof window.show_tab === 'function') window.show_tab(n); else li.click();
    var h = document.getElementById('tab' + n); if (h && h.scrollIntoView) h.scrollIntoView({ block: 'start' });
  }
  function drawWatch(cy, items) {
    var box = document.getElementById('dm-record-watch');
    // Same record listed under two names (for example Team points and Season records): show it once. Only the box is trimmed; the list the Highlights cards read is left whole.
    var seenRec = {}; items = items.filter(function (it) { var k = [it.holder, it.ent, it.val, it.pHolder, it.pEnt, it.pVal, it.tie ? 't' : 'n'].join('|'); if (seenRec[k]) return false; seenRec[k] = 1; return true; });
    if (!items.length) { if (box) box.remove(); return; }
    if (!document.getElementById('dm-record-watch-css')) {
      var st = document.createElement('style'); st.id = 'dm-record-watch-css';
      st.textContent = '#dm-record-watch{background:#141214;border:1px solid #2a282c;border-left:3px solid #f6a73c;margin:8px 0 12px;padding:8px 14px;font-family:Oswald,Arial,sans-serif;color:#e6e8ec}' +
        '#dm-record-watch .t{font:600 11px/1 Oswald,Arial,sans-serif;letter-spacing:2px;color:#8a8d93;text-transform:uppercase;margin:0 0 6px}' +
        '#dm-record-watch .r{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:4px 0;font-size:13px;border-top:1px solid #1d1a1e}' +
        '#dm-record-watch .r b{flex:0 0 auto;font-weight:600}' +
        '#dm-record-watch .r span.n{color:#a9adb5;flex:1 1 220px}' +
        '#dm-record-watch .p{display:inline-block;min-width:48px;text-align:center;padding:1px 5px;border-radius:2px;font:700 9px/1.5 Oswald,Arial,sans-serif;letter-spacing:.8px;text-transform:uppercase;white-space:nowrap;border:1px solid #f6a73c;color:#f6a73c}' +
        '#dm-record-watch .p.new{background:#f6a73c;color:#0b0a0b}' +
        '#dm-record-watch button{font:600 11px Oswald,Arial,sans-serif;letter-spacing:1px;text-transform:uppercase;background:#141214;color:#c9ccd1;border:1px solid #2a282c;border-radius:3px;padding:4px 10px;margin:6px 6px 0 0;cursor:pointer}';
      document.head.appendChild(st);
    }
    if (!box) {
      var host = document.getElementById('withmenus') || document.getElementById('contentframe'); if (!host) return;
      box = document.createElement('div'); box.id = 'dm-record-watch';
      var tw = document.getElementById('dm-taxi-watch');
      if (tw && tw.parentNode === host) host.insertBefore(box, tw.nextSibling); else host.insertBefore(box, host.firstChild);
      box.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-rwall')) { watchAll = !watchAll; drawWatch(cy, watchItems); } else if (b.hasAttribute('data-rwopen')) openRecordsTab();
      });
    }
    var lim = watchAll ? items.length : 6, h = '<div class="t">Records Watch &middot; set or tied in ' + cy + ' (' + items.length + ')</div>';
    items.slice(0, lim).forEach(function (it) {
      var kinds = it.kinds.length === 3 || it.kinds.indexOf('all') >= 0 ? '' : ' (' + it.kinds.map(function (k) { return KIND_NAMES[k]; }).join(', ') + ')';
      var was = it.pHolder ? ' &middot; was ' + esc(it.pHolder) + (it.pEnt ? ' ' + esc(it.pEnt) : '') + (it.pVal ? ' ' + esc(it.pVal) : '') : '';
      h += '<div class="r"><span class="p ' + (it.tie ? '' : 'new') + '">' + (it.tie ? 'Tied' : 'New') + '</span><b>' + esc(it.holder) + '</b><span class="n">' + esc(WATCH_NAMES[it.view]) + ' &middot; ' + esc(it.title) + kinds + (it.ent ? ' &middot; ' + esc(it.ent) : '') + (it.val ? ' &middot; ' + esc(it.val) : '') + was + '</span></div>';
    });
    h += (items.length > 6 ? '<button data-rwall>' + (watchAll ? 'Show fewer' : 'Show all ' + items.length) + '</button>' : '') + '<button data-rwopen>Open the Record Book</button>';
    if (box.getAttribute('data-h') !== h) { box.innerHTML = h; box.setAttribute('data-h', h); }
  }
  // The Taxi Watch and Records Watch boxes belong on the Main tab only (Records Watch first), not on every home page tab.
  function syncNotices() {
    try {
      var h = (location.hash || '').replace('#', ''), main = (h === '' || h === '0');
      document.body.classList.toggle('dm-notmain', !main);
      var rw = document.getElementById('dm-record-watch'), tw = document.getElementById('dm-taxi-watch');
      if (rw && tw && rw.parentNode === tw.parentNode && (tw.compareDocumentPosition(rw) & 2) === 0) tw.parentNode.insertBefore(rw, tw);   // Records Watch above Taxi Watch
    } catch (e) {}
  }
  if (!document.getElementById('dm-notices-css')) { var ns = document.createElement('style'); ns.id = 'dm-notices-css'; ns.textContent = 'body.dm-notmain #dm-taxi-watch,body.dm-notmain #dm-record-watch{display:none!important}'; document.head.appendChild(ns); }
  window.addEventListener('hashchange', syncNotices); document.addEventListener('click', function () { setTimeout(syncNotices, 150); }, true);
  [500, 1500, 3000, 6000, 10000].forEach(function (ms) { setTimeout(syncNotices, ms); });
  window.DMDLRecordWatch = { run: runWatch, items: function () { return watchItems; }, replay: function (y, cb) { watchScan(function (cy, items) { cb(items); }, y); } };

  function start() {
    root = document.getElementById('dmdl-records');
    if (!root || !window.DMDLHistory || !window.DMDLHistoryCalc) return false;
    calc = window.DMDLHistoryCalc;
    style();
    root.addEventListener('click', onClick); root.addEventListener('change', onChange);
    root.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('data-hl') !== null) { e.preventDefault(); onClick(e); } });
    root.addEventListener('load', function (e) { var t = e.target; if (t && t.tagName === 'IMG' && t.closest && t.closest('.rb-teams')) shapeImg(t, false); }, true);
    window.DMDLHistory.onProgress(function () { if (!data) renderLoading(); });
    renderLoading();
    window.DMDLHistory.load().then(function (d) { data = d; render(); var ptx = loadTx(), pdr = loadDraft(); Promise.all([ptx, pdr]).then(function () { if (view === 'highlights') render(); watchSoon(500); }, function () { if (view === 'highlights') render(); watchSoon(500); }); try { window.DMDLHistory.startLive(function (nd) { data = nd; render(); watchSoon(8000); }); } catch (e) {} }).catch(function (e) {
      root.innerHTML = '<div class="rb-note">The record book could not load: ' + esc(e && e.message) + '</div>';
    });
    return true;
  }

  var tries = 0;
  (function wait() { if (start() || ++tries > 60) return; setTimeout(wait, 250); })();
})();
