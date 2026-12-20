/* DMDL Homestead header (our own). Fills the team name and division in the Homestead tab header.
   Replaces the old inline script that waited for an MFL "apiKey" and failed in any league that did not have one.
   This version reads MFL's own export from the page you are on (same site, logged-in session), so no key is needed.
   It fills #hh-teamname and #hh-division, and builds the Add / Drop, IR and Taxi Squad links in #hh-actions
   (same three links the old script built: add_drop, and options with O=18 for IR and O=98 for Taxi Squad). */
(function () {
  if (window.__dmdlHomestead) return;
  window.__dmdlHomestead = true;

  function decode(s) {
    var t = document.createElement('textarea');
    t.innerHTML = String(s == null ? '' : s);
    return t.value;
  }

  function start() {
    var nameEl = document.getElementById('hh-teamname');
    var divEl = document.getElementById('hh-division');
    if (!nameEl || !divEl) return;
    var CARDS_JS = 'https://synergy327.github.io/DMDL-Helmets/dmdl_homestead_cards.js';
    if (CARDS_JS && !window.__dmdlHsCardsLoading) { window.__dmdlHsCardsLoading = true; var cs = document.createElement('script'); cs.src = CARDS_JS; document.head.appendChild(cs); }

    var hdr = document.getElementById('homestead-header');
    var img = hdr ? hdr.querySelector('img') : null;
    var altName = img ? (img.getAttribute('alt') || '').trim() : '';

    var ym = location.pathname.match(/\/(\d{4})\//);
    var year = ym ? ym[1] : String(new Date().getFullYear());
    var lm = location.pathname.match(/\/(\d{3,6})\/?$/) || location.search.match(/[?&]L=(\d+)/);
    var lid = (typeof league_id !== 'undefined' && league_id) || (lm && lm[1]);
    var fid = (typeof franchise_id !== 'undefined' && franchise_id) ? String(franchise_id) : '';

    if (altName) nameEl.textContent = altName;
    if (!lid) { divEl.textContent = ''; return; }

    // Status chips under the team name (replaces the old Add / Drop, IR, Taxi Squad buttons, which now live in Quick Actions).
    var box = document.getElementById('hh-actions');
    if (box) {
      box.innerHTML = '';
      box.setAttribute('style', 'display:flex;gap:8px;flex-wrap:wrap');
      if (!document.getElementById('dmdl-chip-css')) {
        var cs = document.createElement('style');
        cs.id = 'dmdl-chip-css';
        cs.textContent = '#hh-actions .dmdl-chip{display:inline-flex;flex-direction:column;gap:2px;min-width:78px;border:1px solid #2a262b;background:#141214;border-radius:8px;padding:6px 12px;font-family:Oswald,sans-serif}' +
          '#hh-actions .dmdl-chip b{font-size:18px;font-weight:600;color:#e6e8ec;line-height:1.1}' +
          '#hh-actions .dmdl-chip i{font-style:normal;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#a9adb5}' +
          '#hh-actions .dmdl-chip.hot b{color:#f6a73c}';
        document.head.appendChild(cs);
      }
    }
    function chips(me) {
      if (!box || !me) return;
      fetch('/' + year + '/export?L=' + lid + '&JSON=1&TYPE=leagueStandings', { credentials: 'include' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var f = [].concat((j.leagueStandings && j.leagueStandings.franchise) || []).filter(function (x) { return x.id === me.id; })[0];
          if (!f) return;
          var pf = parseFloat(f.pf);
          var items = [
            ['Record', f.h2hwlt || '-'],
            ['Division', f.divwlt || '-'],
            ['Points for', isNaN(pf) ? '-' : pf.toFixed(1)],
            ['Streak', f.strk && f.strk !== '-' ? f.strk : '-'],
            ['Waiver', f.ww ? '#' + f.ww : '-']
          ];
          box.innerHTML = '';
          items.forEach(function (it) {
            var d = document.createElement('div');
            d.className = 'dmdl-chip';
            d.innerHTML = '<b></b><i></i>';
            d.firstChild.textContent = it[1];
            d.lastChild.textContent = it[0];
            box.appendChild(d);
          });
        })
        .catch(function () {});
    }

    fetch('/' + year + '/export?L=' + lid + '&JSON=1&TYPE=league', { credentials: 'include' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var L = j.league;
        var teams = [].concat(L.franchises.franchise);
        var divs = [].concat((L.divisions && L.divisions.division) || []);
        var me = null;
        // Owners: their own franchise. The commissioner login (0000) has no team, so fall back to the helmet's team name.
        if (fid && fid !== '0000') {
          teams.forEach(function (t) { if (t.id === fid) me = t; });
        }
        if (!me && altName) {
          teams.forEach(function (t) { if (!me && decode(t.name).trim() === altName) me = t; });
        }
        if (!me) { if (!altName) nameEl.textContent = ''; divEl.textContent = ''; return; }
        chips(me);
        nameEl.textContent = decode(me.name);
        var dn = '';
        divs.forEach(function (d) { if (d.id === me.division) dn = decode(d.name); });
        divEl.textContent = dn ? dn + ' Division' : '';
      })
      .catch(function () {
        if (!altName) nameEl.textContent = '';
        divEl.textContent = '';
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
