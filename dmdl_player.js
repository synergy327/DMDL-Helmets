/* DMDL player page restyle (our own file, hosted on GitHub Pages).
   Runs only on MFL's player page (body id body_player). Read only: it never changes the league.
   Builds a hero header (big headshot, name, position, NFL team, owner helmet, status and injury chips),
   a row of stat tiles (season points, points per game, position rank, last 3 average, owned, started),
   and a weekly form strip. The original Biography and Status panels are hidden once the hero is built.
   The weekly game log keeps MFL's own table (opponent, fantasy team, started or not, box score) with a cleaner look.
   Data: the page itself, plus MFL exports on the same site (no key): playerScores (season), players (positions), injuries,
   league (franchise names). Exports are cached in localStorage (10 min, players 24 h) and a failed export just hides that tile.
   If anything fails, the original MFL page is left as it was. Safe to load twice. */
(function () {
  if (window.__dmdlPlayer) return;
  window.__dmdlPlayer = true;
  var ENABLED = true;
  if (!ENABLED || document.body.id !== 'body_player') return;

  var P = { red: '#c8102e', amber: '#f6a73c', amberHi: '#ffd08a', white: '#e6e8ec', silver: '#c9ccd1', mute: '#a9adb5', panel: '#141214', line: '#2a262b', ok: '#5fe39a', black: '#0b0a0b' };
  var BASE = 'https://synergy327.github.io/DMDL-Helmets/';
  var ESPN = 'https://a.espncdn.com/combiner/i?img=/i/headshots/nfl/players/full/{id}.png&w=280&h=204';
  var LOGO_CODES = ' ari atl bal buf car chi cin cle dal den det gbp hou ind jac kcc lac lar lvr mia min nep nos nyg nyj phi pit sea sfo tbb ten was ';
  var HELMETS = { '0001': 'clayton_cochinos', '0002': 'minkler_motor_boaters', '0003': 'concord_slurricanes', '0004': 'west_pittsburg_wolfes', '0005': 'san_francisco_samurai', '0006': 'sacramento_butt_thunder', '0007': 'pleasant_hill_rapscallions', '0008': 'placerville_beerdawgs', '0009': 'dublin_hooligans', '0010': 'stockton_lightning', '0011': 'fresno_firebrands', '0012': 'kissimmee_buttcheeks' };
  var yr = (location.pathname.match(/\/(\d{4})\//) || [])[1] || String(new Date().getFullYear());
  var lid = (location.search.match(/[?&]L=(\d+)/) || [])[1] || (typeof window.league_id !== 'undefined' ? window.league_id : '');
  var pid = (location.search.match(/[?&]P=(\d+)/) || [])[1];
  if (!pid || !lid) return;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function num(s) { var n = parseFloat(String(s).replace(/,/g, '')); return isNaN(n) ? null : n; }
  function fmt(n) { return n == null ? '-' : (Math.round(n * 100) / 100).toFixed(2).replace(/\.?0+$/, function (m) { return m === '.00' ? '' : m; }); }

  // ---- cached export fetch (10 min by default), one retry on a 429 ----
  function getJSON(type, extra, ttl, cb) {
    var key = 'dmdl_pp:' + type + ':' + yr + ':' + lid + ':' + (extra || '');
    try { var c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < ttl) return cb(c.j); } catch (e) {}
    var url = '/' + yr + '/export?TYPE=' + type + '&L=' + lid + '&JSON=1' + (extra ? '&' + extra : '');
    function go(retry) {
      fetch(url, { credentials: 'same-origin' }).then(function (r) {
        if (r.status === 429 && retry) { setTimeout(function () { go(false); }, 2500); return null; }
        return r.ok ? r.json() : null;
      }).then(function (j) {
        if (j === null) { if (!retry) return; return cb(null); }
        try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), j: j })); } catch (e) {}
        cb(j);
      }).catch(function () { cb(null); });
    }
    go(true);
  }

  var css = [
    'body#body_player .dmdl-hero{position:relative;display:flex;gap:22px;align-items:center;margin:14px 0 12px;padding:18px 22px;background:linear-gradient(135deg,#1a1417 0%,' + P.panel + ' 55%,#100e10 100%);border:1px solid ' + P.line + ';border-bottom:2px solid ' + P.red + ';border-radius:4px;overflow:hidden;font-family:Oswald,Arial,sans-serif;color:' + P.white + '}',
    'body#body_player .dmdl-hero:before{content:"";position:absolute;right:-60px;top:-60px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(200,16,46,.28),rgba(200,16,46,0) 70%);pointer-events:none}',
    'body#body_player .dmdl-ph{flex:none;position:relative;width:168px;height:122px;border-radius:4px;background:linear-gradient(180deg,#d9dce1,#9ea3ac);border:2px solid ' + P.red + ';overflow:hidden}',
    'body#body_player .dmdl-ph.def img{object-fit:contain;padding:14px;box-sizing:border-box}',
    'body#body_player .dmdl-ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 8%}',
    'body#body_player .dmdl-hm{flex:1;min-width:0;position:relative}',
    'body#body_player .dmdl-nm{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 12px;line-height:1.05}',
    'body#body_player .dmdl-fn{font-size:20px;letter-spacing:1px;text-transform:uppercase;color:' + P.white + '}',
    'body#body_player .dmdl-ln{font-size:38px;letter-spacing:1px;text-transform:uppercase;color:' + P.amber + '}',
    'body#body_player .dmdl-sub{display:flex;align-items:center;flex-wrap:wrap;gap:8px 10px;margin-top:8px}',
    'body#body_player .dmdl-pos{padding:2px 9px;background:' + P.red + ';color:#fff;font-size:14px;letter-spacing:1px;border-radius:2px}',
    'body#body_player .dmdl-tm{display:inline-flex;align-items:center;gap:6px;font-size:15px;letter-spacing:.8px;text-transform:uppercase;color:' + P.silver + '}',
    'body#body_player .dmdl-tm i{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:' + P.white + '}',
    'body#body_player .dmdl-tm img{width:19px;height:19px}',
    'body#body_player .dmdl-jn{font-size:15px;color:' + P.mute + ';letter-spacing:.8px}',
    'body#body_player .dmdl-bio{margin-top:9px;font-size:13.5px;letter-spacing:.5px;color:' + P.mute + ';text-transform:uppercase}',
    'body#body_player .dmdl-bio b{font-weight:400;color:' + P.silver + '}',
    'body#body_player .dmdl-own{flex:none;position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:150px;text-align:center}',
    'body#body_player .dmdl-own img{width:120px;height:89px;object-fit:contain}',
    'body#body_player .dmdl-on{font-size:13px;letter-spacing:.8px;text-transform:uppercase;color:' + P.silver + ';line-height:1.2}',
    'body#body_player .dmdl-acq{margin-top:4px;padding:6px 10px;border:1px solid ' + P.line + ';border-left:3px solid ' + P.amber + ';background:#1a1417;border-radius:2px;font-size:13px;letter-spacing:.6px;color:' + P.white + ';text-transform:uppercase;line-height:1.25}',
    'body#body_player .dmdl-acq span{display:block;font-size:10.5px;letter-spacing:1.4px;color:' + P.amber + '}',
    'body#body_player .dmdl-chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}',
    'body#body_player .dmdl-chip{padding:2px 8px;border-radius:2px;font-size:12px;letter-spacing:1px;text-transform:uppercase;border:1px solid ' + P.line + ';color:' + P.silver + ';background:#1c181b}',
    'body#body_player .dmdl-chip.ok{color:' + P.black + ';background:' + P.ok + ';border-color:' + P.ok + '}',
    'body#body_player .dmdl-chip.amb{color:' + P.black + ';background:' + P.amber + ';border-color:' + P.amber + '}',
    'body#body_player .dmdl-chip.red{color:#fff;background:' + P.red + ';border-color:' + P.red + '}',
    'body#body_player .dmdl-tiles{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin:0 0 12px}',
    'body#body_player .dmdl-t{padding:11px 12px 10px;background:' + P.panel + ';border:1px solid ' + P.line + ';border-top:2px solid ' + P.red + ';border-radius:3px;text-align:center;font-family:Oswald,Arial,sans-serif}',
    'body#body_player .dmdl-t .v{font-size:27px;line-height:1.1;color:' + P.white + '}',
    'body#body_player .dmdl-t .v.hi{color:' + P.amber + '}',
    'body#body_player .dmdl-t .l{margin-top:3px;font-size:11.5px;letter-spacing:1.2px;text-transform:uppercase;color:' + P.mute + '}',
    'body#body_player .dmdl-form{margin:0 0 12px;padding:12px 16px 10px;background:' + P.panel + ';border:1px solid ' + P.line + ';border-radius:3px;font-family:Oswald,Arial,sans-serif}',
    'body#body_player .dmdl-form h4{margin:0 0 8px;font-size:13px;font-weight:400;letter-spacing:1.4px;text-transform:uppercase;color:' + P.silver + ';display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px}',
    'body#body_player .dmdl-form h4 span{color:' + P.mute + ';letter-spacing:.6px}',
    'body#body_player .dmdl-form h4 em{font-style:normal;display:inline-block;width:9px;height:9px;margin:0 3px 0 8px;vertical-align:baseline}',
    'body#body_player .dmdl-bars{display:grid;grid-template-columns:repeat(17,1fr);gap:4px;align-items:end;height:84px}',
    'body#body_player .dmdl-b{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;min-width:0}',
    'body#body_player .dmdl-b .bar{width:100%;max-width:26px;min-height:2px;border-radius:2px 2px 0 0;background:' + P.ok + '}',
    'body#body_player .dmdl-b.ns .bar{background:#5a5760}',
    'body#body_player .dmdl-b.fa .bar{background:#3a373d}',
    'body#body_player .dmdl-b.bye .bar{height:2px!important;background:transparent;border-top:2px dashed ' + P.mute + '}',
    'body#body_player .dmdl-b.nil .bar{height:2px!important;background:' + P.line + '}',
    'body#body_player .dmdl-b .pt{font-size:10px;color:' + P.silver + ';margin-bottom:2px;line-height:1}',
    'body#body_player .dmdl-b .wk{font-size:10px;color:' + P.mute + ';margin-top:3px;line-height:1}',
    'body#body_player .dmdl-gone{display:none!important}',
    // game log polish
    'body#body_player table.biostatschart tr.oddtablerow:hover td,body#body_player table.biostatschart tr.eventablerow:hover td{background:#221a1e}',
    'body#body_player table.biostatschart td.points{font-variant-numeric:tabular-nums}',
    'body#body_player table.biostatschart tr.dmdl-byerow td{opacity:.55;font-style:italic}',
    'body#body_player table.biostatschart td.dmdl-pts{font-weight:700;color:' + P.white + '}',
    'body#body_player table.biostatschart td.dmdl-pts.big{color:' + P.amber + '}',
    'body#body_player table.biostatschart td.dmdl-pts.top{color:' + P.ok + '}',
    'body#body_player table.biostatschart td.dmdl-st-s{color:' + P.ok + '}',
    'body#body_player table.biostatschart td.dmdl-st-ns{color:' + P.mute + '}',
    '@media (max-width:800px){',
    'body#body_player .dmdl-hero{flex-direction:column;text-align:center;padding:16px 12px}',
    'body#body_player .dmdl-nm,body#body_player .dmdl-sub{justify-content:center}',
    'body#body_player .dmdl-ln{font-size:30px}',
    'body#body_player .dmdl-tiles{grid-template-columns:repeat(2,1fr)}',
    'body#body_player .dmdl-bars{gap:2px}',
    'body#body_player .dmdl-b .pt{display:none}',
    'body#body_player .dmdl-chart-wrap{overflow-x:auto}',
    '}'
  ].join('\n');

  function build() {
    var root = document.getElementById('player');
    if (!root || root.querySelector('.dmdl-hero')) return;
    var h3 = root.querySelector('h3');
    var bios = root.querySelectorAll('table.biography');
    var chart = root.querySelector('table.biostatschart');
    function byCap(re) { for (var q = 0; q < bios.length; q++) { var cp = bios[q].caption ? txt(bios[q].caption) : ''; if (re.test(cp)) return bios[q]; } return null; }
    var bioT = byCap(/biograph/i), statT = byCap(/status/i);
    if (!h3 || !chart || !(bioT || statT)) return;

    // --- name, position, team from the page heading "Allen, Josh BUF QB:Profile"
    var head = txt(h3).split(':')[0].trim();
    var hm = head.match(/^(.+?),\s*(.+?)\s+([A-Z]{2,3}|FA)\s+([A-Z]{2,4})$/);
    if (!hm || /^DEF$/i.test(hm[4])) return; // team defenses are not scored in DMDL: leave MFL's page alone
    var last = hm ? hm[1] : head, first = hm ? hm[2] : '', team = hm ? hm[3] : '', pos = hm ? hm[4] : '';

    // --- bio and status panels as label -> value
    function rowsOf(t) { var d = {}; if (!t) return d; for (var i = 0; i < t.rows.length; i++) { var c = t.rows[i].cells; if (c.length >= 2) { var k = txt(c[0]).replace(/:$/, '').toUpperCase(); if (k) d[k] = txt(c[1]); } } return d; }
    var bio = rowsOf(bioT), stat = rowsOf(statT);
    var hwt = bio['HEIGHT/WEIGHT'] || '', age = (bio['DOB/AGE'] || '').split('/').pop().trim(), college = bio['COLLEGE'] || '', drafted = bio['DRAFTED'] || '', exp = bio['EXPERIENCE'] || '', jersey = bio['JERSEY NUM'] || '';
    var acquired = stat['ACQUIRED'] || '', byeWk = stat['BYE WEEK'] || '';
    var leagueStatus = stat['LEAGUE STATUS'] || '', owned = stat['OWNED: (CHANGE)'] || stat['OWNED'] || '', started = stat['STARTED'] || '';
    if (!owned) for (var k in stat) if (/^OWNED/.test(k)) owned = stat[k];
    owned = owned.replace(/\s*\(.*\)/, '');

    // --- owner / status chip
    var ownerName = '', stCode = '', isFA = /^FA\b|free agent/i.test(leagueStatus), faLocked = /locked/i.test(leagueStatus);
    var sm = leagueStatus.match(/^(.+?)\s+-\s+(S|NS|IR|TS|TAXI|[A-Z]{1,5})(\b|$)/);
    if (sm && !isFA) { ownerName = sm[1].trim(); stCode = sm[2]; }
    else if (!isFA && leagueStatus) ownerName = leagueStatus.replace(/\s*-\s*Trade.*$/i, '').trim();

    // --- weekly log
    var weeks = [], pts = [];
    for (var i = 0; i < chart.rows.length; i++) {
      var r = chart.rows[i], c = r.cells;
      if (!c.length || !r.querySelector('td.week')) continue;
      var wk = parseInt(txt(c[0]), 10); if (isNaN(wk)) continue;
      var p = num(txt(c[1])), opp = txt(c[2]), st = txt(c[5]);
      var bye = /^bye$/i.test(opp);
      var started_ = /\s-\sS\b/.test(st), benched = /\s-\sNS\b/.test(st);
      weeks.push({ wk: wk, p: p, opp: opp, bye: bye, s: started_, ns: benched, fa: !started_ && !benched && !bye && /free agent|^$/i.test(st), row: r, ptsCell: c[1], stCell: c[5] });
      if (p != null) pts.push(p);
      if (bye) r.classList.add('dmdl-byerow');
      if (c[1]) { c[1].classList.add('dmdl-pts'); if (p != null && p >= 30) c[1].classList.add('top'); else if (p != null && p >= 20) c[1].classList.add('big'); }
      if (c[5]) c[5].classList.add(started_ ? 'dmdl-st-s' : (benched ? 'dmdl-st-ns' : 'x'));
    }
    var total = null;
    for (var j = 0; j < chart.rows.length; j++) { if (/^total/i.test(txt(chart.rows[j].cells[0]))) { total = num(txt(chart.rows[j].cells[1])); break; } }
    if (total == null && pts.length) total = pts.reduce(function (a, b) { return a + b; }, 0);
    var played = pts.length;
    var ppg = played ? total / played : null;
    var l3 = pts.slice(-3), l3avg = l3.length ? l3.reduce(function (a, b) { return a + b; }, 0) / l3.length : null;

    // --- hero
    var code = team.toLowerCase();
    var logo = LOGO_CODES.indexOf(' ' + code + ' ') > -1 ? BASE + 'dmdl_nfl_' + code + '.png' : '';
    var isDef = /^DEF$/i.test(pos);
    var mflPhoto = isDef ? (logo || '') : ((bioT && bioT.querySelector('img') || {}).src || '/player_photos_2014/' + pid + '_thumb.jpg');
    var hero = document.createElement('div');
    hero.className = 'dmdl-hero';
    var bioBits = [];
    if (hwt) bioBits.push('<b>' + esc(hwt) + '</b>');
    if (age) bioBits.push('Age <b>' + esc(age) + '</b>');
    if (college) bioBits.push('<b>' + esc(college) + '</b>');
    if (drafted) bioBits.push('Drafted <b>' + esc(drafted) + '</b>');
    if (exp) bioBits.push('<b>' + esc(exp) + '</b>');
    if (byeWk) bioBits.push('Bye <b>Week ' + esc(byeWk) + '</b>');
    hero.innerHTML =
      '<div class="dmdl-ph' + (isDef ? ' def' : '') + '"><img alt="" src="' + esc(mflPhoto) + '"></div>' +
      '<div class="dmdl-hm"><div class="dmdl-nm"><span class="dmdl-fn">' + esc(first) + '</span><span class="dmdl-ln">' + esc(last) + '</span></div>' +
      '<div class="dmdl-sub">' + (pos ? '<span class="dmdl-pos">' + esc(pos) + '</span>' : '') +
      '<span class="dmdl-tm">' + (logo ? '<i><img alt="" src="' + logo + '"></i>' : '') + esc(team) + '</span>' +
      (jersey ? '<span class="dmdl-jn">#' + esc(jersey) + '</span>' : '') + '</div>' +
      '<div class="dmdl-bio">' + bioBits.join(' &nbsp;|&nbsp; ') + '</div></div>' +
      '<div class="dmdl-own"></div>';
    // owner block
    var own = hero.querySelector('.dmdl-own');
    var fid = '';
    var tl = statT && statT.querySelector('a[href*="FRANCHISE="]');
    if (tl) { var fm = tl.getAttribute('href').match(/FRANCHISE=(\d{4})(?:,(\d{4}))?/); if (fm) fid = fm[2] || fm[1]; }
    var chips = '';
    function chip(t, c) { chips += '<span class="dmdl-chip ' + (c || '') + '" data-k="' + esc(t) + '">' + esc(t) + '</span>'; }
    if (isFA) { chip('Free Agent', 'amb'); if (faLocked) chip('Locked'); }
    else if (stCode === 'S') chip('Starter', 'ok');
    else if (stCode === 'NS') chip('Bench');
    else if (stCode === 'IR') chip('Injured reserve', 'red');
    else if (stCode === 'TS' || stCode === 'TAXI') chip('Taxi squad', 'amb');
    else if (stCode) chip(stCode);
    own.innerHTML = '<div class="dmdl-hl"></div><div class="dmdl-on">' + (isFA ? 'No team' : esc(ownerName)) + '</div><div class="dmdl-chips">' + chips + '</div>' + (acquired ? '<div class="dmdl-acq"><span>Acquired</span>' + esc(acquired) + '</div>' : '');
    function setHelmet(id) { if (id && HELMETS[id]) own.querySelector('.dmdl-hl').innerHTML = '<img alt="" src="' + BASE + HELMETS[id] + '.png">'; }
    if (!isFA) {
      if (fid) setHelmet(fid);
      else getJSON('league', '', 24 * 3600 * 1000, function (j) {
        var fr = [].concat(j && j.league && j.league.franchises && j.league.franchises.franchise || []);
        for (var q = 0; q < fr.length; q++) if (ownerName && fr[q].name === ownerName) { setHelmet(fr[q].id); break; }
      });
    }

    // --- tiles
    var tiles = document.createElement('div');
    tiles.className = 'dmdl-tiles';
    function tile(v, l, hi, id) { return '<div class="dmdl-t"' + (id ? ' id="' + id + '"' : '') + '><div class="v' + (hi ? ' hi' : '') + '">' + esc(v) + '</div><div class="l">' + esc(l) + '</div></div>'; }
    tiles.innerHTML = tile(fmt(total), yr + ' points', true) + tile(fmt(ppg), 'Points per game') + tile('-', (pos || 'Position') + ' rank', false, 'dmdl-rank') + tile(fmt(l3avg), 'Last 3 average') + tile(owned || '-', 'Owned') + tile(started || '-', 'Started');

    // --- form strip
    var maxp = 0; weeks.forEach(function (w) { if (w.p != null && w.p > maxp) maxp = w.p; });
    var form = document.createElement('div');
    form.className = 'dmdl-form';
    var bars = weeks.map(function (w) {
      var cls = w.bye ? 'bye' : (w.p == null ? 'nil' : (w.s ? '' : (w.ns ? 'ns' : 'fa')));
      var h = (w.p != null && maxp > 0) ? Math.max(3, Math.round(Math.max(w.p, 0) / maxp * 62)) : 2;
      var tip = 'Week ' + w.wk + (w.opp ? ' ' + w.opp : '') + (w.p != null ? ': ' + fmt(w.p) + ' pts' : '');
      return '<div class="dmdl-b ' + cls + '" title="' + esc(tip) + '">' + (w.p != null ? '<div class="pt">' + esc(fmt(w.p)) + '</div>' : '') + '<div class="bar" style="height:' + h + 'px"></div><div class="wk">' + w.wk + '</div></div>';
    }).join('');
    form.innerHTML = '<h4>Week by week<span><em style="background:' + P.ok + '"></em>Started<em style="background:#5a5760"></em>Benched<em style="background:#3a373d"></em>Free agent</span></h4><div class="dmdl-bars">' + bars + '</div>';

    // --- insert, then hide the panels the hero replaces
    h3.insertAdjacentElement('afterend', hero);
    hero.insertAdjacentElement('afterend', tiles);
    tiles.insertAdjacentElement('afterend', form);
    if (weeks.length === 0) form.className += ' dmdl-gone';
    if (bioT) bioT.classList.add('dmdl-gone'); if (statT) statT.classList.add('dmdl-gone');
    var cw = chart.parentNode; if (cw && !cw.classList.contains('dmdl-chart-wrap')) cw.classList.add('dmdl-chart-wrap');

    // --- position rank (needs every player's position and season score)
    if (pos && total != null && total > 0) {
      getJSON('playerScores', 'W=YTD&YEAR=' + yr, 10 * 60 * 1000, function (sc) {
        getJSON('players', '', 24 * 3600 * 1000, function (pl) {
          try {
            var pm = {}; [].concat((pl && pl.players && pl.players.player) || []).forEach(function (x) { pm[x.id] = x.position; });
            var all = [].concat((sc && sc.playerScores && sc.playerScores.playerScore) || []);
            var better = 0, same = 0, ob = 0, on = 0, SET = { QB: 1, RB: 1, WR: 1, TE: 1, PK: 1 };
            all.forEach(function (x) { if (SET[pm[x.id]]) { var s0 = num(x.score); if (s0 != null && s0 > 0) { on++; if (s0 > total + 1e-9) ob++; } } if (pm[x.id] === pos) { var s = num(x.score); if (s != null && s > 0) { same++; if (s > total + 1e-9) better++; } } });
            if (same) { var el = document.querySelector('#dmdl-rank .v'); if (el) { el.textContent = pos + (better + 1); el.className = 'v' + (better < 12 ? ' hi' : ''); el.title = 'Rank among ' + same + ' ' + pos + ' with points this season. Same order as the Top Performers page when you pick ' + pos + ' there.'; var lb = document.querySelector('#dmdl-rank .l'); if (lb) lb.textContent = pos + ' rank \u00b7 #' + (ob + 1) + ' overall'; } }
          } catch (e) {}
        });
      });
    }
    // --- injury chip
    getJSON('injuries', '', 10 * 60 * 1000, function (inj) {
      try {
        var list = [].concat((inj && inj.injuries && inj.injuries.injury) || []);
        for (var q = 0; q < list.length; q++) if (String(list[q].id) === String(pid) && list[q].status) {
          var s = list[q].status, c = /out|ir|reserve|suspend/i.test(s) ? 'red' : 'amb';
          var box = document.querySelector('.dmdl-chips'); if (box) box.insertAdjacentHTML('beforeend', '<span class="dmdl-chip ' + c + '" title="' + esc(list[q].details || '') + '">' + esc(s) + '</span>');
          break;
        }
      } catch (e) {}
    });
    // --- better photo: ESPN headshot, keyed through the cached MFL to ESPN id map the headshots script keeps
    try {
      var mp = JSON.parse(localStorage.getItem('dmdl_espn_map_v1') || 'null');
      var eid = !isDef && mp && mp.m && mp.m[pid];
      if (eid) {
        var img = hero.querySelector('.dmdl-ph img'), t = new Image();
        t.onload = function () { img.src = t.src; };
        t.src = ESPN.replace('{id}', eid);
      }
    } catch (e) {}
  }

  function start() {
    try {
      var st = document.createElement('style'); st.id = 'dmdl-player-css'; st.textContent = css; document.head.appendChild(st);
      build();
    } catch (e) { if (window.console) console.warn('dmdl_player: left the page as it was', e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
