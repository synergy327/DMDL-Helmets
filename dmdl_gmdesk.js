/* DMDL GM's Desk, version 1 (test league). Fills <div id="dmdl-gmdesk"> in a home page message.
   Part 1: link groups for roster moves (links are found in MFL's own menus by name, so no codes to maintain).
   Part 2: "Best available this week": free agents ranked by this week's projection, tabbed by position.
   Reads only MFL exports from this site. Changes nothing. Set ENABLED to false to turn it off. */
(function () {
  var ENABLED = true;
  var root = document.getElementById('dmdl-gmdesk');
  if (!ENABLED || !root || root.getAttribute('data-ready')) return;
  root.setAttribute('data-ready', '1');

  var P = { red: '#c8102e', amber: '#f6a73c', white: '#e6e8ec', silver: '#c9ccd1', mute: '#a9adb5', panel: '#141214', line: '#2a262b' };
  var css = [
    '#dmdl-gmdesk{font-family:Oswald,sans-serif;color:' + P.white + ';margin:4px 0}',
    '#dmdl-gmdesk .gd-top{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:12px}',
    '#dmdl-gmdesk .c{background:' + P.panel + ';border:1px solid ' + P.line + ';border-top:2px solid ' + P.red + ';border-radius:10px;padding:14px 16px;min-width:0}',
    '#dmdl-gmdesk h3{margin:0 0 10px;font:600 12px/1 Oswald,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:' + P.mute + ';border:0;background:none;padding:0}',
    '#dmdl-gmdesk .lk{display:grid;gap:8px}',
    '#dmdl-gmdesk .lk a{display:block;border:1px solid #3a343b;background:#1b191c;color:' + P.white + ';border-radius:8px;padding:11px 12px;font:600 13px Oswald,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-decoration:none}',
    '#dmdl-gmdesk .lk a.pri{background:' + P.red + ';border-color:' + P.red + ';color:#fff}',
    '#dmdl-gmdesk .lk a:hover{border-color:' + P.amber + ';color:' + P.amber + '}',
    '#dmdl-gmdesk .lk a.pri:hover{color:#fff;filter:brightness(1.12)}',
    '#dmdl-gmdesk .tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}',
    '#dmdl-gmdesk .tabs button{background:#1b191c;border:1px solid #3a343b;color:' + P.silver + ';border-radius:20px;padding:6px 14px;font:600 12px Oswald,sans-serif;letter-spacing:.1em;cursor:pointer}',
    '#dmdl-gmdesk .tabs button.on{background:' + P.amber + ';border-color:' + P.amber + ';color:#111}',
    '#dmdl-gmdesk table{width:100%;border-collapse:collapse}',
    '#dmdl-gmdesk th{font:600 11px Oswald,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:' + P.mute + ';text-align:right;padding:6px 8px;border-bottom:1px solid ' + P.line + ';background:none}',
    '#dmdl-gmdesk th:first-child,#dmdl-gmdesk td:first-child{text-align:left}',
    '#dmdl-gmdesk td{padding:9px 8px;border-bottom:1px solid #1f1c20;text-align:right;font-size:15px;background:none}',
    '#dmdl-gmdesk td a{color:' + P.white + ';text-decoration:none;font-weight:600}',
    '#dmdl-gmdesk td a:hover{color:' + P.amber + '}',
    '#dmdl-gmdesk td .tm{color:' + P.mute + ';font-size:12px;margin-left:6px}',
    '#dmdl-gmdesk td.pj{color:' + P.amber + ';font-weight:600}',
    '#dmdl-gmdesk .note{margin-top:10px;font-size:12px;color:' + P.mute + ';letter-spacing:.04em}',
    '@media(max-width:800px){#dmdl-gmdesk .gd-top{grid-template-columns:minmax(0,1fr)}#dmdl-gmdesk .hide-s{display:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);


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
  var ym = location.pathname.match(/\/(\d{4})\//), year = ym ? ym[1] : String(new Date().getFullYear());
  var lm = location.pathname.match(/\/(\d{3,6})\/?$/) || location.search.match(/[?&]L=(\d+)/);
  var lid = (typeof league_id !== 'undefined' && league_id) || (lm && lm[1]);
  if (!lid) return;

  // Find a link in MFL's menus by its text (any of the names given).
  function find(names) {
    var all = document.querySelectorAll('a[href]');
    for (var n = 0; n < names.length; n++) {
      var want = names[n].toLowerCase().replace(/[^a-z0-9]/g, '');
      for (var i = 0; i < all.length; i++) {
        var t = (all[i].textContent || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        var h = all[i].getAttribute('href');
        if (t === want && h && h.charAt(0) !== '#' && !/^javascript/i.test(h)) return h;
      }
    }
    return '';
  }
  function group(title, items) {
    var h = '<div class="c"><h3>' + esc(title) + '</h3><div class="lk">';
    items.forEach(function (it) { var href = find(it.names); if (href) h += '<a' + (it.pri ? ' class="pri"' : '') + ' href="' + esc(href) + '">' + esc(it.label) + '</a>'; });
    return h + '</div></div>';
  }
  var top = document.createElement('div'); top.className = 'gd-top';
  top.innerHTML =
    group('Find players', [
      { label: 'Top performers', names: ['Top Performers/Player Stats', 'Player Stats'], pri: 1 },
      { label: 'Free agent listing', names: ['Complete Free Agent Listing'], pri: 1 },
      { label: 'Player search', names: ['Player Search'] },
      { label: 'Top adds, drops, starters', names: ['Top Adds/Drops/Starters'] },
      { label: 'Projected stats', names: ['Projected Stats'] },
      { label: 'Player ranks', names: ['Player Ranks'] }
    ]) +
    group('Make a move', [
      { label: 'Add / Drop', names: ['Add/Drops', 'Add/Drop Players'], pri: 1 },
      { label: 'Drop players', names: ['Drop Players'] },
      { label: 'Processed waivers', names: ['Processed Waivers'] },
      { label: 'Locked players', names: ['Locked Players'] },
      { label: 'Injured reserve', names: ['Injured Reserve'] },
      { label: 'Taxi squad', names: ['Taxi Squad'] },
      { label: 'Trades', names: ['Trades'] }
    ]) +
    group('Lineup help', [
      { label: 'Submit lineup', names: ['Submit Lineup'], pri: 1 },
      { label: 'Who should I start?', names: ['Who Should I Start?', 'Who Should I Start'] },
      { label: 'Points allowed by position', names: ['Points Allowed - By Position'] },
      { label: 'NFL injury report', names: ['NFL Injury Report'] },
      { label: 'Depth charts', names: ['Fantasy Depth Charts'] },
      { label: 'Player news', names: ['Player News'] }
    ]);
  root.appendChild(top);

  // ---- Best available this week ----
  var card = document.createElement('div'); card.className = 'c';
  card.innerHTML = '<h3>Best available this week</h3><div class="note">Loading free agents</div>';
  root.appendChild(card);

  var base = '/' + year + '/export?L=' + lid + '&JSON=1&TYPE=';
  function get(q) { return api(base + q, q); }
  var POS = ['QB', 'RB', 'WR', 'TE', 'PK'], cur = 'RB', data = null;

  function draw() {
    var h = '<h3>Best available this week' + (data.week ? ' \u00b7 Week ' + esc(data.week) : '') + '</h3><div class="tabs">';
    POS.forEach(function (p) { h += '<button type="button" data-p="' + p + '" class="' + (p === cur ? 'on' : '') + '">' + p + '</button>'; });
    h += '</div>';
    var rows = (data.by[cur] || []).slice(0, 8);
    if (!rows.length) h += '<div class="note">No projected free agents at this position.</div>';
    else {
      h += '<table><tr><th>Player</th><th>Projected</th><th class="hide-s">Season pts</th></tr>';
      rows.forEach(function (r) {
        h += '<tr><td><a href="/' + year + '/player?L=' + lid + '&P=' + esc(r.id) + '">' + esc(r.name) + '</a><span class="tm">' + esc(r.team) + '</span></td><td class="pj">' + r.proj.toFixed(2) + '</td><td class="hide-s">' + (r.ytd == null ? '-' : r.ytd.toFixed(1)) + '</td></tr>';
      });
      h += '</table>';
    }
    h += '<div class="note">' + (data.allLocked ? 'Free agent adds are locked in this league right now, so this is a preview of who would be available.' : 'Free agents only, ranked by this week\u2019s projection. Players whose game has started are left out.') + '</div>';
    card.innerHTML = h;
    [].forEach.call(card.querySelectorAll('.tabs button'), function (b) { b.onclick = function () { cur = b.getAttribute('data-p'); draw(); }; });
  }

  get('liveScoring').then(function (l) { return (l.liveScoring || {}).week; }).catch(function () { return 0; }).then(function (wk) {
    return Promise.all([get('freeAgents'), get(wk ? 'projectedScores&W=' + wk : 'projectedScores'), get('players&DETAILS=1'), get('playerScores&W=YTD')]);
  }).then(function (res) {
    var fa = {}, locked = 0, total = 0, list = [].concat((res[0].freeAgents && res[0].freeAgents.leagueUnit && res[0].freeAgents.leagueUnit.player) || []);
    list.forEach(function (p) { total++; if (p.status === 'locked') locked++; });
    var allLocked = total > 0 && locked === total;
    list.forEach(function (p) { if (allLocked || p.status !== 'locked') fa[p.id] = 1; });
    var ps = res[1].projectedScores || {}, proj = {};
    [].concat(ps.playerScore || []).forEach(function (p) { proj[p.id] = parseFloat(p.score) || 0; });
    var info = {};
    [].concat((res[2].players && res[2].players.player) || []).forEach(function (p) { info[p.id] = p; });
    var ytd = {};
    var ysc = res[3].playerScores || {};
    [].concat(ysc.playerScore || []).forEach(function (p) { ytd[p.id] = parseFloat(p.score); });
    var by = {};
    POS.forEach(function (p) { by[p] = []; });
    Object.keys(fa).forEach(function (id) {
      var pl = info[id]; if (!pl || !by[pl.position] || !(proj[id] > 0)) return;
      by[pl.position].push({ id: id, name: decode(pl.name), team: pl.team, proj: proj[id], ytd: isNaN(ytd[id]) ? null : ytd[id] });
    });
    POS.forEach(function (p) { by[p].sort(function (a, b) { return b.proj - a.proj; }); });
    data = { by: by, week: ps.week, locked: locked, allLocked: allLocked };
    draw();
  }).catch(function () { card.innerHTML = '<h3>Best available this week</h3><div class="note">Could not load free agents. Use the Free agent listing button above.</div>'; });
})();
