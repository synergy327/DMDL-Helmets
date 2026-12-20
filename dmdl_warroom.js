/* DMDL War Room, version 1 (test league). Fills <div id="dmdl-warroom"> in a home page message.
   Link groups for draft items. MFL links are found in MFL's own menus by name, so no codes to maintain.
   Outside sources are plain link-outs that open in a new tab. Makes no data requests. Set ENABLED to false to turn it off. */
(function () {
  var ENABLED = true;
  var root = document.getElementById('dmdl-warroom');
  if (!ENABLED || !root || root.getAttribute('data-ready')) return;
  root.setAttribute('data-ready', '1');

  var P = { red: '#c8102e', amber: '#f6a73c', white: '#e6e8ec', silver: '#c9ccd1', mute: '#a9adb5', panel: '#141214', line: '#2a262b' };
  var css = [
    '#dmdl-warroom{font-family:Oswald,sans-serif;color:' + P.white + ';margin:4px 0}',
    '#dmdl-warroom .gz{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}',
    '#dmdl-warroom .c{background:' + P.panel + ';border:1px solid ' + P.line + ';border-top:2px solid ' + P.red + ';border-radius:10px;padding:14px 16px;min-width:0}',
    '#dmdl-warroom h3{margin:0 0 10px;font:600 12px/1 Oswald,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:' + P.mute + ';border:0;background:none;padding:0}',
    '#dmdl-warroom .lk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
    '#dmdl-warroom .lk a{display:block;border:1px solid #3a343b;background:#1b191c;color:' + P.white + ';border-radius:8px;padding:11px 12px;font:600 13px Oswald,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-decoration:none}',
    '#dmdl-warroom .lk a.pri{background:' + P.red + ';border-color:' + P.red + ';color:#fff}',
    '#dmdl-warroom .lk a:hover{border-color:' + P.amber + ';color:' + P.amber + '}',
    '#dmdl-warroom .lk a.pri:hover{color:#fff;filter:brightness(1.12)}',
    '#dmdl-warroom .lk a .ex{color:' + P.mute + ';font-size:11px;margin-left:6px}',
    '#dmdl-warroom .note{margin-top:10px;font-size:12px;color:' + P.mute + ';letter-spacing:.04em}',
    '@media(max-width:800px){#dmdl-warroom .gz,#dmdl-warroom .lk{grid-template-columns:minmax(0,1fr)}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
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
  function group(title, items, note) {
    var h = '', n = 0;
    items.forEach(function (it) {
      var href = it.url || it.url0 || find(it.names || []);
      if (!href) return;
      n++;
      h += '<a' + (it.pri ? ' class="pri"' : '') + ' href="' + esc(href) + '"' + (it.url ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(it.label) + (it.url ? '<span class="ex">\u2197</span>' : '') + '</a>';
    });
    if (!n) return '';
    return '<div class="c"><h3>' + esc(title) + '</h3><div class="lk">' + h + '</div>' + (note ? '<div class="note">' + esc(note) + '</div>' : '') + '</div>';
  }

  var fid = (typeof franchise_id !== 'undefined' && franchise_id) || '';
  var lid = (typeof league_id !== 'undefined' && league_id) || (location.pathname.match(/\/(\d{3,6})\/?$/) || [])[1] || '';
  var ym = location.pathname.match(/\/(\d{4})\//), year = ym ? ym[1] : String(new Date().getFullYear());
  function opt(o) { return lid ? '/' + year + '/options?L=' + lid + '&O=' + o + (fid ? '&F=' + fid : '') : ''; }
  root.innerHTML = '<div class="gz">' +
    group('Draft day', [
      { label: 'Draft room', names: ['Draft'], pri: 1 },
      { label: 'Make a pick', url0: opt('52'), pri: 1 },
      { label: 'My draft list', url0: opt('129') },
      { label: 'My draft preferences', url0: lid && fid ? '/' + year + '/csetup?L=' + lid + '&C=DRAFTPREF&F=' + fid : '' }
    ]) +
    group('Results and history', [
      { label: 'Draft results', names: ['Draft Results'], pri: 1 },
      { label: 'Future draft picks', names: ['Future Draft Picks'], pri: 1 },
      { label: 'ADP report', names: ['ADP Report'] },
      { label: 'AAV report', names: ['AAV Report'] },
      { label: 'League champions', names: ['League Champions'] },
      { label: 'League calendar', names: ['League Calendar'] }
    ]) +
    group('Prep (outside sources)', [
      { label: 'KeepTradeCut rankings', url: 'https://keeptradecut.com/dynasty-rankings' },
      { label: 'FantasyPros dynasty', url: 'https://www.fantasypros.com/nfl/rankings/dynasty-overall.php' },
      { label: 'Dynasty League Football', url: 'https://dynastyleaguefootball.com/' }
    ], 'These open in a new tab.') +
    '</div>';
})();
