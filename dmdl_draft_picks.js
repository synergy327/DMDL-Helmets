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
    '#dmdl-picks th.dp-team,#dmdl-picks td.dp-team{width:210px}',
    '#dmdl-picks th,#dmdl-picks td{text-align:center;padding:6px 6px}',
    '#dmdl-picks th{white-space:nowrap}',
    '#dmdl-picks .dp-tip{cursor:help}',
    '#dmdl-picks .dp-tip span{text-decoration:underline dotted;text-underline-offset:3px}',
    '#dmdl-picks-pop{position:fixed;z-index:99999;display:none;max-width:300px;padding:10px 12px;background:#141214;border:1px solid #c8102e;border-radius:4px;box-shadow:0 6px 18px rgba(0,0,0,.6);color:#e6e8ec;font-size:13px;line-height:1.45;white-space:pre-line;pointer-events:none;text-align:left}',
    '#dmdl-picks-pop b{display:block;color:#c9ccd1;font-weight:500;letter-spacing:.6px;text-transform:uppercase;font-size:11px;margin-bottom:4px}',
    '#dmdl-picks-pop i{font-style:normal;color:#f6a73c}',
    '#dmdl-picks th.dp-team,#dmdl-picks td.dp-team{text-align:left;font-weight:600}',
    '#dmdl-picks th.dp-year{border-left:2px solid #c8102e}',
    '#dmdl-picks td.dp-first{border-left:2px solid #c8102e}',
    '#dmdl-picks .dp-own{color:#8a8d93}',
    '#dmdl-picks .dp-via{color:#f6a73c;font-weight:600}',
    '#dmdl-picks .dp-gone{color:#5d5f64;font-style:italic}',
    '#dmdl-picks .dp-chain{display:block;font-size:11px;font-weight:400;font-style:normal;color:#8a8d93;white-space:normal;line-height:1.25;margin-top:2px}',
    '#dmdl-picks .dp-item{margin:1px 0}',
    '#dmdl-picks .dp-note{padding:8px 10px;font-size:12px;color:#8a8d93}',
    '#dmdl-picks .dp-err{padding:12px;color:#c9ccd1}'
  ].join('\n');

  // Trades for one season (best effort: any failure just means no trade chains are drawn).
  function tradesFor(yr) {
    var m = location.pathname.match(/\/(\d{3,6})\/?$/) || location.search.match(/[?&]L=(\d+)/);
    var id = (typeof league_id !== 'undefined' && league_id) || (m && m[1]);
    if (!id) return Promise.resolve([]);
    return fetch('/' + yr + '/export?L=' + id + '&JSON=1&TYPE=transactions&TRANS_TYPE=TRADE', { credentials: 'include' })
      .then(function (r) { return r.json(); })
      .then(function (j) { return [].concat((j.transactions && j.transactions.transaction) || []); })
      .catch(function () { return []; });
  }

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
      fetch(base + 'league', { credentials: 'include' }).then(function (r) { return r.json(); }),
      tradesFor(year),
      tradesFor(String(parseInt(year, 10) - 1)),
      tradesFor(String(parseInt(year, 10) - 2)),
      tradesFor(String(parseInt(year, 10) - 3)),
      // Team order: the league's Custom Franchise Order, as the Rosters page lists it. Falls back to the export order if that page can't be read.
      fetch('/' + year + '/options?L=' + lid + '&O=07', { credentials: 'include' }).then(function (r) { return r.text(); }).then(function (h) {
        var seen = {}, ids = [];
        (h.match(/franchise_\d{4}/g) || []).forEach(function (x) { var id = x.slice(10); if (!seen[id]) { seen[id] = 1; ids.push(id); } });
        return ids;
      }).catch(function () { return []; })
    ]).then(function (res) {
      var fdp = res[0].futureDraftPicks;
      var teams = [].concat(res[1].league.franchises.franchise);
      // Full team name straight from MFL, so a renamed team or a new owner shows up on its own.
      var names = {}, order = [];
      teams.forEach(function (t) {
        names[t.id] = String(t.name).trim() || t.id;
        order.push(t.id);
      });
      var custom = (res[6] || []).filter(function (id) { return names[id]; });
      if (custom.length === order.length) { order = custom; }
      var held = {}, slots = {}, holder = {};
      [].concat(fdp.franchise || []).forEach(function (f) {
        [].concat(f.futureDraftPick || []).forEach(function (p) {
          slots[p.year + '-' + p.round] = [p.year, parseInt(p.round, 10)];
          holder[p.originalPickFor + '|' + p.year + '-' + p.round] = f.id;
          (held[f.id + '|' + p.year + '-' + p.round] = held[f.id + '|' + p.year + '-' + p.round] || []).push(p.originalPickFor);
        });
      });
      // Trade chains: every trade that moved a pick, oldest first. A chain is used only if it is unbroken
      // and ends at the team that holds the pick now (otherwise the data is incomplete, so we show nothing).
      var hops = {};
      res[2].concat(res[3], res[4], res[5]).forEach(function (t) {
        var a = t.franchise, b = t.franchise2, ts = Number(t.timestamp) || 0;
        [[t.franchise1_gave_up, a, b], [t.franchise2_gave_up, b, a]].forEach(function (side) {
          String(side[0] || '').split(',').forEach(function (tok) {
            var m = tok.trim().match(/^FP_(\d+)_(\d{4})_(\d+)$/);
            if (!m) return;
            var key = m[1] + '|' + m[2] + '-' + parseInt(m[3], 10);
            (hops[key] = hops[key] || []).push({ ts: ts, from: side[1], to: side[2] });
          });
        });
      });
      var chain = {};
      Object.keys(hops).forEach(function (key) {
        var list = hops[key].sort(function (x, y) { return x.ts - y.ts; });
        var path = [key.split('|')[0]];
        for (var i = 0; i < list.length; i++) {
          if (list[i].from !== path[path.length - 1]) { path = null; break; }
          path.push(list[i].to);
        }
        if (path && path.length > 1 && path[path.length - 1] === holder[key]) chain[key] = { path: path, when: list.map(function (x) { return x.ts; }) };
      });
      function esc(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
      function when(ts) { return ts ? new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''; }
      // Small visible line (picks that changed hands more than once) and a hover tip (any traded pick) with every owner and trade date.
      function chainOf(orig, c) { return chain[orig + '|' + c[0] + '-' + c[1]]; }
      function chainHtml(orig, c) {
        var k = chainOf(orig, c);
        return '';
      }
      function tipAttr(orig, c) {
        var k = chainOf(orig, c);
        if (!k) return '';
        var lines = ['Original owner: ' + (names[k.path[0]] || k.path[0])];
        for (var i = 1; i < k.path.length; i++) { lines.push(when(k.when[i - 1]) + ': to ' + (names[k.path[i]] || k.path[i])); }
        return ' class="dp-item dp-tip" data-tip="' + esc(lines.join('\n')) + '"';
      }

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
        body += '<tr class="' + (i % 2 ? 'eventablerow' : 'oddtablerow') + (id === mine ? ' myfranchise' : '') + '"><td class="dp-team">' + esc(names[id]) + '</td>';
        var py = null;
        cols.forEach(function (c) {
          var list = held[id + '|' + c[0] + '-' + c[1]] || [];
          var cell;
          if (!list.length) {
            var to = holder[id + '|' + c[0] + '-' + c[1]];
            cell = '<div' + (tipAttr(id, c) || ' class="dp-item"') + '><span class="dp-gone">' + esc(to ? 'Traded to ' + (names[to] || to) : 'Traded away') + '</span>' + chainHtml(id, c) + '</div>';
          } else {
            cell = list.map(function (orig) {
              return '<div' + (tipAttr(orig, c) || ' class="dp-item"') + '>' + (orig === id ? '<span class="dp-own">Own pick</span>' : '<span class="dp-via">From ' + esc(names[orig] || orig) + '</span>') + chainHtml(orig, c) + '</div>';
            }).join('');
          }
          body += '<td' + (c[0] !== py ? ' class="dp-first"' : '') + '>' + cell + '</td>';
          py = c[0];
        });
        body += '</tr>';
      });
      var pop = document.getElementById('dmdl-picks-pop');
      if (!pop) { pop = document.createElement('div'); pop.id = 'dmdl-picks-pop'; document.body.appendChild(pop); }
      function showTip(el, x, y) {
        pop.innerHTML = '<b>Pick history</b>';
        var lines = el.getAttribute('data-tip').split('\n');
        lines.forEach(function (ln, i) {
          var d = document.createElement('div');
          var cut = ln.indexOf(': ');
          if (i > 0 && cut > 0) { var a = document.createElement('i'); a.textContent = ln.slice(0, cut); d.appendChild(a); d.appendChild(document.createTextNode(ln.slice(cut))); } else { d.textContent = ln; }
          pop.appendChild(d);
        });
        pop.style.display = 'block';
        var w = pop.offsetWidth, h = pop.offsetHeight;
        pop.style.left = Math.max(6, Math.min(x + 14, window.innerWidth - w - 6)) + 'px';
        pop.style.top = Math.max(6, Math.min(y + 14, window.innerHeight - h - 6)) + 'px';
      }
      function hideTip() { pop.style.display = 'none'; }
      mount.addEventListener('mousemove', function (e) { var t = e.target.closest && e.target.closest('.dp-tip'); if (t) { showTip(t, e.clientX, e.clientY); } else { hideTip(); } });
      mount.addEventListener('mouseleave', hideTip);
      mount.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('.dp-tip'); if (t) { showTip(t, e.clientX, e.clientY); } else { hideTip(); } });
      window.addEventListener('scroll', hideTip, true);
      mount.innerHTML = '<div class="dp-wrap"><table class="report"><caption>DRAFT PICKS</caption><thead>' + h1 + h2 + '</tr></thead><tbody>' + body + '</tbody></table></div>' +
        '<div class="dp-note">Gray: the team still has its own pick. Amber: a pick the team got from another team (shown as "From" and the original owner). Italic: the team traded its own pick away (shown as "Traded to" and who has it now). Picks with a dotted underline have a history: hover (or tap) one to see the original owner and each trade with its date, oldest first.</div>';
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
