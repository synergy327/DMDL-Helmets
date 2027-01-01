/* DMDL live Homestead: owner fixes only (no new look). Puts each owner's own helmet in the header and opens the Overview table on their own team. Commissioner login (0000) is left as is. */
(function () {
  var fid = (typeof franchise_id !== 'undefined' && franchise_id) ? String(franchise_id) : '';
  if (!fid || fid === '0000') return;
  var HELMETS = {'0001':'clayton_cochinos','0002':'minkler_motor_boaters','0003':'concord_slurricanes','0004':'west_pittsburg_wolfes','0005':'san_francisco_samurai','0006':'sacramento_butt_thunder','0007':'pleasant_hill_rapscallions','0008':'placerville_beerdawgs','0009':'dublin_hooligans','0010':'stockton_lightning','0011':'fresno_firebrands','0012':'kissimmee_buttcheeks'};
  var hdr = document.getElementById('homestead-header');
  var img = hdr ? hdr.querySelector('img') : null;
  if (img && HELMETS[fid]) {
    img.src = 'https://synergy327.github.io/DMDL-Helmets/' + HELMETS[fid] + '.png';
    try { var tn = document.createElement('textarea'); tn.innerHTML = franchiseDatabase['fid_' + fid].name; if (tn.value) img.setAttribute('alt', tn.value.trim()); } catch (e) {}
  }
  var tries = 0, touched = false;
  (function go() {
    var sel = document.getElementById('overviewTeamId');
    if (sel && !sel.__dmdlOv) { sel.__dmdlOv = true; sel.addEventListener('change', function () { touched = true; }); }
    if (!touched && sel && typeof doOverviewTeam === 'function' && sel.querySelector('option[value="' + fid + '"]')) {
      if (sel.value !== fid) { sel.value = fid; doOverviewTeam(fid); }
    }
    if (!touched && ++tries < 24) setTimeout(go, 500);
  })();
})();
