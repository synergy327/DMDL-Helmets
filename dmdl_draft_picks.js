/* DMDL Draft Picks (our own module, replaces the old "Scout Draft Picks").
   Shows every team's future picks by year and round, with the original owner when a pick was traded.
   Reads MFL's own export from the page you are on (same site, logged-in session), so no API key is needed.
   Mount point: <div id="dmdl-picks"></div> in a home page message. */
(function () {
  if (window.__dmdlPicks) return;
  window.__dmdlPicks = true;

  var css = [
    '#dmdl-picks{margin:0 0 12px}',
    '#dmdl-picks .dp-wrap{overflow-x:auto}',
    '#dmdl-picks table.report{width:100%;border-collapse:collapse;table-layout:fixed;min-width:760px}',
    '#dmdl-picks th.dp-team,#dmdl-picks td.dp-team{width:150px}',
    '#dmdl-picks th,#dmdl-picks td{text-align:center;padding:6px 8px;white-space:nowrap}',
    '#dmdl-picks th.dp-team,#dmdl-picks td.dp-team{text-align:left;font-weight:600}',
    '#dmdl-picks th.dp-year{border-left:2px solid #c8102e}',
    '#dmdl-picks td.dp-first{border-left:2px solid #c8102e}',
    '#dmdl-picks .dp-own{color:#8a8d93}',
    '#dmdl-picks .dp-via{color:#f6a73c;font-weight:600}',
    '#dmdl-picks .dp-gone{color:#5d5f64;font-style:italic}',
    '#dmdl-picks .dp-note{padding:8px 10px;font-size:12px;color:#8a8d93}',
    '#dmdl-picks .dp-err{padding:12px;color:#c9ccd1}'
  ].join('\n');

  function start() {
    var mount = document.getElementById('dmdl-picks');
    if (!mount) return;
    var st = document.createElement('style');
    st.id = 'dmdl-picks-css';
    st.textContent = css;
    document.head.appendChild(st);

    var ym = location.pathname.match(/\/(\d{4})\//);
    var lm = location.pathname.match(/\/(\d{3,6})\/?$/) || location.search.match(/[?&]L=(\d+)/);
    var year = ym ? ym[1] : String(new Date().getFullYear());
    var lid = (typeof league_id !== 'undefined' && league_id) || (lm && lm[1]);
    if (!lid) { mount.innerHTML = '<div class="dp-err">Draft picks are not available on this page.</div>'; return; }
    var base = '/' + year + '/export?L=' + lid + '&JSON=1&TYPE=';
    var mine = (typeof franchise_id !== 'undefined' && franchise_id) ? String(franchise_id) : '';

    mount.innerHTML = '<div class="dp-err">Loading draft picks...</div>';

    Promise.all([
      fetch(base + 'futureDraftPicks', { credentials: 'include' }).then(function (r) { return r.json(); }),
      fetch(base + 'league', { credentials: 'include' }).then(function (r) { return r.json(); })
    ]).then(function (res) {
      var fdp = res[0].futureDraftPicks;
      var teams = [].concat(res[1].league.franchises.franchise);
      var CITY = { '0001': 'Clayton', '0002': 'Minkler', '0003': 'Concord', '0004': 'West Pittsburg', '0005': 'San Francisco', '0006': 'Sacramento', '0007': 'Pleasant Hill', '0008': 'Placerville', '0009': 'Dublin', '0010': 'Stockton', '0011': 'Fresno', '0012': 'Kissimmee' };
      var names = {}, order = [];
      teams.forEach(function (t) {
        var parts = String(t.name).trim().split(/\s+/);
        names[t.id] = CITY[t.id] || (parts.length > 1 ? parts.slice(0, -1).join(' ') : parts[0]);
        order.push(t.id);
      });
      var held = {}, slots = {}, holder = {};
      [].concat(fdp.franchise || []).forEach(function (f) {
        [].concat(f.futureDraftPick || []).forEach(function (p) {
          slots[p.year + '-' + p.round] = [p.year, parseInt(p.round, 10)];
          holder[p.originalPickFor + '|' + p.year + '-' + p.round] = f.id;
          (held[f.id + '|' + p.year + '-' + p.round] = held[f.id + '|' + p.year + '-' + p.round] || []).push(p.originalPickFor);
        });
      });
      var cols = Object.keys(slots).map(function (k) { return slots[k]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      if (!cols.length) { mount.innerHTML = '<div class="dp-err">No future draft picks found.</div>'; return; }

      var yearCount = {};
      cols.forEach(function (c) { yearCount[c[0]] = (yearCount[c[0]] || 0) + 1; });
      var seen = {};
      var h1 = '<tr><th class="dp-team" rowspan="2">Team</th>';
      cols.forEach(function (c) {
        if (seen[c[0]]) return;
        seen[c[0]] = 1;
        h1 += '<th class="dp-year" colspan="' + yearCount[c[0]] + '">' + c[0] + '</th>';
      });
      h1 += '</tr><tr>';
      var h2 = '';
      var prevYear = null;
      cols.forEach(function (c) { h2 += '<th' + (c[0] !== prevYear ? ' class="dp-year"' : '') + '>Rd ' + c[1] + '</th>'; prevYear = c[0]; });
      var body = '';
      order.forEach(function (id, i) {
        body += '<tr class="' + (i % 2 ? 'eventablerow' : 'oddtablerow') + (id === mine ? ' myfranchise' : '') + '"><td class="dp-team">' + names[id] + '</td>';
        var py = null;
        cols.forEach(function (c) {
          var list = held[id + '|' + c[0] + '-' + c[1]] || [];
          var cell;
          if (!list.length) {
            var to = holder[id + '|' + c[0] + '-' + c[1]];
            cell = '<span class="dp-gone">' + (to ? 'Traded to ' + (names[to] || to) : 'Traded away') + '</span>';
          } else {
            cell = list.map(function (orig) {
              return orig === id ? '<span class="dp-own">Own pick</span>' : '<span class="dp-via">From ' + (names[orig] || orig) + '</span>';
            }).join('<br>');
          }
          body += '<td' + (c[0] !== py ? ' class="dp-first"' : '') + '>' + cell + '</td>';
          py = c[0];
        });
        body += '</tr>';
      });
      mount.innerHTML = '<div class="dp-wrap"><table class="report"><caption>DRAFT PICKS</caption><thead>' + h1 + h2 + '</tr></thead><tbody>' + body + '</tbody></table></div>' +
        '<div class="dp-note">Gray: the team still has its own pick. Amber: a pick the team got from another team (shown as "From" and the original owner). Italic: the team traded its own pick away (shown as "Traded to" and who has it now).</div>';
    }).catch(function () {
      mount.innerHTML = '<div class="dp-err">Could not load draft picks right now. Try refreshing the page.</div>';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
