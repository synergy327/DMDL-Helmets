/* DMDL Live Scoring add-ons, stages 1, 2 and 3 (our own file, hosted on GitHub Pages).
   Runs on the Live Scoring page only. It adds to MFL's own scoreboard instead of replacing it:
   - the leading score gets a bright number and a small amber marker, the trailing score is dimmed
     (matchup chips at the top)
   - player headshots in the lineup tables (MFL's own photo path, silhouette if none)
   - the signed-in owner's matchup moves to the front of the chip row and opens by itself once
   - quieter stat lines under each player, and the empty "- stats -" placeholder is hidden
   The scoreboard redraws itself during live games, so this re-checks after any change.
   - stage 3: MFL's win-percent bar restyled (red away, silver home), players-left dots under each
     record, and a points-by-position head-to-head block under the big score
   Styling that does not need script (cards, colors) lives in the skin, not here.
   Safe to load twice: it only runs once. If a page piece is missing it skips it quietly. */
(function () {
  if (window.__dmdlLiveScoring) return;
  window.__dmdlLiveScoring = true;

  var css = [
    '#body_ajax_ls .dm-lead{color:#f2f2f2 !important;font-weight:700 !important}',
    '#body_ajax_ls .dm-lead::before{content:"\\25C0";color:#f6a73c;font-size:9px;margin-right:5px;vertical-align:middle}',
    '#body_ajax_ls .dm-trail{color:#8a8d93 !important}',
    '#body_ajax_ls .dm-hs{box-sizing:border-box;float:left;width:38px;height:38px;border-radius:50%;border:2px solid #c8102e;margin:2px 9px 0 0;object-fit:cover;object-position:50% 12%;background:#f3e6d8}',
    '#body_ajax_ls #roster_home .dm-hs{border-color:#8a8d93}',
    '#body_ajax_ls div.ls_player_stats{font-size:11px !important;line-height:1.25 !important;color:#8a8d93 !important;letter-spacing:.2px}',
    '#body_ajax_ls div.ls_player_stats.dm-nostats{display:none !important}',
    '#body_ajax_ls #LS_AwayTeamPercent .wp_bar div,#body_ajax_ls #LS_HomeTeamPercent .wp_bar div{border-radius:3px;font-weight:700;letter-spacing:.5px;text-shadow:none !important;box-shadow:none !important}',
    '#body_ajax_ls #LS_AwayTeamPercent .wp_bar div{background:#c8102e !important;color:#fff !important}',
    '#body_ajax_ls #LS_HomeTeamPercent .wp_bar div{background:#c9ccd1 !important;color:#0b0a0b !important}',
    '#body_ajax_ls .dm-dots{display:block;margin-top:5px;font-size:0;line-height:0}',
    '#body_ajax_ls .dm-dots i{display:inline-block;width:9px;height:9px;border-radius:50%;margin:0 3px;border:2px solid #8a8d93;box-sizing:border-box}',
    '#body_ajax_ls .dm-dots i.d{background:#8a8d93}',
    '#body_ajax_ls .dm-dots i.l{background:#f6a73c;border-color:#f6a73c}',
    '#body_ajax_ls .dm-dots b{display:block;font:600 10px/1.4 Oswald,sans-serif;letter-spacing:1px;color:#8a8d93;text-transform:uppercase;margin-top:3px}',
    '#dm-pos{background:#141214;border:1px solid #2a282c;padding:8px 14px;font-family:Oswald,sans-serif;color:#e6e8ec}',
    '#dm-pos .t{position:relative;margin:0 0 6px;text-align:center;font:600 11px/22px Oswald,sans-serif;letter-spacing:2px;color:#8a8d93;text-transform:uppercase}',
    '#dm-pos .sw{position:absolute;right:0;top:0}',
    '#dm-pos .sw button{font:600 10px/1 Oswald,sans-serif;letter-spacing:1px;text-transform:uppercase;color:#8a8d93;background:#0b0a0b;border:1px solid #2a282c;padding:5px 9px;margin-left:-1px;cursor:pointer}',
    '#dm-pos .sw button.on{color:#f2f2f2;background:#c8102e;border-color:#c8102e}',
    '#dm-pos .pr{display:flex;align-items:center;height:20px}',
    '#dm-pos .pr span{width:56px;text-align:center;font-size:12px;letter-spacing:1px;color:#8a8d93}',
    '#dm-pos .pr .a,#dm-pos .pr .h{flex:1;display:flex;align-items:center;font-size:13px}',
    '#dm-pos .pr .a{justify-content:flex-end}',
    '#dm-pos .pr .a em,#dm-pos .pr .h em{font-style:normal;width:46px;text-align:center}',
    '#dm-pos .pr .a u,#dm-pos .pr .h u{display:block;height:9px;background:#c8102e;border-radius:2px;min-width:0;text-decoration:none}',
    '#dm-pos .pr .h u{background:#c9ccd1}',
    '#dm-pos .pr .w{color:#f2f2f2;font-weight:700}',
    '#dm-pos .lc{margin-top:8px;padding-top:6px;border-top:1px solid #2a282c;text-align:center;font:500 11px/1.4 Oswald,sans-serif;letter-spacing:1px;color:#8a8d93;text-transform:uppercase}',
    '#dm-pos .lc b{color:#f6a73c;font-weight:600}',
    '@keyframes dmflash{0%{background:rgba(246,167,60,.85);color:#0b0a0b}100%{background:rgba(246,167,60,0)}}',
    '#body_ajax_ls .dm-flash{animation:dmflash 2.4s ease-out 1;border-radius:3px}',
    '#body_ajax_ls tr.ls_has_ball td.ls_game_info{box-shadow:inset 3px 0 0 #f6a73c}',
    '#body_ajax_ls tr.ls_in_redzone td.ls_game_info{box-shadow:inset 3px 0 0 #ff3b30;background:rgba(200,16,46,.16)}',
    '#body_ajax_ls tr.ls_in_redzone td.ls_game_info div.ls_redzone::after{content:"RED ZONE";display:block;margin-top:2px;font:700 9px/1.2 Oswald,sans-serif;letter-spacing:1.5px;color:#ff3b30}',
    '#body_ajax_ls tr.ls_has_ball:not(.ls_in_redzone) td.ls_game_info div.ls_withposs::after{content:"BALL";display:block;margin-top:2px;font:700 9px/1.2 Oswald,sans-serif;letter-spacing:1.5px;color:#f6a73c}'
  ].join('\n');
  var st = document.createElement('style');
  st.id = 'dmdl-livescoring-css';
  st.textContent = css;
  document.head.appendChild(st);

  var SIL = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#2a1c16"/><circle cx="48" cy="38" r="17" fill="#b89f8a"/><path d="M14 96a34 30 0 0 1 68 0z" fill="#b89f8a"/></svg>');
  var timer = null;

  function num(td) {
    var v = parseFloat((td.textContent || '').replace(/[^0-9.\-]/g, ''));
    return isNaN(v) ? null : v;
  }

  // Matchup chips: two rows (away, home); the third cell of each row is the score.
  function chips() {
    var list = document.querySelectorAll('div.ls_other_game');
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!/^og_\d+$/.test(c.id) || !c.querySelector('[class*="ls_pace_box_"]')) continue;
      var rows = c.querySelectorAll('tr');
      if (rows.length !== 2) continue;
      var a = rows[0].cells[2], b = rows[1].cells[2];
      if (!a || !b) continue;
      var x = num(a), y = num(b);
      a.classList.remove('dm-lead', 'dm-trail');
      b.classList.remove('dm-lead', 'dm-trail');
      if (x === null || y === null || x === y) continue;
      a.classList.add(x > y ? 'dm-lead' : 'dm-trail');
      b.classList.add(y > x ? 'dm-lead' : 'dm-trail');
    }
  }

  // Headshots in the lineup tables (away and home).
  function photos() {
    var links = document.querySelectorAll('#roster_away tr.ls_starters td.td-first-type > a[href*="P="], #roster_home tr.ls_starters td.td-first-type > a[href*="P="], #roster_away tr.eventablerow td.td-first-type > a[href*="P="], #roster_home tr.eventablerow td.td-first-type > a[href*="P="]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var cell = a.parentNode;
      if (cell.querySelector('img.dm-hs')) continue;
      var m = a.href.match(/[?&]P=(\d+)/);
      if (!m) continue;
      var img = new Image();
      img.className = 'dm-hs';
      img.alt = '';
      img.onerror = function () { this.onerror = null; this.src = SIL; };
      img.src = '/player_photos_2014/' + m[1] + '_thumb.jpg';
      cell.insertBefore(img, cell.firstChild);
    }
  }

  // Stat lines: hide the empty placeholder MFL shows before a player has stats.
  function statlines() {
    var list = document.querySelectorAll('div.ls_player_stats');
    for (var i = 0; i < list.length; i++) {
      var empty = /^\s*-\s*stats\s*-\s*$/i.test(list[i].textContent || '');
      list[i].classList.toggle('dm-nostats', empty);
    }
  }

  // The signed-in owner's matchup goes first, and opens once after MFL draws its default one.
  // Skips quietly for a commissioner who is not acting as an owner (franchise id 0000).
  var opened = false;
  function mine() {
    var fid = window.franchise_id;
    if (!fid || !/^\d{4}$/.test(fid) || fid === '0000') return;
    var list = document.querySelectorAll('div.ls_other_game'), mineChip = null, first = null;
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!/^og_\d+$/.test(c.id)) continue;
      if (!first) first = c;
      if (!mineChip && c.querySelector('#ls_pace_box_' + fid + ', .ls_pace_box_' + fid)) mineChip = c;
    }
    if (!mineChip || !first) return;
    if (mineChip !== first && mineChip.parentNode === first.parentNode) first.parentNode.insertBefore(mineChip, first);
    if (!opened && document.querySelector('#roster_away tr.ls_starters')) {
      opened = true;
      mineChip.click();
    }
  }

  // ---- stage 3 ----
  var mode = 'starters'; // 'starters' | 'bench' | 'all' (points-by-position switch)
  function starterRows(sel, forceMode) {
    var m = forceMode || 'starters';
    var pick = m === 'all' ? 'tr.ls_starters, ' + sel + ' tr.ls_nonstarters' : (m === 'bench' ? 'tr.ls_nonstarters' : 'tr.ls_starters');
    var out = [], rows = document.querySelectorAll(sel + ' ' + pick);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], pts = r.querySelector('[class*="pfpts_"]');
      if (!pts || !r.cells[0] || /td-totals-row/.test(r.className)) continue;
      var cell = r.cells[0].cloneNode(true), junk = cell.querySelectorAll('div.ls_player_stats,img,a');
      for (var j = 0; j < junk.length; j++) junk[j].parentNode.removeChild(junk[j]);
      var m = (cell.textContent || '').match(/\b(QB|RB|WR|TE|PK|K|DEF|DL|LB|DB)\b/);
      var st = r.className.match(/ls_gameis_(\w+)/);
      var sv = st ? st[1] : (/\bls_gameinprogress\b/.test(r.className) ? 'prog' : '');
      out.push({ pos: m ? m[1] : '', pts: parseFloat(pts.textContent) || 0, state: sv });
    }
    return out;
  }

  function put(el, html) { if (el.getAttribute('data-h') !== html) { el.innerHTML = html; el.setAttribute('data-h', html); } }

  // Players-left dots under each team's record.
  function dots() {
    var sides = [['#roster_away', 'LS_AwayTeamRecord'], ['#roster_home', 'LS_HomeTeamRecord']];
    for (var i = 0; i < sides.length; i++) {
      var host = document.getElementById(sides[i][1]);
      var rows = starterRows(sides[i][0], 'starters');
      if (!host || !rows.length) continue;
      var box = host.querySelector('.dm-dots');
      if (!box) { box = document.createElement('span'); box.className = 'dm-dots'; host.appendChild(box); }
      var h = '', left = 0;
      for (var k = 0; k < rows.length; k++) {
        var s = rows[k].state, c = s === 'over' ? 'd' : (/live|play|prog|active/i.test(s) ? 'l' : '');
        if (s !== 'over') left++;
        h += '<i class="' + c + '"></i>';
      }
      put(box, h + '<b>' + left + ' to play</b>');
    }
  }

  // Points by position, head to head, under the big score.
  function posbars() {
    var top = document.getElementById('LS_TopTableHolder');
    var a = starterRows('#roster_away', mode), b = starterRows('#roster_home', mode);
    var box = document.getElementById('dm-pos');
    if (!top || !top.parentNode || top.parentNode.tagName !== 'TR' || !a.length || !b.length) { if (box) box.parentNode.style.display = 'none'; return; }
    if (!box) {
      var tr = document.createElement('tr'), td = document.createElement('td');
      td.id = 'dm-pos'; td.colSpan = (function (cs) { var n = 0; for (var q = 0; q < cs.length; q++) n += cs[q].colSpan || 1; return n || 2; })(top.parentNode.cells); tr.appendChild(td);
      top.parentNode.parentNode.insertBefore(tr, top.parentNode.nextSibling);
      box = td;
    }
    box.parentNode.style.display = '';
    if (!box.getAttribute('data-bound')) {
      box.setAttribute('data-bound', '1');
      box.addEventListener('click', function (ev) {
        var b = ev.target;
        if (b && b.getAttribute && b.getAttribute('data-m')) { mode = b.getAttribute('data-m'); posbars(); }
      });
    }
    var order = ['QB', 'RB', 'WR', 'TE', 'PK', 'K', 'DEF'], tot = {}, seen = {};
    function add(rows, side) {
      for (var i = 0; i < rows.length; i++) {
        var p = rows[i].pos === 'K' ? 'PK' : rows[i].pos;
        if (!p) continue;
        tot[p] = tot[p] || { a: 0, h: 0 };
        tot[p][side] += rows[i].pts;
        seen[p] = 1;
      }
    }
    add(a, 'a'); add(b, 'h');
    var mx = 1, keys = [];
    for (var i = 0; i < order.length; i++) if (seen[order[i]] && order[i] !== 'K') keys.push(order[i]);
    for (var j = 0; j < keys.length; j++) mx = Math.max(mx, tot[keys[j]].a, tot[keys[j]].h);
    var labels = { starters: 'Starters', bench: 'Bench', all: 'All' }, sw = '';
    for (var key in labels) sw += '<button type="button" data-m="' + key + '"' + (key === mode ? ' class="on"' : '') + '>' + labels[key] + '</button>';
    var h = '<div class="t">Points by position<span class="sw">' + sw + '</span></div>';
    for (var q = 0; q < keys.length; q++) {
      var t = tot[keys[q]], wa = Math.max(0, t.a) / mx * 100, wh = Math.max(0, t.h) / mx * 100;
      h += '<div class="pr"><div class="a"><em class="' + (t.a > t.h ? 'w' : '') + '">' + t.a.toFixed(1) + '</em><u style="width:' + wa.toFixed(1) + '%"></u></div><span>' + keys[q] + '</span><div class="h"><u style="width:' + wh.toFixed(1) + '%"></u><em class="' + (t.h > t.a ? 'w' : '') + '">' + t.h.toFixed(1) + '</em></div></div>';
    }
    if (lastChange) h += '<div class="lc">Last change <b>' + lastChange.who.replace(/</g, '') + ' ' + (lastChange.d >= 0 ? '+' : '') + lastChange.d.toFixed(2).replace(/0$/, '') + '</b> at ' + lastChange.at + '</div>';
    put(box, h);
  }

  // Amber flash on changed numbers, and a last-change line (kept in memory for this visit).
  var prev = {}, lastChange = null, primed = false;
  function clock() { var d = new Date(), h = d.getHours(), m = d.getMinutes(); return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function flash(el) { el.classList.remove('dm-flash'); void el.offsetWidth; el.classList.add('dm-flash'); }
  function track() {
    var sides = ['#roster_away', '#roster_home'], seen = 0;
    for (var i = 0; i < sides.length; i++) {
      var cells = document.querySelectorAll(sides[i] + ' tr [class*="pfpts_"]');
      for (var j = 0; j < cells.length; j++) {
        var el = cells[j], m = el.className.match(/pfpts_(\d+)/), row = el.closest('tr');
        if (!m || !row || /td-totals-row/.test(row.className)) continue;
        var key = sides[i] + m[1], v = parseFloat(el.textContent);
        if (isNaN(v)) continue;
        seen++;
        if (primed && prev[key] !== undefined && prev[key] !== v) {
          flash(el);
          var a = row.cells[0] && row.cells[0].querySelector('a'), d = v - prev[key];
          lastChange = { who: a ? a.textContent.trim() : 'Player', d: d, at: clock() };
        }
        prev[key] = v;
      }
    }
    if (seen) primed = true;
  }

  function run() {
    try { chips(); } catch (e) {}
    try { statlines(); } catch (e) {}
    try { mine(); } catch (e) {}
    try { track(); } catch (e) {}
    try { dots(); } catch (e) {}
    try { posbars(); } catch (e) {}
    try { photos(); } catch (e) {}
  }

  function queue() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; run(); }, 150);
  }

  function start() {
    if (!document.getElementById('body_ajax_ls')) return;
    run();
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
