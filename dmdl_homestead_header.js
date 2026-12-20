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

    // Quick links under the team name (Add / Drop, IR, Taxi Squad). Built first so they show even if the league data fails.
    var box = document.getElementById('hh-actions');
    if (box && !box.querySelector('a')) {
      if (!box.getAttribute('style')) box.setAttribute('style', 'display:flex;gap:8px;flex-wrap:wrap');
      var root = '/' + year + '/';
      [
        ['Add / Drop', root + 'add_drop?L=' + lid],
        ['IR', root + 'options?L=' + lid + '&O=18'],
        ['Taxi Squad', root + 'options?L=' + lid + '&O=98']
      ].forEach(function (l) {
        var a = document.createElement('a');
        a.textContent = l[0];
        a.href = l[1];
        box.appendChild(a);
      });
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
