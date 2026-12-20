/* DMDL Submit Lineup, phase 1 (test league). Loaded by dmdl_headshots.js on the Submit Lineup page only.
   It only decorates MFL's own lineup form. Nothing is submitted by this script, and MFL still does all the saving and checking.
   Adds: live status bar (starter counts by position read from the page's own "Select 2-3 RB" labels, so it never invents a rule),
   team and opponent logos, lock chips (starred players) and kickoff countdowns (inside 24 hours), amber highlight on picked rows,
   themed checkboxes and a Submit shortcut in the sticky bar. To turn it all off: set ENABLED to false.
   Logos are our own copies on GitHub Pages (dmdl_nfl_<mfl code>.png). Times on the page are Pacific. */
(function () {
  var ENABLED = true;
  if (!ENABLED || window.__dmdlLineup) return;
  var tbl = null;
  [].forEach.call(document.querySelectorAll('table.report'), function (t) {
    if (!tbl && t.querySelector('input[type=checkbox]') && /Select\s+\d/i.test(t.textContent)) tbl = t;
  });
  if (!tbl) return;
  window.__dmdlLineup = true;

  var P = { red: '#c8102e', amber: '#f6a73c', amberHi: '#ffd08a', white: '#e6e8ec', silver: '#c9ccd1', chip: '#e6e8ec', ok: '#5fe39a', okBg: '#0f2a1a', okLine: '#1f6b43', panel: '#141214', line: '#2a262b' };
  var LOGO_URL = 'https://synergy327.github.io/DMDL-Helmets/dmdl_nfl_{code}.png';
  var LOGO_CODES = ' ari atl bal buf car chi cin cle dal den det gbp hou ind jac kcc lac lar lvr mia min nep nos nyg nyj phi pit sea sfo tbb ten was ';

  var css = [
    '#body_lineup input[type=checkbox]{accent-color:' + P.red + ';width:18px;height:18px;vertical-align:middle;cursor:pointer}',
    '#body_lineup input[type=checkbox]:disabled{cursor:not-allowed;opacity:.6}',
    '#body_lineup input[type=submit]{background:' + P.red + '!important;color:#fff!important;border:1px solid ' + P.red + '!important;border-radius:8px!important;padding:10px 22px!important;font-family:Oswald,sans-serif!important;font-size:15px!important;font-weight:600!important;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}',
    '#body_lineup input[type=submit]:hover{background:#e0143a!important}',
    'tr.dmdl-on>td,tr.dmdl-on>th{background:rgba(246,166,60,.10)!important}',
    'tr.dmdl-on>td:first-of-type{box-shadow:inset 3px 0 0 ' + P.amber + '}',
    'tr.dmdl-locked>td{opacity:.78}',
    '.dmdl-lu-tl{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:22px;height:22px;border-radius:50%;background:' + P.chip + ';vertical-align:middle;margin:0 6px 0 2px}',
    '.dmdl-lu-tl img{width:16px;height:16px;display:block}',
    '.dmdl-lu-op{display:inline-flex;align-items:center;gap:6px;vertical-align:middle;margin-right:6px}',
    '.dmdl-lu-ch{display:inline-flex;align-items:center;gap:4px;font-family:Oswald,sans-serif;font-size:11px;font-weight:600;letter-spacing:.06em;border-radius:4px;padding:1px 6px;margin-left:6px;vertical-align:middle;white-space:nowrap}',
    '.dmdl-lu-ch.soon{color:' + P.amber + ';background:#2a1d08}',
    '.dmdl-lu-ch.lock{color:' + P.silver + ';background:#26222a}',
    '#dmdl-lu-bar{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:' + P.panel + ';border:1px solid ' + P.line + ';border-bottom:2px solid ' + P.red + ';border-radius:8px;padding:10px 14px;margin:0 0 10px;font-family:Oswald,sans-serif;color:' + P.white + '}',
    '#dmdl-lu-bar .pill{display:inline-flex;align-items:center;gap:6px;border-radius:20px;padding:5px 12px;font-size:13px;font-weight:600;letter-spacing:.05em;border:1px solid ' + P.okLine + ';background:' + P.okBg + ';color:' + P.ok + '}',
    '#dmdl-lu-bar .pill.bad{border-color:' + P.amber + ';background:#2a1d08;color:' + P.amber + '}',
    '#dmdl-lu-bar .cnt{display:inline-flex;gap:6px;flex-wrap:wrap}',
    '#dmdl-lu-bar .cnt span{background:#1b191c;border:1px solid #2f2a30;border-radius:6px;padding:3px 9px;font-size:12px;color:' + P.silver + '}',
    '#dmdl-lu-bar .cnt b{color:' + P.amber + ';font-weight:600}',
    '#dmdl-lu-bar .cnt span.bad{border-color:' + P.amber + '}',
    '#dmdl-lu-bar .cnt span.bad b{color:#ff8a7a}',
    '#dmdl-lu-bar .nl{margin-left:auto;text-align:right;font-size:11px;color:#a9adb5;letter-spacing:.06em;text-transform:uppercase;line-height:1.2}',
    '#dmdl-lu-bar .nl b{display:block;font-size:16px;color:' + P.amber + ';font-weight:600}',
    '#dmdl-lu-bar button{border:1px solid ' + P.red + ';background:' + P.red + ';color:#fff;border-radius:8px;padding:9px 18px;font-family:Oswald,sans-serif;font-size:14px;font-weight:600;letter-spacing:.06em;cursor:pointer;text-transform:uppercase}'
  ,'#dmdl-lu-bar button.alt{background:transparent;color:' + P.amber + ';border-color:' + P.amber + '}',
    '#dmdl-lu-bar .tbc{flex-basis:100%;font-size:12px;letter-spacing:.05em;color:#a9adb5;text-transform:uppercase}',
    '#dmdl-lu-bar .tbc b{color:' + P.white + ';font-weight:600}',
    '#dmdl-pk .fx{display:flex;align-items:center;gap:10px;padding:9px 8px;border-bottom:1px solid #211e22;font-size:14px}',
    '#dmdl-pk .fx .o{color:#ff8a7a;flex:1;min-width:0}',
    '#dmdl-pk .fx .o em,#dmdl-pk .fx .n em{display:block;font-style:normal;font-size:11px;color:#a9adb5;letter-spacing:.06em;text-transform:uppercase}',
    '#dmdl-pk .fx .n{color:' + P.ok + ';flex:1;min-width:0;text-align:right}',
    '#dmdl-pk .fx .ar{color:#a9adb5}',
    '#dmdl-pk .nt{padding:10px 12px;font-size:12px;color:#a9adb5;line-height:1.4}',
    '#dmdl-pk .ft button.go{background:' + P.red + ';border-color:' + P.red + ';color:#fff;margin-left:8px}'
  ,'#dmdl-lu-dock{display:none}',
    '@media(max-width:600px){#dmdl-lu-bar{position:static}',
    '#body_lineup table.report tr>:nth-child(6),#body_lineup table.report tr>:nth-child(7),#body_lineup table.report tr>:nth-child(8),#body_lineup table.report tr>:nth-child(9),#body_lineup table.report tr>:nth-child(11),#body_lineup table.report tr>:nth-child(12),#body_lineup table.report tr>:nth-child(13){display:none}',
    '#body_lineup table.report td,#body_lineup table.report th{padding-left:4px!important;padding-right:4px!important}',
    '#body_lineup table.report{width:100%!important;table-layout:auto}',
    '#body_lineup table.report td,#body_lineup table.report th{white-space:normal!important}',
    '#body_lineup table.report tr>:nth-child(5),#body_lineup table.report .dmdl-hc{display:none}',
    '#body_lineup table.report img.dmdl-hs{width:34px!important;height:34px!important}',
    '#body_lineup table.report textarea{width:100%!important;max-width:100%!important;box-sizing:border-box}',
    '#body_lineup table.report caption{width:auto!important;white-space:normal!important}',
    '#body_lineup table.report caption img{max-width:60%!important;height:auto!important}',
    '#body_lineup table.report select{max-width:100%}',
    '#body_lineup{padding-bottom:72px}',
    '#dmdl-lu-dock{position:fixed;left:0;right:0;bottom:0;z-index:60;display:flex;align-items:center;justify-content:space-between;gap:10px;background:' + P.panel + ';border-top:2px solid ' + P.red + ';padding:10px 12px;font-family:Oswald,sans-serif}',
    '#dmdl-lu-dock .pill{display:inline-block;border-radius:20px;padding:6px 12px;font-size:12px;font-weight:600;letter-spacing:.04em;border:1px solid ' + P.okLine + ';background:' + P.okBg + ';color:' + P.ok + ';min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#dmdl-lu-dock .pill.bad{border-color:' + P.amber + ';background:#2a1d08;color:' + P.amber + '}',
    '#dmdl-lu-dock button{flex:none;border:1px solid ' + P.red + ';background:' + P.red + ';color:#fff;border-radius:8px;padding:10px 16px;font:600 14px Oswald,sans-serif;letter-spacing:.06em;text-transform:uppercase}}'
  ,'.dmdl-sw{margin-left:8px;border:1px solid #3a343b;background:#1b191c;color:' + P.silver + ';border-radius:5px;padding:1px 8px;font:600 11px/18px Oswald,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;vertical-align:middle}',
    '.dmdl-sw:hover{border-color:' + P.amber + ';color:' + P.amber + '}',
    '#dmdl-pk-bd{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center}',
    '#dmdl-pk{width:440px;max-width:94vw;max-height:80vh;display:flex;flex-direction:column;background:' + P.panel + ';border:1px solid ' + P.line + ';border-top:2px solid ' + P.red + ';border-radius:12px;font-family:Oswald,sans-serif;color:' + P.white + ';box-shadow:0 20px 60px rgba(0,0,0,.6)}',
    '#dmdl-pk .hd{padding:14px 16px 10px;border-bottom:1px solid ' + P.line + '}',
    '#dmdl-pk .hd small{display:block;font-size:11px;letter-spacing:.12em;color:#a9adb5;text-transform:uppercase}',
    '#dmdl-pk .hd b{font-size:18px;font-weight:600;letter-spacing:.03em}',
    '#dmdl-pk .ls{overflow:auto;padding:6px 8px}',
    '#dmdl-pk .it{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;text-align:left;background:transparent;border:0;border-bottom:1px solid #211e22;color:inherit;padding:8px;cursor:pointer;font-family:inherit}',
    '#dmdl-pk .it:hover{background:#1d1a1e}',
    '#dmdl-pk .it img.hs{width:40px;height:40px;border-radius:50%;border:2px solid ' + P.red + ';object-fit:cover;object-position:50% 12%;background:#e6e8ec;flex:none}',
    '#dmdl-pk .it .nm{flex:1;min-width:0;font-size:15px;font-weight:600;letter-spacing:.02em}',
    '#dmdl-pk .it .nm em{display:block;font-style:normal;font-weight:400;font-size:11px;color:#a9adb5;letter-spacing:.06em;text-transform:uppercase}',
    '#dmdl-pk .it .pj{text-align:right;font-size:16px;font-weight:600;color:' + P.amber + '}',
    '#dmdl-pk .it .pj em{display:block;font-style:normal;font-size:11px;font-weight:500;color:#a9adb5}',
    '#dmdl-pk .it .pj em.up{color:' + P.ok + '}',
    '#dmdl-pk .it .pj em.dn{color:#ff8a7a}',
    '#dmdl-pk .none{padding:18px 12px;color:#a9adb5;font-size:13px;text-align:center}',
    '#dmdl-pk .ft{padding:10px 16px;border-top:1px solid ' + P.line + ';text-align:right}',
    '#dmdl-pk .ft button{background:transparent;border:1px solid #3a343b;color:' + P.silver + ';border-radius:8px;padding:8px 16px;font:600 13px Oswald,sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}',
    '@media(max-width:600px){#dmdl-pk-bd{align-items:flex-end}#dmdl-pk{width:100%;max-width:100%;border-radius:16px 16px 0 0;max-height:78vh}}'
  ].join('\n');
  var st = document.createElement('style');
  st.id = 'dmdl-lineup-css';
  st.textContent = css;
  document.head.appendChild(st);

  // ---- read the page ----
  var header = null, total = 0, groups = [], cur = null;
  [].forEach.call(tbl.rows, function (tr) {
    var th = tr.querySelector('th');
    var cb = tr.querySelector('input[type=checkbox]');
    var t = th ? th.textContent.replace(/\s+/g, ' ').trim() : '';
    if (th && !header && /Player/i.test(tr.textContent) && /Proj/i.test(tr.textContent)) header = tr;
    var mt = t.match(/Select A Total Of (\d+) Starters/i);
    if (mt) total = parseInt(mt[1], 10);
    var mg = t.match(/^Select\s+(\d+)(?:-(\d+))?\s+([A-Z]{1,3}):/);
    if (mg) { cur = { min: +mg[1], max: mg[2] ? +mg[2] : +mg[1], pos: mg[3], rows: [] }; groups.push(cur); }
    else if (th && /Tie-Breaker/i.test(t)) cur = null;
    if (cb && cur) cur.rows.push({ tr: tr, cb: cb });
  });
  if (!groups.length) return;
  var projIdx = -1;
  if (header) [].forEach.call(header.cells, function (c, i) { if (/^Proj/i.test(c.textContent.trim())) projIdx = i; });

  // ---- decorate rows ----
  var DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function nowPT() { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })); }
  function kickoff(txt) {
    var m = txt.match(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\s+(\d{1,2}):(\d{2})\s*([ap])\.m\./i);
    if (!m) return null;
    var n = nowPT(), d = new Date(n.getTime());
    var h = (+m[2]) % 12 + (/p/i.test(m[4]) ? 12 : 0);
    d.setHours(h, +m[3], 0, 0);
    d.setDate(d.getDate() + ((DAYS[m[1]] - n.getDay() + 7) % 7));
    if (d < n) d.setDate(d.getDate() + 7);
    return { at: d, label: m[1] + ' ' + m[2] + ':' + m[3] + ' ' + m[4].toUpperCase() + 'M', ms: d - n };
  }
  function fmt(ms) {
    var m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60);
    return h > 0 ? h + 'h ' + ('0' + (m % 60)).slice(-2) + 'm' : m + 'm';
  }
  function logo(code) {
    code = (code || '').toLowerCase();
    if (LOGO_CODES.indexOf(' ' + code + ' ') < 0) return null;
    var s = document.createElement('span');
    s.className = 'dmdl-lu-tl';
    var i = new Image();
    i.alt = '';
    i.onerror = function () { s.style.display = 'none'; };
    i.src = LOGO_URL.replace('{code}', code);
    s.appendChild(i);
    return s;
  }
  var kicks = [];
  groups.forEach(function (g) {
    g.rows.forEach(function (r) {
      var tds = r.tr.querySelectorAll('td');
      var pa = r.tr.querySelector('a[class*="position_"]');
      var locked = !!(tds[0] && /\*/.test(tds[0].textContent));
      r.locked = locked;
      if (locked) r.tr.classList.add('dmdl-locked');
      // team logo before the name link
      if (pa) {
        var tm = pa.textContent.match(/\s([A-Z]{2,3})\s+(?:QB|RB|WR|TE|PK|PN|DT|DE|LB|CB|S|Def|DEF)\b/);
        var l = tm && logo(tm[1]);
        if (l) pa.parentNode.insertBefore(l, pa);
      }
      // opponent logo and kickoff chip in the opponent cell
      var oc = tds[1];
      if (oc && !oc.querySelector('.dmdl-lu-op')) {
        var txt = oc.textContent;
        var mo = txt.match(/^\s*(@|vs)\s*([A-Z]{2,3})/);
        var k = kickoff(txt);
        if (k) kicks.push(k);
        if (mo) {
          var ol = logo(mo[2]);
          if (ol) {
            var w = document.createElement('span');
            w.className = 'dmdl-lu-op';
            w.appendChild(ol);
            oc.insertBefore(w, oc.firstChild);
            ol.style.margin = '0';
          }
        }
        var chip = null;
        if (locked) chip = ['lock', 'LOCKED'];
        else if (k && k.ms < 24 * 3600000) chip = ['soon', 'in ' + fmt(k.ms)];
        if (chip) {
          var c = document.createElement('span');
          c.className = 'dmdl-lu-ch ' + chip[0];
          c.textContent = chip[1];
          oc.appendChild(c);
        }
      }
      r.tr.classList.toggle('dmdl-on', r.cb.checked);
    });
  });

  // phone: hide the group-label column only on header and player rows (the tie-breaker and message rows keep their labels)
  [].forEach.call(tbl.rows, function (tr) { if ((tr === header || tr.querySelector('input[type=checkbox]')) && tr.cells[0]) tr.cells[0].classList.add('dmdl-hc'); });

  // ---- sticky status bar ----
  var bar = document.createElement('div');
  bar.id = 'dmdl-lu-bar';
  bar.innerHTML = '<span class="pill" id="dmdl-lu-pill"></span><span class="cnt" id="dmdl-lu-cnt"></span><span class="nl" id="dmdl-lu-next"></span><span class="nl" id="dmdl-lu-proj"></span><button type="button" id="dmdl-lu-copy" class="alt">Copy last week</button><button type="button" id="dmdl-lu-fix" class="alt">Fix lineup</button><button type="button" id="dmdl-lu-go">Submit lineup</button>';
  tbl.parentNode.insertBefore(bar, tbl);
  var dock = document.createElement('div');
  dock.id = 'dmdl-lu-dock';
  dock.innerHTML = '<span class="pill" id="dmdl-lu-dpill"></span><button type="button" id="dmdl-lu-dgo">Submit</button>';
  document.body.appendChild(dock);

  function update() {
    var picked = 0, proj = 0, bad = [], cnt = '';
    groups.forEach(function (g) {
      var n = 0;
      g.rows.forEach(function (r) {
        r.tr.classList.toggle('dmdl-on', r.cb.checked);
        if (r.cb.checked) {
          n++;
          if (projIdx > -1 && r.tr.cells[projIdx]) { var v = parseFloat(r.tr.cells[projIdx].textContent); if (!isNaN(v)) proj += v; }
        }
      });
      picked += n;
      var ok = n >= g.min && n <= g.max;
      if (!ok) bad.push(n < g.min ? 'pick ' + (g.min - n) + ' more ' + g.pos : 'too many ' + g.pos + ' (max ' + g.max + ')');
      cnt += '<span class="' + (ok ? '' : 'bad') + '">' + g.pos + ' <b>' + n + '/' + (g.min === g.max ? g.min : g.min + '-' + g.max) + '</b></span>';
    });
    var pill = document.getElementById('dmdl-lu-pill');
    var good;
    if (total && picked !== total) bad.unshift(picked < total ? 'pick ' + (total - picked) + ' more starter' + (total - picked > 1 ? 's' : '') : 'too many starters');
    good = !bad.length;
    pill.className = 'pill' + (good ? '' : ' bad');
    pill.textContent = good ? '\u2713 ' + picked + (total ? ' of ' + total : '') + ' starters \u00b7 lineup OK' : picked + (total ? ' of ' + total : '') + ' starters \u00b7 ' + bad[0];
    var dp = document.getElementById('dmdl-lu-dpill');
    if (dp) { dp.className = pill.className; dp.textContent = pill.textContent; }
    document.getElementById('dmdl-lu-cnt').innerHTML = cnt;
    document.getElementById('dmdl-lu-proj').innerHTML = 'Projected<b>' + proj.toFixed(2) + '</b>';
  }
  function nextLock() {
    var n = nowPT(), best = null;
    kicks.forEach(function (k) { if (k.at > n && (!best || k.at < best.at)) best = k; });
    var el = document.getElementById('dmdl-lu-next');
    el.innerHTML = best ? 'Next kickoff &middot; ' + best.label + '<b>in ' + fmt(best.at - n) + '</b>' : '';
  }
  groups.forEach(function (g) { g.rows.forEach(function (r) { r.cb.addEventListener('change', update); }); });
  document.getElementById('dmdl-lu-go').addEventListener('click', function () {
    var real = document.querySelector('#body_lineup input[type=submit]');
    if (real) real.click();
  });

  // ---- tap to swap (picks only from eligible players in the same position group; it just ticks MFL's own checkboxes) ----
  var injIdx = -1;
  if (header) [].forEach.call(header.cells, function (c, i) { if (/^Inj/i.test(c.textContent.trim())) injIdx = i; });
  function info(r) {
    var pa = r.tr.querySelector('a[class*="position_"]'), tds = r.tr.querySelectorAll('td');
    var nm = pa ? pa.textContent.replace(/\*/g, '').trim() : 'Player';
    var m = nm.match(/^(.*?)\s+([A-Z]{2,3})\s+([A-Z]{1,3})$/);
    var hs = r.tr.querySelector('img.dmdl-hs'), op = tds[1] ? tds[1].textContent.replace(/\s+/g, ' ').replace(/\(.*?\)/g, '').replace(/LOCKED|in\s+\d+h?\s*\d*m?/g, '').trim() : '';
    var p = projIdx > -1 && r.tr.cells[projIdx] ? parseFloat(r.tr.cells[projIdx].textContent) : NaN;
    var inj = injIdx > -1 && r.tr.cells[injIdx] ? r.tr.cells[injIdx].textContent.trim() : '';
    return { name: m ? m[1] : nm, team: m ? m[2] : '', pos: m ? m[3] : '', img: hs ? hs.src : '', opp: op, proj: isNaN(p) ? null : p, inj: inj };
  }
  function closePicker() { var b = document.getElementById('dmdl-pk-bd'); if (b) b.parentNode.removeChild(b); document.removeEventListener('keydown', onKey); }
  function onKey(e) { if (e.key === 'Escape') closePicker(); }
  function openPicker(title, sub, options, onPick) {
    closePicker();
    var bd = document.createElement('div');
    bd.id = 'dmdl-pk-bd';
    var h = '<div id="dmdl-pk" role="dialog" aria-modal="true"><div class="hd"><small>' + sub + '</small><b>' + title + '</b></div><div class="ls">';
    if (!options.length) h += '<div class="none">No eligible players for this slot.</div>';
    options.forEach(function (o, i) {
      var d = o.delta, dc = d === null ? '' : (d >= 0 ? 'up' : 'dn');
      h += '<button type="button" class="it" data-i="' + i + '">' + (o.i.img ? '<img class="hs" alt="" src="' + o.i.img + '">' : '') +
        '<span class="nm">' + o.i.name.replace(/</g, '') + '<em>' + o.i.team + ' ' + o.i.pos + (o.i.inj ? ' \u00b7 ' + o.i.inj : '') + ' \u00b7 ' + o.i.opp.replace(/</g, '') + '</em></span>' +
        '<span class="pj">' + (o.i.proj === null ? '-' : o.i.proj.toFixed(2)) + (d === null ? '' : '<em class="' + dc + '">' + (d >= 0 ? '+' : '') + d.toFixed(2) + '</em>') + '</span></button>';
    });
    h += '</div><div class="ft"><button type="button" id="dmdl-pk-x">Cancel</button></div></div>';
    bd.innerHTML = h;
    bd.addEventListener('click', function (e) {
      if (e.target === bd || e.target.id === 'dmdl-pk-x') { closePicker(); return; }
      var it = e.target.closest ? e.target.closest('.it') : null;
      if (it) { var o = options[+it.getAttribute('data-i')]; closePicker(); onPick(o); }
    });
    document.body.appendChild(bd);
    document.addEventListener('keydown', onKey);
  }
  function setBox(r, on) { if (r.cb.checked !== on) r.cb.click(); }
  function ok(r) { return !r.locked && !r.cb.disabled; }
  function openSwap(g, r) {
    var cur = info(r);
    var opts = g.rows.filter(function (x) { return !x.cb.checked && ok(x); }).map(function (x) { var i = info(x); return { r: x, i: i, delta: i.proj !== null && cur.proj !== null ? i.proj - cur.proj : null }; });
    opts.sort(function (a, b) { return (b.i.proj || 0) - (a.i.proj || 0); });
    openPicker(cur.name, 'Replace starter \u00b7 ' + g.pos + (cur.proj !== null ? ' \u00b7 proj ' + cur.proj.toFixed(2) : ''), opts, function (o) { setBox(r, false); setBox(o.r, true); update(); });
  }
  function openStart(g, r) {
    var cur = info(r), n = g.rows.filter(function (x) { return x.cb.checked; }).length;
    if (n < g.max) { setBox(r, true); update(); return; }
    var opts = g.rows.filter(function (x) { return x.cb.checked && ok(x); }).map(function (x) { var i = info(x); return { r: x, i: i, delta: i.proj !== null && cur.proj !== null ? cur.proj - i.proj : null }; });
    opts.sort(function (a, b) { return (a.i.proj || 0) - (b.i.proj || 0); });
    openPicker(cur.name, 'Start ' + g.pos + ' \u00b7 pick who sits' + (cur.proj !== null ? ' \u00b7 proj ' + cur.proj.toFixed(2) : ''), opts, function (o) { setBox(o.r, false); setBox(r, true); update(); });
  }
  groups.forEach(function (g) {
    g.rows.forEach(function (r) {
      if (r.locked || r.cb.disabled) return;
      var pa = r.tr.querySelector('a[class*="position_"]');
      if (!pa || r.tr.querySelector('.dmdl-sw')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dmdl-sw';
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (r.cb.checked) openSwap(g, r); else openStart(g, r); });
      function lab() { b.textContent = r.cb.checked ? 'Swap' : 'Start'; }
      lab();
      r.cb.addEventListener('change', lab);
      pa.parentNode.insertBefore(b, pa.nextSibling);
    });
  });

  // ---- Fix lineup: bench Out / IR / Suspended / bye starters, fill from the best eligible bench player, show a diff first ----
  var byeIdx = -1, week = 0;
  if (header) [].forEach.call(header.cells, function (c, i) { if (/^Bye/i.test(c.textContent.trim())) byeIdx = i; });
  var wm = document.body.textContent.match(/Lineup\s+for\s+Week\s+(\d+)/i);
  if (wm) week = +wm[1];
  function problem(r) {
    var inj = injIdx > -1 && r.tr.cells[injIdx] ? r.tr.cells[injIdx].textContent.trim() : '';
    var bye = byeIdx > -1 && r.tr.cells[byeIdx] ? parseInt(r.tr.cells[byeIdx].textContent, 10) : NaN;
    if (week && bye === week) return 'Bye week';
    if (/^(O|OUT|IR|SUS)$/i.test(inj)) return inj.toUpperCase() === 'IR' ? 'IR' : (/SUS/i.test(inj) ? 'Suspended' : 'Out');
    return '';
  }
  function projOf(r) { var v = projIdx > -1 && r.tr.cells[projIdx] ? parseFloat(r.tr.cells[projIdx].textContent) : NaN; return isNaN(v) ? 0 : v; }
  function planFix() {
    var changes = [], notes = [], used = [], state = new Map();
    groups.forEach(function (g) { g.rows.forEach(function (r) { state.set(r, r.cb.checked); }); });
    function best(g) {
      var c = g.rows.filter(function (x) { return !state.get(x) && ok(x) && !problem(x) && used.indexOf(x) < 0; });
      c.sort(function (a, b) { return projOf(b) - projOf(a); });
      return c[0] || null;
    }
    groups.forEach(function (g) {
      g.rows.forEach(function (r) {
        if (!state.get(r)) return;
        var why = problem(r);
        if (!why) return;
        if (!ok(r)) { notes.push(info(r).name + ' is ' + why.toLowerCase() + ' but locked, so it cannot be changed.'); return; }
        var rep = best(g);
        if (!rep) { notes.push('No eligible ' + g.pos + ' to replace ' + info(r).name + ' (' + why.toLowerCase() + ').'); return; }
        state.set(r, false); state.set(rep, true); used.push(rep);
        changes.push({ out: r, inn: rep, why: why });
      });
    });
    function counts() { var n = 0, per = groups.map(function (g) { var k = g.rows.filter(function (x) { return state.get(x); }).length; n += k; return k; }); return { n: n, per: per }; }
    var guard = 30;
    while (total && guard--) {
      var c = counts();
      if (c.n >= total) break;
      var pick = null, pg = null;
      groups.forEach(function (g, gi) {
        var need = c.per[gi] < g.min, room = c.per[gi] < g.max;
        if (!room) return;
        var cand = best(g);
        if (!cand) return;
        var score = (need ? 1000 : 0) + projOf(cand);
        if (!pick || score > pick.score) { pick = { cand: cand, score: score }; pg = g; }
      });
      if (!pick) { notes.push('Could not fill every starter slot with an eligible player.'); break; }
      state.set(pick.cand, true); used.push(pick.cand);
      changes.push({ out: null, inn: pick.cand, why: 'Open slot' });
    }
    return { changes: changes, notes: notes };
  }
  function showFix(plan, label) {
    plan = plan && plan.changes ? plan : planFix();
    label = label || 'Fix lineup';
    closePicker();
    var bd = document.createElement('div');
    bd.id = 'dmdl-pk-bd';
    var h = '<div id="dmdl-pk" role="dialog" aria-modal="true"><div class="hd"><small>' + label + '</small><b>' + (plan.changes.length ? plan.changes.length + ' change' + (plan.changes.length > 1 ? 's' : '') + ' to review' : 'Nothing to fix') + '</b></div><div class="ls">';
    plan.changes.forEach(function (c) {
      var a = c.out ? info(c.out) : null, b = c.inn ? info(c.inn) : null;
      h += '<div class="fx"><span class="o">' + (a ? a.name.replace(/</g, '') + '<em>' + c.why + ' \u00b7 ' + a.team + ' ' + a.pos + '</em>' : 'Empty slot<em>Open</em>') + '</span><span class="ar">\u2192</span><span class="n">' + (b ? b.name.replace(/</g, '') + '<em>' + b.team + ' ' + b.pos + (b.proj !== null ? ' \u00b7 proj ' + b.proj.toFixed(2) : '') + '</em>' : 'Bench<em>Open slot</em>') + '</span></div>';
    });
    if (!plan.changes.length) h += '<div class="none">' + (label === 'Fix lineup' ? 'No Out, IR, suspended or bye starters. Your lineup looks fine.' : 'This lineup already matches last week.') + '</div>';
    plan.notes.forEach(function (n) { h += '<div class="nt">' + n.replace(/</g, '') + '</div>'; });
    h += '<div class="nt">' + (label === 'Fix lineup' ? 'Questionable and doubtful players are not moved. ' : '') + 'Nothing is saved until you press Submit lineup.</div></div><div class="ft"><button type="button" id="dmdl-pk-x">Cancel</button>' + (plan.changes.length ? '<button type="button" class="go" id="dmdl-pk-ok">Apply</button>' : '') + '</div></div>';
    bd.innerHTML = h;
    bd.addEventListener('click', function (e) {
      if (e.target === bd || e.target.id === 'dmdl-pk-x') { closePicker(); return; }
      if (e.target.id === 'dmdl-pk-ok') {
        plan.changes.forEach(function (c) { if (c.out) setBox(c.out, false); if (c.inn) setBox(c.inn, true); });
        closePicker();
        update();
      }
    });
    document.body.appendChild(bd);
    document.addEventListener('keydown', onKey);
  }
  document.getElementById('dmdl-lu-fix').addEventListener('click', function () { showFix(); });

  // ---- Copy last week: the page prints last week's starters in bold ----
  function isBold(r) {
    var a = r.tr.querySelector('a[class*="position_"]');
    if (!a) return false;
    var w = getComputedStyle(a).fontWeight;
    return w === 'bold' || parseInt(w, 10) >= 600 || !!a.closest('b,strong');
  }
  function planCopy() {
    var changes = [], notes = [], offs = [], ons = [];
    groups.forEach(function (g) {
      g.rows.forEach(function (r) {
        var want = isBold(r);
        if (want && !r.cb.checked) { if (ok(r)) ons.push({ g: g, r: r }); else notes.push(info(r).name + ' started last week but is locked now.'); }
        if (!want && r.cb.checked) { if (ok(r)) offs.push({ g: g, r: r }); else notes.push(info(r).name + ' is locked as a starter, so he stays.'); }
      });
    });
    var picked = 0;
    groups.forEach(function (g) { g.rows.forEach(function (r) { if (r.cb.checked) picked++; }); });
    ons.forEach(function (o) {
      var i = offs.findIndex(function (x) { return x.g === o.g; });
      if (i > -1) { changes.push({ out: offs[i].r, inn: o.r, why: 'Not a starter last week' }); offs.splice(i, 1); return; }
      var n = o.g.rows.filter(function (x) { return x.cb.checked; }).length;
      if (total && picked < total && n < o.g.max) { picked++; changes.push({ out: null, inn: o.r, why: 'Started last week' }); }
      else notes.push(info(o.r).name + ' started last week, but there is no open spot for him.');
    });
    offs.forEach(function (x) { notes.push(info(x.r).name + ' was benched last week, but no one else is available to take his spot, so he stays.'); });
    return { changes: changes, notes: notes };
  }
  document.getElementById('dmdl-lu-copy').addEventListener('click', function () {
    var n = 0;
    groups.forEach(function (g) { g.rows.forEach(function (r) { if (isBold(r)) n++; }); });
    if (!n) { showFix({ changes: [], notes: ['No bold starters found on this page, so there is nothing to copy.'] }, 'Copy last week'); return; }
    showFix(planCopy(), 'Copy last week');
  });

  // ---- tie-breaker note in the bar ----
  var tbSel = document.querySelector('select[name^="TIEBREAKER"]');
  if (tbSel) {
    var tbn = (tbSel.options[tbSel.selectedIndex] || {}).text || '';
    var tbLocked = false;
    groups.forEach(function (g) { g.rows.forEach(function (r) { var pa = r.tr.querySelector('a[class*="position_"]'); if (pa && r.locked && tbn && pa.textContent.replace(/\*/g, '').trim() === tbn.trim()) tbLocked = true; }); });
    var tbc = document.createElement('div');
    tbc.className = 'tbc';
    function tbUpdate() {
      var t = (tbSel.options[tbSel.selectedIndex] || {}).text || '';
      var lk = false;
      groups.forEach(function (g) { g.rows.forEach(function (r) { var pa = r.tr.querySelector('a[class*="position_"]'); if (pa && r.locked && pa.textContent.replace(/\*/g, '').trim() === t.trim()) lk = true; }); });
      tbc.innerHTML = 'Tie-breaker <b>' + t.replace(/</g, '') + '</b>' + (lk ? ' \u00b7 game already played, MFL allows it' : '');
    }
    tbSel.addEventListener('change', tbUpdate);
    tbUpdate();
    bar.appendChild(tbc);
  }

  document.getElementById('dmdl-lu-dgo').addEventListener('click', function () { document.getElementById('dmdl-lu-go').click(); });
  update();
  nextLock();
  setInterval(nextLock, 30000);
})();
