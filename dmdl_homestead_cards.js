/* DMDL Homestead cards, version 1 (test league). Loaded by dmdl_homestead_header.js on the home page only.
   Each card is its own function in CARDS below, so adding, moving or removing one is a one-line change.
   Reads only what MFL gives to this page: the league export, the live scoring export, and the owner's own Submit Lineup page.
   It never saves anything. To turn it all off: set ENABLED to false. Colors come from the P block. */
(function () {
  var ENABLED = true;
  if (!ENABLED || window.__dmdlHsCards) return;
  var hdr = document.getElementById('homestead-header');
  if (!hdr) return;
  window.__dmdlHsCards = true;

  var P = { red: '#c8102e', amber: '#f6a73c', white: '#e6e8ec', silver: '#c9ccd1', mute: '#a9adb5', ok: '#5fe39a', okBg: '#0f2a1a', okLine: '#1f6b43', panel: '#141214', line: '#2a262b', bad: '#ff8a7a' };

  var css = [
    '#dmdl-hs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:12px 0;font-family:Oswald,sans-serif;color:' + P.white + '}',
    '#dmdl-hs .c{background:' + P.panel + ';border:1px solid ' + P.line + ';border-top:2px solid ' + P.red + ';border-radius:10px;padding:14px 16px;min-width:0}',
    '#dmdl-hs .c h3{margin:0 0 10px;font:600 12px/1 Oswald,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:' + P.mute + ';border:0;background:none;padding:0}',
    '#dmdl-hs .pill{display:inline-block;border-radius:20px;padding:5px 12px;font-size:13px;font-weight:600;letter-spacing:.05em;border:1px solid ' + P.okLine + ';background:' + P.okBg + ';color:' + P.ok + '}',
    '#dmdl-hs .pill.bad{border-color:' + P.amber + ';background:#2a1d08;color:' + P.amber + '}',
    '#dmdl-hs .big{font-size:30px;font-weight:600;color:' + P.amber + ';line-height:1.1}',
    '#dmdl-hs .sm{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:' + P.mute + '}',
    '#dmdl-hs .row{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-top:10px}',
    '#dmdl-hs .warn{margin-top:10px;font-size:12px;color:' + P.bad + '}',
    '#dmdl-hs a.btn{display:inline-block;border:1px solid ' + P.red + ';background:' + P.red + ';color:#fff;border-radius:8px;padding:9px 16px;font:600 13px Oswald,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-decoration:none;margin-top:12px}',
    '#dmdl-hs a.btn.alt{background:transparent;border-color:#3a343b;color:' + P.silver + '}',
    '#dmdl-hs a.btn:hover{filter:brightness(1.12)}',
    '#dmdl-hs .qa{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
    '#dmdl-hs .qa a{display:block;text-align:center;border:1px solid #3a343b;background:#1b191c;color:' + P.white + ';border-radius:8px;padding:11px 8px;font:600 13px Oswald,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-decoration:none}',
    '#dmdl-hs .qa a:hover{border-color:' + P.amber + ';color:' + P.amber + '}',
    '#dmdl-hs .vs{display:flex;align-items:center;justify-content:space-between;gap:8px}',
    '#dmdl-hs .vs .t{flex:1;min-width:0;font-size:14px;line-height:1.2}',
    '#dmdl-hs .vs .t b{display:block;font-size:26px;font-weight:600;color:' + P.white + '}',
    '#dmdl-hs .vs .t.r{text-align:right}',
    '#dmdl-hs .vs .t.lead b{color:' + P.amber + '}',
    '#dmdl-hs .vs .x{color:' + P.mute + ';font-size:12px;letter-spacing:.1em}',
    '@media(max-width:800px){#dmdl-hs{grid-template-columns:minmax(0,1fr)}}'
  ].join('\n');
  var st = document.createElement('style');
  st.id = 'dmdl-hs-css';
  st.textContent = css;
  document.head.appendChild(st);

  var root = document.createElement('div');
  root.id = 'dmdl-hs';
  hdr.parentNode.insertBefore(root, hdr.nextSibling);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function decode(s) { var t = document.createElement('textarea'); t.innerHTML = String(s == null ? '' : s); return t.value; }
  function card(title, html) { var d = document.createElement('div'); d.className = 'c'; d.innerHTML = '<h3>' + esc(title) + '</h3>' + html; return d; }
  function navLink(label) {
    var all = document.querySelectorAll('a'), want = label.toLowerCase().replace(/\s+/g, '');
    for (var i = 0; i < all.length; i++) {
      var t = (all[i].textContent || '').toLowerCase().replace(/\s+/g, '');
      if (t === want && all[i].getAttribute('href') && !/^#/.test(all[i].getAttribute('href'))) return all[i].getAttribute('href');
    }
    return '';
  }

  var ym = location.pathname.match(/\/(\d{4})\//), year = ym ? ym[1] : String(new Date().getFullYear());
  var lm = location.pathname.match(/\/(\d{3,6})\/?$/) || location.search.match(/[?&]L=(\d+)/);
  var lid = (typeof league_id !== 'undefined' && league_id) || (lm && lm[1]);
  if (!lid) return;
  var pageFid = (typeof franchise_id !== 'undefined' && franchise_id) ? String(franchise_id) : '';
  var img = hdr.querySelector('img'), altName = img ? (img.getAttribute('alt') || '').trim() : '';

  // ---- data: who am I, and the league's team names ----
  function getMe() {
    return fetch('/' + year + '/export?L=' + lid + '&JSON=1&TYPE=league', { credentials: 'include' }).then(function (r) { return r.json(); }).then(function (j) {
      var teams = [].concat(j.league.franchises.franchise), me = null, names = {};
      teams.forEach(function (t) { names[t.id] = decode(t.name); });
      if (pageFid && pageFid !== '0000') teams.forEach(function (t) { if (t.id === pageFid) me = t; });
      if (!me && altName) teams.forEach(function (t) { if (!me && decode(t.name).trim() === altName) me = t; });
      return { me: me, names: names };
    });
  }

  // ---- My Week: read the Submit Lineup page for this franchise ----
  var DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function nowPT() { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })); }
  function kick(txt) {
    var m = txt.match(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\s+(\d{1,2}):(\d{2})\s*([ap])\.m\./i);
    if (!m) return null;
    var n = nowPT(), d = new Date(n.getTime()), h = (+m[2]) % 12 + (/p/i.test(m[4]) ? 12 : 0);
    d.setHours(h, +m[3], 0, 0);
    d.setDate(d.getDate() + ((DAYS[m[1]] - n.getDay() + 7) % 7));
    if (d < n) d.setDate(d.getDate() + 7);
    return { at: d, label: m[1] + ' ' + m[2] + ':' + m[3] + ' ' + m[4].toUpperCase() + 'M' };
  }
  function fmt(ms) { var m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60); return h > 0 ? h + 'h ' + ('0' + (m % 60)).slice(-2) + 'm' : m + 'm'; }

  function readLineup(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html'), tbl = null;
    [].forEach.call(doc.querySelectorAll('table.report'), function (t) { if (!tbl && t.querySelector('input[type=checkbox]') && /Select\s+\d/i.test(t.textContent)) tbl = t; });
    if (!tbl) return null;
    var header = null, total = 0, groups = [], cur = null, projIdx = -1, injIdx = -1, byeIdx = -1;
    [].forEach.call(tbl.rows, function (tr) {
      var th = tr.querySelector('th'), cb = tr.querySelector('input[type=checkbox]'), t = th ? th.textContent.replace(/\s+/g, ' ').trim() : '';
      if (th && !header && /Player/i.test(tr.textContent) && /Proj/i.test(tr.textContent)) header = tr;
      var mt = t.match(/Select A Total Of (\d+) Starters/i); if (mt) total = +mt[1];
      var mg = t.match(/^Select\s+(\d+)(?:-(\d+))?\s+([A-Z]{1,3}):/);
      if (mg) { cur = { min: +mg[1], max: mg[2] ? +mg[2] : +mg[1], pos: mg[3], rows: [] }; groups.push(cur); }
      else if (th && /Tie-Breaker/i.test(t)) cur = null;
      if (cb && cur) cur.rows.push({ tr: tr, cb: cb });
    });
    if (!groups.length) return null;
    if (header) [].forEach.call(header.cells, function (c, i) { var x = c.textContent.trim(); if (/^Proj/i.test(x)) projIdx = i; if (/^Inj/i.test(x)) injIdx = i; if (/^Bye/i.test(x)) byeIdx = i; });
    var wm = doc.body.textContent.match(/Lineup\s+for\s+Week\s+(\d+)/i), week = wm ? +wm[1] : 0;
    var picked = 0, proj = 0, bad = [], outs = [], locked = 0, kicks = [];
    groups.forEach(function (g) {
      var n = 0;
      g.rows.forEach(function (r) {
        var tds = r.tr.querySelectorAll('td'), isLocked = !!(tds[0] && /\*/.test(tds[0].textContent));
        var k = tds[1] ? kick(tds[1].textContent) : null;
        if (k && !isLocked) kicks.push(k);
        if (!r.cb.checked) return;
        n++;
        if (isLocked) locked++;
        var p = projIdx > -1 && r.tr.cells[projIdx] ? parseFloat(r.tr.cells[projIdx].textContent) : NaN; if (!isNaN(p)) proj += p;
        var inj = injIdx > -1 && r.tr.cells[injIdx] ? r.tr.cells[injIdx].textContent.trim() : '';
        var bye = byeIdx > -1 && r.tr.cells[byeIdx] ? parseInt(r.tr.cells[byeIdx].textContent, 10) : NaN;
        var a = r.tr.querySelector('a[class*="position_"]'), nm = a ? a.textContent.replace(/\*/g, '').replace(/\s+[A-Z]{2,3}\s+[A-Z]{1,3}$/, '').trim() : 'Starter';
        if (/^(O|OUT|IR|SUS)$/i.test(inj)) outs.push(nm + ' (' + inj.toUpperCase() + ')');
        else if (week && bye === week) outs.push(nm + ' (bye)');
      });
      picked += n;
      if (n < g.min) bad.push('pick ' + (g.min - n) + ' more ' + g.pos); else if (n > g.max) bad.push('too many ' + g.pos);
    });
    if (total && picked < total) bad.unshift('pick ' + (total - picked) + ' more starter' + (total - picked > 1 ? 's' : ''));
    if (total && picked > total) bad.unshift('too many starters');
    kicks.sort(function (a, b) { return a.at - b.at; });
    return { picked: picked, total: total, proj: proj, bad: bad, outs: outs, locked: locked, kicks: kicks, week: week };
  }

  function weekCard(me) {
    var el = card('My week', '<div class="sm">Loading your lineup</div>');
    var base = '/' + year + '/lineup?LEAGUE_ID=' + lid + '&FRANCHISE=' + me.id + '&SELECT=Select+Franchise';
    var link = navLink('Submit Lineup') || base;
    fetch(base, { credentials: 'include' }).then(function (r) { return r.text(); }).then(function (html) {
      var d = readLineup(html);
      if (!d) { el.innerHTML = '<h3>My week</h3><div class="sm">Could not read the lineup page.</div><a class="btn" href="' + link + '">Open Submit Lineup</a>'; return; }
      function paint() {
        var good = !d.bad.length && !d.outs.length, n = nowPT(), nx = null;
        d.kicks.forEach(function (k) { if (!nx && k.at > n) nx = k; });
        var h = '<h3>My week' + (d.week ? ' \u00b7 Week ' + d.week : '') + '</h3>';
        h += '<span class="pill' + (good ? '' : ' bad') + '">' + (good ? '\u2713 ' + d.picked + ' of ' + d.total + ' starters \u00b7 lineup OK' : esc(d.bad[0] || (d.outs.length + ' starter' + (d.outs.length > 1 ? 's' : '') + ' to check'))) + '</span>';
        h += '<div class="row"><div><div class="sm">Projected</div><div class="big">' + d.proj.toFixed(2) + '</div></div>';
        h += '<div style="text-align:right"><div class="sm">' + (nx ? 'Next kickoff \u00b7 ' + nx.label : 'All games started') + '</div><div class="big" style="font-size:20px">' + (nx ? 'in ' + fmt(nx.at - n) : '') + '</div></div></div>';
        if (d.outs.length) h += '<div class="warn">Check: ' + esc(d.outs.join(', ')) + '</div>';
        h += '<a class="btn" href="' + link + '">' + (good ? 'Open Submit Lineup' : 'Fix your lineup') + '</a>';
        el.innerHTML = h;
      }
      paint();
      setInterval(paint, 30000);
    }).catch(function () { el.innerHTML = '<h3>My week</h3><div class="sm">Could not load your lineup.</div><a class="btn" href="' + link + '">Open Submit Lineup</a>'; });
    return el;
  }

  function actionsCard() {
    var items = [['Submit Lineup', 'Submit Lineup'], ['Add / Drop', 'Add/Drops'], ['Trades', 'Trades'], ['Live Scoring', 'Live Scoring'], ['Rosters', 'Rosters'], ['Draft', 'Draft'], ['Taxi Squad', 'Taxi Squad'], ['IR', 'Injured Reserve']], h = '<div class="qa">';
    items.forEach(function (it) { var href = navLink(it[1]); if (href) h += '<a href="' + href + '">' + esc(it[0]) + '</a>'; });
    h += '</div>';
    return card('Quick actions', h);
  }

  function matchupCard(me, names) {
    var el = card('My matchup', '<div class="sm">Loading</div>');
    var live = navLink('Live Scoring');
    var btn = live ? '<a class="btn alt" href="' + live + '">Open Live Scoring</a>' : '';
    var base = '/' + year + '/export?L=' + lid + '&JSON=1&TYPE=';
    function get(t) { return fetch(base + t, { credentials: 'include' }).then(function (r) { return r.json(); }); }
    get('liveScoring').then(function (j) {
      var ls = j.liveScoring || {}, wk = ls.week, fr = [].concat(ls.franchise || []);
      var a = fr.filter(function (f) { return f.id === me.id; })[0];
      if (!a) { el.innerHTML = '<h3>My matchup</h3><div class="sm">No scoring yet this week.</div>' + btn; return; }
      return get('schedule&W=' + wk).then(function (sj) {
        var ws = [].concat((sj.schedule && sj.schedule.weeklySchedule) || []), opp = null;
        ws.forEach(function (w) { [].concat(w.matchup || []).forEach(function (m) { var f = [].concat(m.franchise || []); f.forEach(function (x) { if (x.id === me.id) f.forEach(function (y) { if (y.id !== me.id) opp = y.id; }); }); }); });
        var sa = parseFloat(a.score) || 0, h;
        if (opp) {
          var b = fr.filter(function (f) { return f.id === opp; })[0] || {}, sb = parseFloat(b.score) || 0;
          h = '<h3>My matchup \u00b7 Week ' + esc(wk) + '</h3><div class="vs"><div class="t' + (sa > sb ? ' lead' : '') + '">' + esc(names[me.id]) + '<b>' + sa.toFixed(2) + '</b></div><div class="x">VS</div>';
          h += '<div class="t r' + (sb > sa ? ' lead' : '') + '">' + esc(names[opp] || 'Opponent') + '<b>' + sb.toFixed(2) + '</b></div></div>';
          h += '<div class="row"><div class="sm">You: ' + esc(a.playersYetToPlay || 0) + ' yet to play</div><div class="sm">Them: ' + esc(b.playersYetToPlay || 0) + ' yet to play</div></div>';
        } else {
          var rank = 1 + fr.filter(function (f) { return (parseFloat(f.score) || 0) > sa; }).length;
          h = '<h3>My score \u00b7 Week ' + esc(wk) + '</h3><div class="row" style="margin-top:0"><div><div class="sm">Live score</div><div class="big">' + sa.toFixed(2) + '</div></div>';
          h += '<div style="text-align:right"><div class="sm">League rank this week</div><div class="big" style="font-size:20px">' + rank + ' of ' + fr.length + '</div></div></div>';
          h += '<div class="row"><div class="sm">' + esc(a.playersCurrentlyPlaying || 0) + ' playing now</div><div class="sm">' + esc(a.playersYetToPlay || 0) + ' yet to play</div></div>';
        }
        el.innerHTML = h + btn;
      });
    }).catch(function () { el.innerHTML = '<h3>My matchup</h3><div class="sm">Could not load scoring.</div>' + btn; });
    return el;
  }

  // The list of cards, in order. Add, move or remove one here.
  var CARDS = [
    function (ctx) { return weekCard(ctx.me); },
    function (ctx) { return matchupCard(ctx.me, ctx.names); },
    function () { return actionsCard(); }
  ];

  function start() {
    getMe().then(function (ctx) {
      if (!ctx.me) { root.style.display = 'none'; return; }
      CARDS.forEach(function (fn) { try { root.appendChild(fn(ctx)); } catch (e) {} });
    }).catch(function () { root.style.display = 'none'; });
  }
  start();
})();
