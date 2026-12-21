/* DMDL Bulletin Board card, version 1 (test league). Fills <div id="dmdl-board"> in a home page message.
   Reads MFL's Message Board (mb/board_show.pl) and shows the newest topics: title, who posted, date, post count.
   Topics posted by the Commissioner get an amber "Commissioner" tag (that is the official word).
   Buttons: Add topic (MFL's own add-topic page) and Open board. Hides itself if the board cannot be read.
   Set ENABLED to false to turn it off. */
(function () {
  var ENABLED = true, SHOW = 6;
  var root = document.getElementById('dmdl-board');
  if (!ENABLED || !root || root.getAttribute('data-ready')) return;
  root.setAttribute('data-ready', '1');

  var P = { red: '#c8102e', amber: '#f6a73c', white: '#e6e8ec', silver: '#c9ccd1', mute: '#a9adb5', panel: '#141214', line: '#2a262b' };
  var css = [
    '#dmdl-board{font-family:Oswald,sans-serif;color:' + P.white + ';margin:4px 0}',
    '#dmdl-board .c{background:' + P.panel + ';border:1px solid ' + P.line + ';border-top:2px solid ' + P.red + ';border-radius:10px;padding:14px 16px}',
    '#dmdl-board h3{margin:0;border:0;background:none;padding:0;text-align:left;font:600 14px/1 Oswald,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:' + P.white + '}',
    '#dmdl-board .sub{margin:6px 0 10px;font:400 12px/1.4 Oswald,sans-serif;letter-spacing:.03em;color:' + P.mute + '}',
    '#dmdl-board .t{display:block;text-decoration:none;border-top:1px solid ' + P.line + ';padding:9px 2px}',
    '#dmdl-board .t:hover .tt{color:' + P.amber + '}',
    '#dmdl-board .tt{display:block;font:500 15px/1.25 Oswald,sans-serif;letter-spacing:.02em;color:' + P.white + '}',
    '#dmdl-board .mt{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:4px;font:400 12px Oswald,sans-serif;letter-spacing:.05em;color:' + P.mute + '}',
    '#dmdl-board .by{color:' + P.silver + '}',
    '#dmdl-board .off{font-weight:600;letter-spacing:.1em;text-transform:uppercase;font-size:11px;color:#0b0a0b;background:' + P.amber + ';border-radius:4px;padding:1px 6px}',
    '#dmdl-board .bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
    '#dmdl-board .bt a{font:600 12px Oswald,sans-serif;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;border:1px solid #3a343b;background:#1b191c;color:' + P.white + ';border-radius:8px;padding:9px 12px}',
    '#dmdl-board .bt a.pri{background:' + P.red + ';border-color:' + P.red + ';color:#fff}',
    '#dmdl-board .bt a:hover{border-color:' + P.amber + ';color:' + P.amber + '}',
    '#dmdl-board .bt a.pri:hover{color:#fff;filter:brightness(1.12)}',
    '#dmdl-board .none{padding:10px 0;font:400 13px Oswald,sans-serif;color:' + P.mute + '}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(n) { return (n && n.textContent || '').replace(/\s+/g, ' ').trim(); }
  var m = location.pathname.match(/^\/(\d{4})\//);
  var year = m ? m[1] : String(new Date().getFullYear());
  var lid = (typeof league_id !== 'undefined' && league_id) || (location.pathname.match(/\/(\d+)\/?$/) || [])[1] || '';
  if (!lid) { root.style.display = 'none'; return; }
  var bid = year + lid;
  var boardUrl = '/' + year + '/mb/board_show.pl?bid=' + bid;
  var addUrl = '/' + year + '/mb/topic_add.pl?bid=' + bid;

  function when(s) {
    var mm = (s || '').match(/^\w{3}\s+(\w{3})\s+(\d{1,2})\b/);
    return mm ? mm[1] + ' ' + mm[2] : (s || '');
  }

  fetch(boardUrl, { credentials: 'include' }).then(function (r) {
    if (!r.ok) throw new Error('http ' + r.status);
    return r.text().then(function (h) { return { h: h, url: r.url }; });
  }).then(function (res) {
    var d = new DOMParser().parseFromString(res.h, 'text/html');
    var tbl = [].slice.call(d.querySelectorAll('table.report')).filter(function (t) { return /Topic/i.test(txt(t.querySelector('th'))) && /Poster/i.test(t.textContent); })[0];
    // No table but a normal board page (it mentions the board) means an empty board; anything else hides the card.
    if (!tbl && !/message board/i.test(d.body.textContent)) throw new Error('no board');
    var heads = tbl ? [].slice.call(tbl.querySelectorAll('th')).map(txt) : [];
    var iT = 0, iP = heads.indexOf('Poster'), iN = heads.indexOf('Posts'), iL = heads.indexOf('Last Post');
    var rows = (tbl ? [].slice.call(tbl.querySelectorAll('tr')) : []).filter(function (tr) { return tr.querySelector('td'); }).map(function (tr) {
      var c = tr.children, a = c[iT] && c[iT].querySelector('a');
      if (!a) return null;
      var href = '';
      try { href = new URL(a.getAttribute('href'), res.url).pathname + new URL(a.getAttribute('href'), res.url).search; } catch (e) { href = ''; }
      return { title: txt(a), by: txt(c[iP]), n: parseInt(txt(c[iN]), 10) || 0, last: txt(c[iL]), href: href };
    }).filter(Boolean).slice(0, SHOW);
    var h = '<div class="c"><h3>Bulletin Board</h3><div class="sub">The official record. If it\u2019s not posted here, it didn\u2019t happen.</div>';
    if (!rows.length) h += '<div class="none">Nothing posted yet.</div>';
    rows.forEach(function (r) {
      var off = /^commissioner$/i.test(r.by);
      h += '<a class="t" href="' + esc(r.href) + '"><span class="tt">' + esc(r.title) + '</span><span class="mt">' +
        (off ? '<span class="off">Commissioner</span>' : '<span class="by">' + esc(r.by) + '</span>') +
        '<span>' + esc(when(r.last)) + '</span><span>' + r.n + (r.n === 1 ? ' post' : ' posts') + '</span></span></a>';
    });
    h += '<div class="bt"><a class="pri" href="' + esc(addUrl) + '">Add topic</a><a href="' + esc(boardUrl) + '">Open board</a></div></div>';
    root.innerHTML = h;
  }).catch(function () { root.style.display = 'none'; });
})();
