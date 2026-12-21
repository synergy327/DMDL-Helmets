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
    '#dmdl-hs table.rt{width:100%;border-collapse:collapse}',
    '#dmdl-hs table.rt th{font:600 11px Oswald,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:' + P.mute + ';text-align:right;padding:6px 8px;border-bottom:1px solid ' + P.line + ';background:none}',
    '#dmdl-hs table.rt th:first-child,#dmdl-hs table.rt td.pl{text-align:left}',
    '#dmdl-hs .c.roster{grid-column:span 2}',
    '#dmdl-hs table.rt td{padding:3px 8px;border-bottom:1px solid #1f1c20;text-align:right;font-size:14px;background:none}',
    '#dmdl-hs table.rt tr.gh td{text-align:left;padding:12px 8px 6px;font:600 12px Oswald,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:' + P.amber + ';border-bottom:1px solid ' + P.line + '}',
    '#dmdl-hs td.pl{display:flex;align-items:center;gap:8px}',
    '#dmdl-hs img.hs{width:38px;height:28px;object-fit:cover;border-radius:6px;background:#e6e8ec;flex:none}',
    '#dmdl-hs .pn{display:flex;flex-direction:column;min-width:0}',
    '#dmdl-hs .pn a{color:' + P.white + ';text-decoration:none;font-weight:600}',
    '#dmdl-hs .pn a:hover{color:' + P.amber + '}',
    '#dmdl-hs .pn .tm{font-size:11px;letter-spacing:.08em;color:' + P.mute + '}',
    '#dmdl-hs .inj{display:inline-block;margin-left:6px;font-size:11px;font-weight:600;color:' + P.amber + ';border:1px solid ' + P.amber + ';border-radius:4px;padding:0 4px}',
    '#dmdl-hs td.pj{color:' + P.amber + ';font-weight:600}',
    '#dmdl-hs .side{display:flex;flex-direction:column;gap:12px;align-self:start;min-width:0}',
    '#dmdl-hs .al{display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #1f1c20;font-size:14px;line-height:1.3}',
    '#dmdl-hs .al:last-child{border-bottom:0}',
    '#dmdl-hs .al .d{flex:none;width:9px;height:9px;border-radius:50%;margin-top:5px;background:' + P.amber + '}',
    '#dmdl-hs .al .d.r{background:#ff3b30}',
    '#dmdl-hs .al .d.g{background:' + P.ok + '}',
    '#dmdl-hs .al b{font-weight:600;color:' + P.white + '}',
    '#dmdl-hs .al span.x{color:' + P.mute + '}',
    '#dmdl-hs .sg{margin:10px 0}',
    '#dmdl-hs .sg .t{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:' + P.mute + ';margin-bottom:4px}',
    '#dmdl-hs .sg .t em{font-style:normal;color:' + P.white + '}',
    '#dmdl-hs .wq{display:grid;gap:3px;margin-top:8px}',
    '#dmdl-hs .wq div{display:flex;gap:8px;align-items:center;padding:4px 8px;border-radius:6px;font-size:14px;color:' + P.silver + '}',
    '#dmdl-hs .wq div b{flex:none;width:22px;color:' + P.mute + ';font-weight:600}',
    '#dmdl-hs .wq div.me{background:#2a1a1e;border:1px solid ' + P.red + ';color:' + P.white + '}',
    '#dmdl-hs .wq div.me b{color:' + P.amber + '}',
    '#dmdl-hs .pk{display:grid;gap:6px;font-size:14px}',
    '#dmdl-hs .pk .y{display:flex;gap:10px;align-items:baseline}',
    '#dmdl-hs .pk .y b{flex:none;width:38px;color:' + P.amber + ';font-weight:600}',
    '#dmdl-hs .pk .y span{color:' + P.silver + '}',
    '#dmdl-hs .pk .y em{font-style:normal;color:' + P.mute + ';font-size:12px}',
    '#dmdl-hs .lkc{display:grid;gap:6px}',
    '#dmdl-hs .lkc a{display:block;border:1px solid #3a343b;background:#1b191c;color:' + P.white + ';border-radius:8px;padding:9px 12px;font:600 13px Oswald,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-decoration:none}',
    '#dmdl-hs .lkc a:hover{border-color:' + P.amber + ';color:' + P.amber + '}',
    '#dmdl-hs .bar{position:relative;height:8px;background:#1f1c20;border-radius:4px}',
    '#dmdl-hs .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:' + P.amber + '}',
    '#dmdl-hs .bar i.up{background:' + P.ok + '}',
    '#dmdl-hs .bar i.dn{background:#ff6a5a}',
    '#dmdl-hs .bar u{position:absolute;top:-3px;bottom:-3px;left:50%;width:2px;background:' + P.silver + ';text-decoration:none}',
    '#dmdl-hs .nu{display:grid;gap:2px}',
    '#dmdl-hs .nu .e{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #1f1c20}',
    '#dmdl-hs .nu .e:last-child{border-bottom:0}',
    '#dmdl-hs .nu .dt{flex:none;width:46px;text-align:center;border:1px solid #3a343b;background:#1b191c;border-radius:8px;padding:4px 0;line-height:1}',
    '#dmdl-hs .nu .dt span{display:block;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:' + P.mute + '}',
    '#dmdl-hs .nu .dt b{display:block;font-size:20px;font-weight:600;color:' + P.white + ';margin-top:2px}',
    '#dmdl-hs .nu .e:first-child .dt{border-color:' + P.amber + '}',
    '#dmdl-hs .nu .e:first-child .dt b{color:' + P.amber + '}',
    '#dmdl-hs .nu .tx{min-width:0;font-size:14px;line-height:1.25;color:' + P.white + '}',
    '#dmdl-hs .nu .tx em{display:block;font-style:normal;font-size:12px;letter-spacing:.06em;color:' + P.mute + ';margin-top:2px}',
    '#dmdl-hs .nu .tx em i{font-style:normal;color:' + P.amber + '}',
    '@media(max-width:800px){#dmdl-hs{grid-template-columns:minmax(0,1fr)}#dmdl-hs .side{display:contents}#dmdl-hs .c.alc{order:1}#dmdl-hs .c.roster{order:2}#dmdl-hs .side .c:not(.alc){order:3}#dmdl-hs .c.roster{grid-column:auto}#dmdl-hs .hs-s{display:none}}'
  ].join('\n');
  var st = document.createElement('style');
  st.id = 'dmdl-hs-css';
  st.textContent = css;
  document.head.appendChild(st);

  var root = document.createElement('div');
  root.id = 'dmdl-hs';
  hdr.parentNode.insertBefore(root, hdr.nextSibling);


  // Shared MFL request helper: one request at a time (250 ms apart), answers kept in localStorage for a while, retries politely on 429.
  var Q = window.__dmdlQ = window.__dmdlQ || { p: Promise.resolve() };
  function ttlFor(q) {
    if (/^liveScoring/.test(q)) return 30000;
    if (/^players/.test(q)) return 86400000;
    if (/^(league&|league$|schedule)/.test(q)) return 3600000;
    if (/^rosters/.test(q)) return 120000;
    if (/^(freeAgents|leagueStandings)/.test(q)) return 300000;
    return 600000;
  }
  function trimPlayers(j) {
    var a = [].concat((j.players && j.players.player) || []).map(function (p) { return { id: p.id, name: p.name, position: p.position, team: p.team, espn_id: p.espn_id }; });
    return { players: { player: a } };
  }
  function api(url, q) {
    var key = 'dmdl_api:' + url, ttl = ttlFor(q);
    try { var c = JSON.parse(localStorage.getItem(key)); if (c && Date.now() - c.t < ttl) return Promise.resolve(c.d); } catch (e) {}
    function go(n) {
      return fetch(url, { credentials: 'include' }).then(function (r) {
        if (r.status === 429 && n < 6) return new Promise(function (ok) { setTimeout(ok, 2500 * (n + 1)); }).then(function () { return go(n + 1); });
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      });
    }
    var res = Q.p.then(function () {
      return go(0).then(function (j) {
        var d = /^players/.test(q) ? trimPlayers(j) : j;
        try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
        return d;
      });
    });
    Q.p = res.catch(function () {}).then(function () { return new Promise(function (ok) { setTimeout(ok, 250); }); });
    return res;
  }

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
    return api('/' + year + '/export?L=' + lid + '&JSON=1&TYPE=league', 'league').then(function (j) {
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

  function injLbl(x) { x = String(x || '').toUpperCase(); return x === 'O' ? 'OUT' : x; }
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
    var picked = 0, proj = 0, bad = [], outs = [], locked = 0, kicks = [], starters = {}, info = {};
    groups.forEach(function (g) {
      var n = 0;
      g.rows.forEach(function (r) {
        var tds = r.tr.querySelectorAll('td'), isLocked = !!(tds[0] && /\*/.test(tds[0].textContent));
        var k = tds[1] ? kick(tds[1].textContent) : null;
        if (k && !isLocked) kicks.push(k);
        (function () {
          var pj = projIdx > -1 && r.tr.cells[projIdx] ? parseFloat(r.tr.cells[projIdx].textContent) : NaN;
          var ij = injIdx > -1 && r.tr.cells[injIdx] ? r.tr.cells[injIdx].textContent.trim() : '';
          var by = byeIdx > -1 && r.tr.cells[byeIdx] ? parseInt(r.tr.cells[byeIdx].textContent, 10) : NaN;
          info[r.cb.value] = { proj: pj, inj: ij, bye: by };
          if (r.cb.checked) starters[r.cb.value] = 1;
        })();
        if (!r.cb.checked) return;
        n++;
        if (isLocked) locked++;
        var p = projIdx > -1 && r.tr.cells[projIdx] ? parseFloat(r.tr.cells[projIdx].textContent) : NaN; if (!isNaN(p)) proj += p;
        var inj = injIdx > -1 && r.tr.cells[injIdx] ? r.tr.cells[injIdx].textContent.trim() : '';
        var bye = byeIdx > -1 && r.tr.cells[byeIdx] ? parseInt(r.tr.cells[byeIdx].textContent, 10) : NaN;
        var a = r.tr.querySelector('a[class*="position_"]'), nm = a ? a.textContent.replace(/\*/g, '').replace(/\s+[A-Z]{2,3}\s+[A-Z]{1,3}$/, '').trim() : 'Starter';
        if (/^(O|OUT|IR|SUS)$/i.test(inj)) outs.push(nm + ' (' + injLbl(inj) + ')');
        else if (week && bye === week) outs.push(nm + ' (bye)');
      });
      picked += n;
      if (n < g.min) bad.push('pick ' + (g.min - n) + ' more ' + g.pos); else if (n > g.max) bad.push('too many ' + g.pos);
    });
    if (total && picked < total) bad.unshift('pick ' + (total - picked) + ' more starter' + (total - picked > 1 ? 's' : ''));
    if (total && picked > total) bad.unshift('too many starters');
    kicks.sort(function (a, b) { return a.at - b.at; });
    return { picked: picked, total: total, proj: proj, bad: bad, outs: outs, locked: locked, kicks: kicks, week: week, starters: starters, info: info };
  }

  var lineupP = null;
  function getLineup(me) {
    if (!lineupP) lineupP = fetch('/' + year + '/lineup?LEAGUE_ID=' + lid + '&FRANCHISE=' + me.id + '&SELECT=Select+Franchise', { credentials: 'include' }).then(function (r) { return r.text(); }).then(readLineup);
    return lineupP;
  }

  function weekCard(me) {
    var el = card('My week', '<div class="sm">Loading your lineup</div>');
    var base = '/' + year + '/lineup?LEAGUE_ID=' + lid + '&FRANCHISE=' + me.id + '&SELECT=Select+Franchise';
    var link = navLink('Submit Lineup') || base;
    getLineup(me).then(function (d) {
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

  function actionsCard(me) {
    var items = [['Submit Lineup', 'Submit Lineup'], ['Add / Drop', 'Add/Drops'], ['Trades', 'Trades'], ['Live Scoring', 'Live Scoring'], ['Rosters', 'Rosters'], ['Draft', 'Draft'], ['Taxi Squad', 'Taxi Squad'], ['IR', 'Injured Reserve']], h = '<div class="qa">';
    items.forEach(function (it) { var href = navLink(it[1]); if (href) h += '<a href="' + href + '">' + esc(it[0]) + '</a>'; });
    var ob = '/' + year + '/options?L=' + lid + '&O=';
    h += '<a href="' + ob + '133">Trade Bait</a>';
    if (me && me.id) h += '<a href="' + ob + '202&FID=' + esc(me.id) + '">Trophy Case</a>';
    h += '<a href="' + ob + '123" style="grid-column:span 2">League Calendar</a>';
    h += '</div>';
    return card('Quick actions', h);
  }

  function matchupCard(me, names) {
    var el = card('My matchup', '<div class="sm">Loading</div>');
    var live = navLink('Live Scoring');
    var btn = live ? '<a class="btn alt" href="' + live + '">Open Live Scoring</a>' : '';
    var base = '/' + year + '/export?L=' + lid + '&JSON=1&TYPE=';
    function get(t) { return api(base + t, t); }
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


  function rosterCard(me) {
    var el = card('My roster', '<div class="sm">Loading your roster</div>');
    el.className += ' roster';
    var base = '/' + year + '/export?L=' + lid + '&JSON=1&TYPE=';
    function get(q) { return api(base + q, q); }
    Promise.all([get('rosters&FRANCHISE=' + me.id), get('players&DETAILS=1'), getLineup(me).catch(function () { return null; }), get('playerScores&W=YTD')]).then(function (res) {
      var rp = [].concat((res[0].rosters && res[0].rosters.franchise && res[0].rosters.franchise.player) || []);
      var pm = {}; [].concat((res[1].players && res[1].players.player) || []).forEach(function (p) { pm[p.id] = p; });
      var lu = res[2], ytd = {}; [].concat((res[3].playerScores && res[3].playerScores.playerScore) || []).forEach(function (x) { ytd[x.id] = parseFloat(x.score); });
      var ORDER = { QB: 1, RB: 2, WR: 3, TE: 4, PK: 5, Def: 6 };
      var G = { S: [], B: [], I: [], T: [] };
      rp.forEach(function (r) {
        var p = pm[r.id] || {}, o = { id: r.id, name: decode(p.name || r.id), pos: p.position || '', team: p.team || '', espn: p.espn_id };
        var li = lu && lu.info[r.id] || {};
        o.proj = li.proj; o.inj = /^(Q|D|O|OUT|IR|SUS|PUP|NFI|IR-R)$/i.test(li.inj || '') ? li.inj : ''; o.bye = li.bye; o.ytd = ytd[r.id];
        if (r.status === 'INJURED_RESERVE') G.I.push(o); else if (r.status === 'TAXI_SQUAD') G.T.push(o); else if (lu && lu.starters[r.id]) G.S.push(o); else G.B.push(o);
      });
      Object.keys(G).forEach(function (k) { G[k].sort(function (a, b) { return (ORDER[a.pos] || 9) - (ORDER[b.pos] || 9) || (isNaN(b.proj) ? -1 : b.proj) - (isNaN(a.proj) ? -1 : a.proj); }); });
      function nm(n) { var m = n.split(', '); return m.length === 2 ? m[1] + ' ' + m[0] : n; }
      function row(o) {
        var img = o.espn ? 'https://a.espncdn.com/combiner/i?img=/i/headshots/nfl/players/full/' + esc(o.espn) + '.png&w=96&h=70' : '/player_photos_2014/' + esc(o.id) + '_thumb.jpg';
        var inj = o.inj ? '<span class="inj">' + esc(injLbl(o.inj)) + '</span>' : '';
        return '<tr><td class="pl"><img class="hs" src="' + img + '" onerror="if(!this.dataset.f){this.dataset.f=1;this.src=\'/player_photos_2014/' + esc(o.id) + '_thumb.jpg\'}else{this.onerror=null;this.style.visibility=\'hidden\'}" alt=""><span class="pn"><a href="/' + year + '/player?L=' + lid + '&P=' + esc(o.id) + '">' + esc(nm(o.name)) + '</a>' + inj + '<span class="tm">' + esc(o.team) + ' ' + esc(o.pos) + '</span></span></td>' +
          '<td class="hs-s">' + (isNaN(o.bye) ? '-' : o.bye) + '</td><td class="hs-s">' + (o.ytd == null || isNaN(o.ytd) ? '-' : o.ytd.toFixed(1)) + '</td><td class="pj">' + (o.proj == null || isNaN(o.proj) ? '-' : o.proj.toFixed(2)) + '</td></tr>';
      }
      var h = '<h3>My roster</h3><table class="rt"><tr><th>Player</th><th class="hs-s">Bye</th><th class="hs-s">Season</th><th>Proj</th></tr>';
      [['S', 'Starters'], ['B', 'Bench'], ['I', 'Injured reserve'], ['T', 'Taxi squad']].forEach(function (g) {
        if (!G[g[0]].length) return;
        h += '<tr class="gh"><td colspan="4">' + g[1] + ' \u00b7 ' + G[g[0]].length + '</td></tr>';
        G[g[0]].forEach(function (o) { h += row(o); });
      });
      h += '</table>';
      el.innerHTML = h;
    }).catch(function () {
      el.innerHTML = '<h3>My roster</h3><div class="sm">MFL is busy right now. <a href="#" class="rt-retry" style="color:#f6a73c">Try again</a></div>';
      var a = el.querySelector('.rt-retry');
      if (a) a.onclick = function (e) { e.preventDefault(); var n = rosterCard(me); el.parentNode.replaceChild(n, el); };
    });
    return el;
  }


  // ---- Side column: roster alerts and position strength (both built from data the other cards already load)
  var STAT_OUT = /^(O|OUT|IR|SUS|PUP|NFI)$/i, STAT_Q = /^(Q|D)$/i;
  function nm2(n) { var m = String(n).split(', '); return m.length === 2 ? m[1] + ' ' + m[0] : n; }

  function alertsCard(me) {
    var el = card('Roster alerts', '<div class="sm">Checking your roster</div>'); el.classList.add('alc');
    var base = '/' + year + '/export?L=' + lid + '&JSON=1&TYPE=';
    Promise.all([api(base + 'rosters&FRANCHISE=' + me.id, 'rosters&FRANCHISE=' + me.id), api(base + 'players&DETAILS=1', 'players&DETAILS=1'), getLineup(me)]).then(function (res) {
      var rp = [].concat((res[0].rosters && res[0].rosters.franchise && res[0].rosters.franchise.player) || []), pm = {}, lu = res[2];
      [].concat((res[1].players && res[1].players.player) || []).forEach(function (p) { pm[p.id] = p; });
      if (!lu) { el.innerHTML = '<h3>Roster alerts</h3><div class="sm">Could not read your lineup page.</div>'; return; }
      var out = [], items = [];
      function name(id) { return nm2(decode((pm[id] || {}).name || id)); }
      lu.outs.forEach(function (o) { items.push(['r', '<b>Starter problem</b> <span class="x">' + esc(o) + '</span>']); });
      var q = [], byeNext = [], idle = [];
      rp.forEach(function (r) {
        var li = lu.info[r.id] || {}, inj = li.inj || '';
        if (r.status === 'ROSTER') {
          if (lu.starters[r.id] && STAT_Q.test(inj)) q.push(name(r.id) + ' (' + injLbl(inj) + ')');
          if (!lu.starters[r.id] && STAT_OUT.test(inj)) idle.push(name(r.id) + ' (' + injLbl(inj) + ')');
          if (lu.week && li.bye === lu.week + 1) byeNext.push(name(r.id));
        }
      });
      if (q.length) items.push(['a', '<b>Questionable starters</b> <span class="x">' + esc(q.join(', ')) + '</span>']);
      if (idle.length) items.push(['a', '<b>Hurt but on your bench, not IR</b> <span class="x">' + esc(idle.join(', ')) + '</span>']);
      if (byeNext.length) items.push(['a', '<b>Bye next week</b> <span class="x">' + esc(byeNext.join(', ')) + '</span>']);
      if (!items.length) items.push(['g', '<b>All clear.</b> <span class="x">No starter problems, no hurt players on the bench, no byes next week.</span>']);
      var h = '<h3>Roster alerts</h3>';
      items.forEach(function (it) { h += '<div class="al"><span class="d ' + it[0] + '"></span><div>' + it[1] + '</div></div>'; });
      el.innerHTML = h;
    }).catch(function () { el.innerHTML = '<h3>Roster alerts</h3><div class="sm">MFL is busy right now. Reload in a minute.</div>'; });
    return el;
  }

  function strengthCard(me) {
    var el = card('Position strength', '<div class="sm">Comparing teams</div>');
    var base = '/' + year + '/export?L=' + lid + '&JSON=1&TYPE=';
    getLineup(me).then(function (lu) {
      var wk = lu && lu.week ? lu.week : '';
      var pq = 'projectedScores' + (wk ? '&W=' + wk : '');
      return Promise.all([api(base + 'rosters', 'rosters'), api(base + 'players&DETAILS=1', 'players&DETAILS=1'), api(base + pq, pq)]).then(function (res) {
        var fr = [].concat((res[0].rosters && res[0].rosters.franchise) || []), pm = {}, proj = {};
        [].concat((res[1].players && res[1].players.player) || []).forEach(function (p) { pm[p.id] = p; });
        [].concat((res[2].projectedScores && res[2].projectedScores.playerScore) || []).forEach(function (x) { proj[x.id] = parseFloat(x.score) || 0; });
        var POS = ['QB', 'RB', 'WR', 'TE', 'PK'], N = {}, mineStart = {};
        POS.forEach(function (p) { N[p] = 0; });
        Object.keys(lu.starters).forEach(function (id) { var ps = (pm[id] || {}).position; if (N[ps] != null) N[ps]++; });
        function best(team, pos, n) {
          var v = [].concat(team.player || []).filter(function (r) { return r.status === 'ROSTER' && (pm[r.id] || {}).position === pos; }).map(function (r) { return proj[r.id] || 0; }).sort(function (a, b) { return b - a; });
          var t = 0; for (var i = 0; i < n; i++) t += v[i] || 0; return t;
        }
        var h = '<h3>Position strength \u00b7 Week ' + esc(wk) + '</h3>';
        POS.forEach(function (pos) {
          if (!N[pos]) return;
          var vals = fr.map(function (t) { return best(t, pos, N[pos]); });
          var mine = 0; fr.forEach(function (t) { if (t.id === me.id) mine = best(t, pos, N[pos]); });
          var avg = vals.reduce(function (a, b) { return a + b; }, 0) / (vals.length || 1);
          if (!avg) return;
          var pct = Math.round((mine / avg - 1) * 100), w = Math.max(4, Math.min(100, mine / avg * 50));
          var cls = pct >= 5 ? 'up' : (pct <= -5 ? 'dn' : '');
          var rank = 1 + vals.filter(function (v) { return v > mine; }).length;
          h += '<div class="sg"><div class="t"><span>' + pos + '</span><em>' + (pct > 0 ? '+' : '') + pct + '% \u00b7 ' + rank + ' of ' + vals.length + '</em></div><div class="bar"><i class="' + cls + '" style="width:' + w + '%"></i><u></u></div></div>';
        });
        h += '<div class="sm" style="margin-top:8px;text-transform:none;letter-spacing:.02em">Your best players at each spot vs the league average (line), by this week\u2019s projection.</div>';
        el.innerHTML = h;
      });
    }).catch(function () { el.innerHTML = '<h3>Position strength</h3><div class="sm">MFL is busy right now. Reload in a minute.</div>'; });
    return el;
  }

  // ---- Waiver queue: waiver order (leagueStandings) plus my pending claims ----
  function waiverCard(me) {
    var el = card('Waiver queue', '<div class="sm">Loading waivers</div>');
    el.classList.add('wqc');
    var base = '/' + year + '/export?L=' + lid + '&JSON=1&TYPE=';
    Promise.all([api(base + 'leagueStandings', 'leagueStandings'), api(base + 'pendingWaivers&FRANCHISE=' + me.id, 'pendingWaivers&FRANCHISE=' + me.id).catch(function () { return null; })]).then(function (res) {
      var fr = [].concat((res[0].leagueStandings && res[0].leagueStandings.franchise) || []).filter(function (f) { return f.ww; });
      fr.sort(function (a, b) { return (+a.ww) - (+b.ww); });
      var pw = res[1] && res[1].pendingWaivers, n = 0;
      if (pw) Object.keys(pw).forEach(function (k) { n += [].concat(pw[k] || []).length; });
      var mine = fr.filter(function (f) { return f.id === me.id; })[0];
      var h = '<h3>Waiver queue</h3>';
      if (mine) h += '<div class="big">#' + esc(mine.ww) + '<span class="sm" style="margin-left:8px">of ' + fr.length + (+mine.ww === 1 ? ' \u00b7 you pick first' : '') + '</span></div>';
      h += '<div class="sm" style="margin-top:4px">' + (n ? n + ' pending claim' + (n > 1 ? 's' : '') : 'No pending claims') + (n ? '' : '') + '</div>';
      h += '<div class="wq">' + fr.map(function (f) { return '<div' + (f.id === me.id ? ' class="me"' : '') + '><b>' + esc(f.ww) + '</b>' + esc(decode(f.fname || f.id)) + '</div>'; }).join('') + '</div>';
      var wl = navLink('Add/Drops');
      if (wl) h += '<a class="btn" style="margin-top:10px" href="' + wl + '">Make a claim</a>';
      el.innerHTML = h;
    }).catch(function () { el.innerHTML = '<h3>Waiver queue</h3><div class="sm">Could not load waivers.</div>'; });
    return el;
  }

  // ---- My draft picks: future picks I hold (futureDraftPicks) ----
  function picksCard(me) {
    var el = card('My draft picks', '<div class="sm">Loading picks</div>');
    var base = '/' + year + '/export?L=' + lid + '&JSON=1&TYPE=';
    Promise.all([api(base + 'futureDraftPicks&FRANCHISE=' + me.id, 'futureDraftPicks&FRANCHISE=' + me.id), getMe()]).then(function (res) {
      var f = [].concat((res[0].futureDraftPicks && res[0].futureDraftPicks.franchise) || [])[0] || {}, names = res[1].names || {};
      var list = [].concat(f.futureDraftPick || []), by = {};
      list.forEach(function (p) { (by[p.year] = by[p.year] || []).push(p); });
      var years = Object.keys(by).sort();
      if (!years.length) { el.innerHTML = '<h3>My draft picks</h3><div class="sm">No future picks found.</div>'; return; }
      var h = '<h3>My draft picks</h3><div class="pk">';
      years.forEach(function (y) {
        by[y].sort(function (a, b) { return (+a.round) - (+b.round); });
        var own = [], got = [];
        by[y].forEach(function (p) { if (p.originalPickFor === me.id) own.push('R' + p.round); else got.push('R' + p.round + ' (' + esc(names[p.originalPickFor] || p.originalPickFor) + ')'); });
        h += '<div class="y"><b>' + esc(y) + '</b><span>' + (own.length ? own.join(', ') : 'No own picks') + (got.length ? '<br><em>Acquired: ' + got.join(', ') + '</em>' : '') + '</span></div>';
      });
      h += '</div>';
      var dl = navLink('Future Draft Picks');
      if (dl) h += '<a class="btn" style="margin-top:10px" href="' + dl + '">All future picks</a>';
      el.innerHTML = h;
    }).catch(function () { el.innerHTML = '<h3>My draft picks</h3><div class="sm">Could not load picks.</div>'; });
    return el;
  }

  // ---- League links: the links from the League Links module (LeagueSafe dues, etc.), read from the page ----
  function linksCard() {
    var box = document.getElementById('league_links');
    if (!box) return null;
    var links = [].filter.call(box.querySelectorAll('a[href]'), function (a) { return a.textContent.trim() && !/^javascript|^#/i.test(a.getAttribute('href')); });
    if (!links.length) return null;
    var h = '<div class="lkc">' + links.map(function (a) { return '<a href="' + esc(a.getAttribute('href')) + '"' + (/^https?:/i.test(a.getAttribute('href')) && a.hostname !== location.hostname ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(a.textContent.trim()) + '</a>'; }).join('') + '</div>';
    return card('League links', h);
  }

  // ---- Next up: the next few dated league events (waiver runs, locks, deadlines) from the league calendar feed ----
  // MFL's ICS feed stores its times in UTC with no "Z", so they are read as UTC and shown in Pacific time.
  function nextUpCard() {
    var el = card('Next up', '<div class="sm">Loading calendar</div>');
    var calUrl = '/' + year + '/options?L=' + lid + '&O=123';
    var btn = '<a class="btn alt" style="margin-top:10px" href="' + calUrl + '">Full calendar</a>';
    var key = 'dmdl_ics:' + year + ':' + lid;
    function load() {
      try { var c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < 600000) return Promise.resolve(c.v); } catch (e) {}
      function go(n) {
        return fetch('/' + year + '/export?L=' + lid + '&TYPE=ics', { credentials: 'include' }).then(function (r) {
          if (r.status === 429 && n < 4) return new Promise(function (ok) { setTimeout(ok, 2500 * (n + 1)); }).then(function () { return go(n + 1); });
          if (!r.ok) throw new Error('http ' + r.status);
          return r.text();
        });
      }
      return go(0).then(function (t) {
        var ev = t.replace(/\r/g, '').split('BEGIN:VEVENT').slice(1).map(function (e) {
          var s = (e.match(/SUMMARY:(.*)/) || [])[1], d = (e.match(/DTSTART[^:\n]*:(\d{8})T(\d{6})/) || []);
          if (!s || !d[1]) return null;
          var y = +d[1].slice(0, 4), mo = +d[1].slice(4, 6) - 1, da = +d[1].slice(6, 8), h = +d[2].slice(0, 2), mi = +d[2].slice(2, 4);
          return { t: Date.UTC(y, mo, da, h, mi), s: s.trim() };
        }).filter(function (x) { return x && x.s; });
        try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), v: ev })); } catch (e) {}
        return ev;
      });
    }
    var f = function (o) { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'America/Los_Angeles' }, o)).format; };
    var fWk = f({ weekday: 'short' }), fMo = f({ month: 'short' }), fDa = f({ day: 'numeric' }), fTi = f({ hour: 'numeric', minute: '2-digit' });
    function rel(ms) {
      var m = Math.round(ms / 60000);
      if (m < 60) return 'in ' + Math.max(1, m) + 'm';
      if (m < 1440) return 'in ' + Math.round(m / 60) + 'h';
      var d = Math.floor(m / 1440), h = Math.round((m - d * 1440) / 60);
      return 'in ' + d + 'd' + (d < 3 && h ? ' ' + h + 'h' : '');
    }
    load().then(function (ev) {
      var now = Date.now();
      var up = ev.filter(function (e) { return e.t > now; }).sort(function (a, b) { return a.t - b.t; });
      var rows = [];
      up.forEach(function (e) {
        var last = rows[rows.length - 1];
        if (last && last.t === e.t) { last.s.push(e.s); } else { rows.push({ t: e.t, s: [e.s] }); }
      });
      rows = rows.slice(0, 4);
      var h = '<h3>Next up</h3>';
      if (!rows.length) { h += '<div class="sm">Nothing scheduled right now.</div>'; }
      else {
        h += '<div class="nu">' + rows.map(function (r) {
          var d = new Date(r.t);
          return '<div class="e"><div class="dt"><span>' + esc(fMo(d)) + '</span><b>' + esc(fDa(d)) + '</b></div><div class="tx">' + r.s.map(esc).join(' &middot; ') + '<em>' + esc(fWk(d)) + ' ' + esc(fTi(d)) + ' PT &middot; <i>' + rel(r.t - now) + '</i></em></div></div>';
        }).join('') + '</div>';
      }
      el.innerHTML = h + btn;
    }).catch(function () { el.innerHTML = '<h3>Next up</h3><div class="sm">Could not load the calendar.</div>' + btn; });
    return el;
  }

  function sideCol(me) {
    var d = document.createElement('div');
    d.className = 'side';
    d.appendChild(alertsCard(me));
    d.appendChild(nextUpCard());
    d.appendChild(strengthCard(me));
    d.appendChild(waiverCard(me));
    d.appendChild(picksCard(me));
    var lc = linksCard(); if (lc) d.appendChild(lc);
    return d;
  }

  // The list of cards, in order. Add, move or remove one here.
  var CARDS = [
    function (ctx) { return weekCard(ctx.me); },
    function (ctx) { return matchupCard(ctx.me, ctx.names); },
    function (ctx) { return actionsCard(ctx.me); },
    function (ctx) { return rosterCard(ctx.me); },
    function (ctx) { return sideCol(ctx.me); }
  ];

  function start() {
    getMe().then(function (ctx) {
      if (!ctx.me) { root.style.display = 'none'; return; }
      CARDS.forEach(function (fn) { try { root.appendChild(fn(ctx)); } catch (e) {} });
    }).catch(function () { root.style.display = 'none'; });
  }
  start();
})();
