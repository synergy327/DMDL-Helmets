/* DMDL Player Headshots v3 (our own copy, hosted on GitHub Pages).
   Loaded by one line in the league's "Player Headshots" home page message.
   Player photos come from MFL's own server (/player_photos_2014/<id>_thumb.jpg); team logos still come from MFLScripts. Same behavior as the v3 message code; styles are injected here and the colors match the red/silver/amber skin.
   Runs once even if the message is set to show in both header and footer. */
(function () {
  if (window.__dmdlHeadshots) return;
  window.__dmdlHeadshots = true;

  var css = [
    '.dmdl-hs{box-sizing:border-box;width:45px;height:45px;border-radius:50%;border:2px solid #c8102e;vertical-align:middle;margin-right:10px;object-fit:cover;object-position:50% 12%;background:#f3e6d8}',
    'a.dmdl-link,a.dmdl-link:hover{text-decoration:none}',
    'a.dmdl-link:hover .dmdl-ln{color:#ffd08a}',
    '.dmdl-pt{display:flex;align-items:center;gap:8px}',
    '.dmdl-pw{position:relative;width:60px;height:46px;flex:none}',
    '.dmdl-ph{box-sizing:border-box;position:absolute;left:7px;top:0;width:46px;height:46px;border-radius:50%;border:2px solid #c8102e;background:#f3e6d8;object-fit:cover;object-position:50% 12%}',
    '.dmdl-tl{position:absolute;left:38px;top:27px;width:20px;height:20px}',
    '.dmdl-pn{flex:1;min-width:0;line-height:1.15}',
    '.dmdl-ln{font-family:Oswald,sans-serif;font-size:17.9px;text-transform:uppercase;color:#f6a73c;white-space:nowrap}',
    '.dmdl-fn{font-family:Oswald,sans-serif;font-size:14.9px;text-transform:uppercase;color:#e6e8ec;white-space:nowrap}',
    '.dmdl-fn *{font-size:13px}',
    '.dmdl-pd{flex:none;width:44px;text-align:center;font-family:Oswald,sans-serif;font-size:14.9px;line-height:1.3;text-transform:uppercase;color:#e6e8ec}'
  ].join('\n');
  var st = document.createElement('style');
  st.id = 'dmdl-headshots-css';
  st.textContent = css;
  document.head.appendChild(st);

  var BASE = '/player_photos_2014/'; // MFL's own player photos, same site as the league
  var LOGO = 'https://www.mflscripts.com/ImageDirectory/script-images/nflTeamsvg_2/';
  var SIL = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#2a1c16"/><circle cx="48" cy="38" r="17" fill="#b89f8a"/><path d="M14 96a34 30 0 0 1 68 0z" fill="#b89f8a"/></svg>');
  var timer = null;

  function photo(id, cls) {
    var i = new Image();
    i.className = cls;
    i.alt = '';
    i.onerror = function () { i.onerror = null; i.src = SIL; };
    i.src = BASE + id + '_thumb.jpg';
    return i;
  }

  function add() {
    var full = document.body.id === 'body_options_07';
    document.querySelectorAll('table.report td a[class*="position_"][href*="P="]').forEach(function (a) {
      if (a.dataset.hs) return;
      if (a.closest('#body_ajax_ls,#LS_TopTableHolder,.ls_other_game,thead,th')) return;
      var m = a.href.match(/[?&]P=(\d+)/);
      if (!m) return;
      a.dataset.hs = 1;
      var t = full && a.closest('td.player') && a.textContent.trim().match(/^(.+?),\s*(.+?)\s+([A-Z]{2,3})\s+([A-Z]{2,3})$/);
      if (!t) {
        a.parentNode.insertBefore(photo(m[1], 'dmdl-hs'), a);
        return;
      }
      var w = document.createElement('div');
      w.className = 'dmdl-pt';
      w.innerHTML = '<div class="dmdl-pw"><img class="dmdl-tl" alt=""></div><div class="dmdl-pn"><div class="dmdl-ln"></div><div class="dmdl-fn"></div></div><div class="dmdl-pd"><div></div><div></div></div>';
      var pw = w.querySelector('.dmdl-pw');
      pw.insertBefore(photo(m[1], 'dmdl-ph'), pw.firstChild);
      var tl = w.querySelector('.dmdl-tl');
      tl.onerror = function () { tl.style.display = 'none'; };
      tl.src = LOGO + t[3] + '.svg';
      w.querySelector('.dmdl-ln').textContent = t[1];
      var fn = w.querySelector('.dmdl-fn');
      fn.textContent = t[2];
      var d = w.querySelectorAll('.dmdl-pd div');
      d[0].textContent = t[4];
      d[1].textContent = t[3];
      var n = a.nextSibling;
      while (n) {
        var nx = n.nextSibling;
        if (n.nodeType === 1 && n.tagName === 'A') break;
        if ((n.textContent || '').trim() || (n.nodeType === 1 && n.tagName !== 'BR')) {
          fn.appendChild(document.createTextNode(' '));
          fn.appendChild(n);
        }
        n = nx;
      }
      a.textContent = '';
      a.classList.add('dmdl-link');
      a.appendChild(w);
    });
  }

  function queue() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; add(); }, 150);
  }

  function start() {
    add();
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
