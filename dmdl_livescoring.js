/* DMDL Live Scoring add-ons, stage 1 and 2 (our own file, hosted on GitHub Pages).
   Runs on the Live Scoring page only. It adds to MFL's own scoreboard instead of replacing it:
   - the leading score gets a bright number and a small amber marker, the trailing score is dimmed
     (matchup chips at the top)
   - player headshots in the lineup tables (MFL's own photo path, silhouette if none)
   - the signed-in owner's matchup moves to the front of the chip row and opens by itself once
   - quieter stat lines under each player, and the empty "- stats -" placeholder is hidden
   The scoreboard redraws itself during live games, so this re-checks after any change.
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
    '#body_ajax_ls div.ls_player_stats.dm-nostats{display:none !important}'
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

  function run() {
    try { chips(); } catch (e) {}
    try { statlines(); } catch (e) {}
    try { mine(); } catch (e) {}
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
