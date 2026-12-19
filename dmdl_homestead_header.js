/* DMDL Homestead header (our own). Fills the team name and division in the Homestead tab header.
   Replaces the old inline script that waited for an MFL "apiKey" and failed in any league that did not have one.
   This version reads MFL's own export from the page you are on (same site, logged-in session), so no key is needed.
   It only touches #hh-teamname and #hh-division. The Add/Drop, IR and Taxi Squad buttons are left as they are. */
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
