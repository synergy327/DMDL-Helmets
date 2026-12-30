/* DMDL rosters strip (our own file, hosted on GitHub Pages).
   Desktop only (601 px and wider): moves the helmet bar into its own dark strip above the league banner and
   puts a gold "<year> CHAMP" badge under the latest champion's helmet (from our saved playoff results).
   Read only: it never changes the league. Phones keep the original layout.
   To remove: delete the script line from the league header message, or delete this file. */
(function () {
  if (window.__dmStrip) return; window.__dmStrip = 1;
  var BASE = (document.currentScript && document.currentScript.src || 'https://synergy327.github.io/DMDL-Helmets/x.js').replace(/[^\/]*$/, '');
  var css = [
    '#dm-strip{background:#0f0c0d;border-top:1px solid #2a282c;border-bottom:2px solid #c8102e;padding:8px 0 20px;margin:0;width:100%;box-sizing:border-box}',
    '#dm-strip #customHemletbar{margin:0 auto!important}',
    '#dm-strip #customHemletbar table{margin:0 auto!important}',
    '.dm-champ{position:absolute;left:50%;bottom:-16px;transform:translateX(-50%);background:linear-gradient(#f5a623,#d98a0c);color:#140c00;font:700 8px/1 Oswald,Arial,sans-serif;letter-spacing:1px;padding:3px 6px;border-radius:2px;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.6);pointer-events:none}',
    'body.dm-strip-on{background-position:center calc(64px + 20.8333vw + var(--dm-strip-h,0px))!important}'
  ].join('\n');
  var mq = window.matchMedia('(min-width:601px)');
  function inject() { if (document.getElementById('dm-strip-css')) return; var s = document.createElement('style'); s.id = 'dm-strip-css'; s.textContent = css; document.head.appendChild(s); }
  function place() {
    if (!mq.matches) return false;
    var bar = document.getElementById('customHemletbar'), logo = document.querySelector('img.leaguelogo');
    if (!bar || !logo || !logo.parentNode) return false;
    if (bar.parentNode && bar.parentNode.id === 'dm-strip') return true;
    inject();
    var wrap = document.createElement('div'); wrap.id = 'dm-strip';
    logo.parentNode.insertBefore(wrap, logo); wrap.appendChild(bar);
    document.body.classList.add('dm-strip-on');
    document.documentElement.style.setProperty('--dm-strip-h', wrap.offsetHeight + 'px');
    champ(bar);
    return true;
  }
  function champ(bar) {
    fetch(BASE + 'dmdl_history_snapshot.json').then(function (r) { return r.json(); }).then(function (j) {
      var ss = j.seasons, years = Array.isArray(ss) ? ss.map(function (s) { return s.year; }) : Object.keys(ss), best = null;
      years.forEach(function (y) {
        var s = Array.isArray(ss) ? ss.filter(function (x) { return x.year == y; })[0] : ss[y]; if (!s) return;
        var b = (s.brackets || []).filter(function (x) { return /diablo/i.test(x.title || '') && /champion/i.test(x.title || ''); })[0]; if (!b) return;
        var g = b.rounds[b.rounds.length - 1].g[0]; if (!g) return;
        var w = g[1] >= g[3] ? g[0] : g[2];
        if (!best || +y > +best.y) best = { y: y, id: w };
      });
      if (!best) return;
      var links = bar.querySelectorAll('a.homepage');
      for (var i = 0; i < links.length; i++) {
        var m = links[i].href.match(/[?&]F=(\d{4})/);
        if (m && m[1] === best.id) {
          var d = links[i].querySelector('div'); if (!d || d.querySelector('.dm-champ')) return;
          d.style.position = 'relative';
          var el = document.createElement('div'); el.className = 'dm-champ'; el.textContent = best.y + ' CHAMP'; d.appendChild(el); return;
        }
      }
    }).catch(function () {});
  }
  var tries = 0, done = place();
  if (!done) {
    var t = setInterval(function () { tries++; if (place() || tries > 60) clearInterval(t); }, 250);
  }
})();
