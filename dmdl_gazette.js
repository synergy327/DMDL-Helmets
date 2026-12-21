/* DMDL Gazette, version 1 (test league). Fills <div id="dmdl-gazette"> in a home page message.
   Link groups for news and league talk. MFL links are found in MFL's own menus by name, so no codes to maintain.
   Outside sources are plain link-outs that open in a new tab. Makes no data requests. Set ENABLED to false to turn it off. */
(function () {
  var ENABLED = true;
  var root = document.getElementById('dmdl-gazette');
  if (!ENABLED || !root || root.getAttribute('data-ready')) return;
  root.setAttribute('data-ready', '1');

  var P = { red: '#c8102e', amber: '#f6a73c', white: '#e6e8ec', silver: '#c9ccd1', mute: '#a9adb5', panel: '#141214', line: '#2a262b' };
  var css = [
    '#dmdl-gazette{font-family:Oswald,sans-serif;color:' + P.white + ';margin:4px 0}',
    '#dmdl-gazette .gz{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}',
    '#dmdl-gazette .c{background:' + P.panel + ';border:1px solid ' + P.line + ';border-top:2px solid ' + P.red + ';border-radius:10px;padding:14px 16px;min-width:0}',
    '#dmdl-gazette h3{margin:0 0 10px;font:600 12px/1 Oswald,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:' + P.mute + ';border:0;background:none;padding:0}',
    '#dmdl-gazette .lk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
    '#dmdl-gazette .lk a{display:block;border:1px solid #3a343b;background:#1b191c;color:' + P.white + ';border-radius:8px;padding:11px 12px;font:600 13px Oswald,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-decoration:none}',
    '#dmdl-gazette .lk a.pri{background:' + P.red + ';border-color:' + P.red + ';color:#fff}',
    '#dmdl-gazette .lk a:hover{border-color:' + P.amber + ';color:' + P.amber + '}',
    '#dmdl-gazette .lk a.pri:hover{color:#fff;filter:brightness(1.12)}',
    '#dmdl-gazette .lk a .ex{color:' + P.mute + ';font-size:11px;margin-left:6px}',
    '#dmdl-gazette .note{margin-top:10px;font-size:12px;color:' + P.mute + ';letter-spacing:.04em}',
    '@media(max-width:800px){#dmdl-gazette .gz,#dmdl-gazette .lk{grid-template-columns:minmax(0,1fr)}}'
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
      var href = it.url || find(it.names);
      if (!href) return;
      n++;
      h += '<a' + (it.pri ? ' class="pri"' : '') + ' href="' + esc(href) + '"' + (it.url ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(it.label) + (it.url ? '<span class="ex">\u2197</span>' : '') + '</a>';
    });
    if (!n) return '';
    return '<div class="c"><h3>' + esc(title) + '</h3><div class="lk">' + h + '</div>' + (note ? '<div class="note">' + esc(note) + '</div>' : '') + '</div>';
  }

  root.innerHTML = '<div class="gz">' +
    group('Around the league', [
      { label: 'Fantasy previews', names: ['Fantasy Previews'], pri: 1 },
      { label: 'Fantasy recaps', names: ['Fantasy Recaps'], pri: 1 },
      { label: 'Weekly summary', names: ['Weekly Summary'] },
      { label: 'Power rank', names: ['Power Rank'] },
      { label: 'League articles', names: ['League Articles'] },
      { label: 'League polls', names: ['League Polls'] },
      { label: 'Trash-talk videos', names: ['Trash-Talk Videos'] },
      { label: 'League calendar', names: ['League Calendar'] }
    ]) +
    group('Player news', [
      { label: 'Player news', names: ['Player News'], pri: 1 },
      { label: 'My player news', names: ['My Player News'], pri: 1 },
      { label: 'NFL injury report', names: ['NFL Injury Report'] },
      { label: 'Depth charts', names: ['Fantasy Depth Charts'] },
      { label: 'NFL schedule', names: ['NFL Schedule'] },
      { label: 'Points allowed', names: ['Points Allowed - By Position'] }
    ]) +
    group('Talk', [
      { label: 'Official board', names: ['Message Board'], pri: 1 },
      { label: 'GroupMe', url: 'https://groupme.com/join_group/57617310/yGhgFxmK', pri: 1 },
      { label: 'Email the league', names: ['Email to Entire League'] },
      { label: 'Email commissioner', names: ['Email to Commissioner'] }
    ]) +
    group('Outside sources', [
      { label: 'FantasyPros news', url: 'https://www.fantasypros.com/nfl/news/' },
      { label: 'NBC Sports Edge', url: 'https://www.nbcsports.com/fantasy/football/player-news' },
      { label: 'ESPN fantasy', url: 'https://www.espn.com/fantasy/football/' },
      { label: 'FantasyData news', url: 'https://fantasydata.com/nfl/fantasy-football-player-news' },
      { label: 'NFL injuries', url: 'https://www.nfl.com/injuries/' },
      { label: 'Pro Football Talk', url: 'https://profootballtalk.com/' }
    ], 'These open in a new tab.') +
    '</div>';
})();
