/* DMDL Recaps and Previews card, version 1 (test league). Fills <div id="dmdl-recaps"> in a home page message.
   Reads MFL's own Fantasy Recaps (O=177) and Fantasy Previews (O=207) pages for the current week.
   A write-up counts as Mike's own when it is wrapped in <div class="dmdl"> ... </div> (first heading = headline, first image = picture).
   With no wrapped write-up for the week, the card falls back to MFL's Game Of The Week write-up (the first one on the page).
   Set ENABLED to false to turn it off. Hides itself if nothing can be read. */
(function () {
  var ENABLED = true;
  var root = document.getElementById('dmdl-recaps');
  if (!ENABLED || !root || root.getAttribute('data-ready')) return;
  root.setAttribute('data-ready', '1');

  var P = { red: '#c8102e', amber: '#f6a73c', white: '#e6e8ec', silver: '#c9ccd1', mute: '#a9adb5', panel: '#141214', line: '#2a262b' };
  var css = [
    '#dmdl-recaps{font-family:Oswald,sans-serif;color:' + P.white + ';margin:4px 0}',
    '#dmdl-recaps .rp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}',
    '#dmdl-recaps .rp.one{grid-template-columns:minmax(0,1fr)}',
    '#dmdl-recaps .c{background:' + P.panel + ';border:1px solid ' + P.line + ';border-top:2px solid ' + P.red + ';border-radius:10px;overflow:hidden;min-width:0;display:flex;flex-direction:column}',
    '#dmdl-recaps .pic{height:170px;background:#0d0b0d center/cover no-repeat;border-bottom:1px solid ' + P.line + '}',
    '#dmdl-recaps .pic.logo{background-size:contain;background-color:#1b191c}',
    '#dmdl-recaps .bd{padding:14px 16px;display:flex;flex-direction:column;gap:8px;flex:1}',
    '#dmdl-recaps .tag{font:600 12px/1 Oswald,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:' + P.mute + '}',
    '#dmdl-recaps .tag b{color:' + P.amber + ';font-weight:600}',
    '#dmdl-recaps h3{margin:0;border:0;background:none;padding:0;font:600 22px/1.15 Oswald,sans-serif;letter-spacing:.02em;text-transform:uppercase;color:' + P.white + '}',
    '#dmdl-recaps .tx{font:400 14px/1.45 Oswald,sans-serif;color:' + P.silver + ';letter-spacing:.01em}',
    '#dmdl-recaps .full{display:none;font:400 14px/1.5 Oswald,sans-serif;color:' + P.silver + ';border-top:1px solid ' + P.line + ';padding-top:10px}',
    '#dmdl-recaps .full img{max-width:100%;height:auto;border-radius:8px}',
    '#dmdl-recaps .full p{margin:0 0 10px}',
    '#dmdl-recaps .c.open .full{display:block}',
    '#dmdl-recaps .c.open .tx{display:none}',
    '#dmdl-recaps .bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:4px}',
    '#dmdl-recaps .bt a,#dmdl-recaps .bt button{font:600 12px Oswald,sans-serif;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;cursor:pointer;border:1px solid #3a343b;background:#1b191c;color:' + P.white + ';border-radius:8px;padding:9px 12px}',
    '#dmdl-recaps .bt .pri{background:' + P.red + ';border-color:' + P.red + ';color:#fff}',
    '#dmdl-recaps .bt a:hover,#dmdl-recaps .bt button:hover{border-color:' + P.amber + ';color:' + P.amber + '}',
    '#dmdl-recaps .bt .pri:hover{color:#fff;filter:brightness(1.12)}',
    '@media(max-width:800px){#dmdl-recaps .rp{grid-template-columns:minmax(0,1fr)}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var m = location.pathname.match(/^\/(\d{4})\//);
  var year = m ? m[1] : String(new Date().getFullYear());
  var lid = (typeof league_id !== 'undefined' && league_id) || (location.pathname.match(/\/(\d+)\/?$/) || [])[1] || '';
  if (!lid) { root.style.display = 'none'; return; }
  function pageUrl(o) { return '/' + year + '/options?L=' + lid + '&O=' + o; }

  // Small cached fetch (10 minutes), with a couple of retries on rate limits.
  function get(url, tries) {
    tries = tries || 0;
    var key = 'dmdl_rp:' + url;
    try { var c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < 600000) return Promise.resolve(c.h); } catch (e) {}
    return fetch(url, { credentials: 'include' }).then(function (r) {
      if (r.status === 429 && tries < 3) return new Promise(function (ok) { setTimeout(ok, 800 * (tries + 1)); }).then(function () { return get(url, tries + 1); });
      if (!r.ok) throw new Error('http ' + r.status);
      return r.text();
    }).then(function (h) {
      // keep only the write-up cells and the week heading, to stay small
      var d = new DOMParser().parseFromString(h, 'text/html');
      var cells = [].slice.call(d.querySelectorAll('.recap_preview_writeup')).map(function (td) { return td.outerHTML; });
      var hd = (d.body.textContent.match(/WEEK\s+(\d+)\s+(RECAPS|PREVIEWS)/i) || [])[1] || '';
      var out = JSON.stringify({ week: hd, cells: cells });
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), h: out })); } catch (e) {}
      return out;
    });
  }

  function clean(node) { // strip anything that could run
    [].slice.call(node.querySelectorAll('script,iframe,object,embed,link,style')).forEach(function (n) { n.remove(); });
    [].slice.call(node.querySelectorAll('*')).forEach(function (n) {
      [].slice.call(n.attributes).forEach(function (a) { if (/^on/i.test(a.name) || /^javascript:/i.test(a.value)) n.removeAttribute(a.name); });
    });
    return node;
  }

  function build(kind, data) {
    var info = JSON.parse(data);
    if (!info.cells.length) return null;
    var tmp = document.createElement('div');
    var cells = info.cells.map(function (h) { tmp.innerHTML = '<table><tbody><tr>' + h + '</tr></tbody></table>'; return clean(tmp.querySelector('td')).cloneNode(true); });
    var custom = null;
    for (var i = 0; i < cells.length; i++) { if (cells[i].querySelector('.dmdl')) { custom = cells[i]; break; } }
    var cell = custom || cells[0];
    var nav = cell.querySelector('.reportnavigation'); if (nav) nav.remove();
    var teams = [].slice.call(cell.querySelectorAll('img.franchiseicon')).map(function (im) { return im.getAttribute('alt') || ''; }).filter(Boolean);
    var pic = '', logo = false, head = '', teaser = '', fullHtml = '';
    if (custom) {
      var box = cell.querySelector('.dmdl');
      var h = box.querySelector('h1,h2,h3,h4');
      head = h ? h.textContent.trim() : (kind === 'recap' ? 'Recap' : 'Preview');
      var im = box.querySelector('img:not(.franchiseicon)');
      pic = im ? im.getAttribute('src') : '';
      var body = box.cloneNode(true);
      var bh = body.querySelector('h1,h2,h3,h4'); if (bh) bh.remove();
      var bi = body.querySelector('img:not(.franchiseicon)'); if (bi) bi.remove(); // the cover picture is not repeated below
      teaser = (body.textContent || '').replace(/\s+/g, ' ').trim();
      if (teaser.length > 260) teaser = teaser.slice(0, 257).replace(/\s+\S*$/, '') + '...';
      fullHtml = body.innerHTML;
    } else {
      head = 'Game of the week' + (teams.length > 1 ? ': ' + teams[0] + ' vs ' + teams[1] : '');
      var pt = cell.querySelector('table.articlepicturetable img');
      if (pt) pic = pt.getAttribute('src');
      var work = cell.cloneNode(true);
      [].slice.call(work.querySelectorAll('table,.reportnavigation')).forEach(function (n) { n.remove(); });
      var p = work.querySelector('p');
      teaser = (p ? p.textContent : work.textContent).replace(/\s+/g, ' ').replace(/^\(MyFantasyLeague\.com[^)]*\)\s*/, '').trim();
      if (teaser.length > 260) teaser = teaser.slice(0, 257).replace(/\s+\S*$/, '') + '...';
    }
    return { kind: kind, week: info.week, custom: !!custom, head: head, pic: pic, teaser: teaser, full: fullHtml };
  }

  function card(x) {
    var label = x.kind === 'recap' ? 'Recap' : 'Preview';
    var link = pageUrl(x.kind === 'recap' ? 177 : 207);
    var pic = x.pic ? '<div class="pic' + (x.custom ? '' : ' logo') + '" style="background-image:url(\'' + esc(x.pic) + '\')"></div>' : '';
    return '<div class="c">' + pic + '<div class="bd">' +
      '<div class="tag"><b>' + label + '</b>' + (x.week ? ' \u00b7 Week ' + esc(x.week) : '') + (x.custom ? '' : ' \u00b7 auto write-up') + '</div>' +
      '<h3>' + esc(x.head) + '</h3>' +
      '<div class="tx">' + esc(x.teaser) + '</div>' +
      (x.full ? '<div class="full">' + x.full + '</div>' : '') +
      '<div class="bt">' +
      (x.full ? '<button type="button" class="pri tg">Read it here</button>' : '') +
      '<a' + (x.full ? '' : ' class="pri"') + ' href="' + esc(link) + '">' + (x.full ? 'All ' + label.toLowerCase() + 's' : 'See every ' + label.toLowerCase()) + '</a>' +
      '</div></div></div>';
  }

  Promise.all([
    get(pageUrl(177)).then(function (d) { return build('recap', d); }).catch(function () { return null; }),
    get(pageUrl(207)).then(function (d) { return build('preview', d); }).catch(function () { return null; })
  ]).then(function (r) {
    var cards = r.filter(Boolean);
    if (!cards.length) { root.style.display = 'none'; return; }
    root.innerHTML = '<div class="rp' + (cards.length === 1 ? ' one' : '') + '">' + cards.map(card).join('') + '</div>';
    [].slice.call(root.querySelectorAll('.tg')).forEach(function (b) {
      b.addEventListener('click', function () {
        var c = b.closest('.c'); var open = c.classList.toggle('open');
        b.textContent = open ? 'Close' : 'Read it here';
      });
    });
  });
})();
