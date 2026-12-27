/* DMDL history calc: pure functions over the game list from dmdl_history_core.js.
   No page access, no drawing. Each function takes data.games (and data for names) and returns plain objects,
   so the same code can be tested in node and used by the records tab.
   A game looks like { y, w, post, bracket, a:{f,o,s,r,opt}, b:{f,o,s,r,opt} } where o is the owner key,
   s the score, r the result for that side (W, L, T, or '' if not played yet). */
(function () {
  'use strict';

  // Which games count. kind: 'all' | 'reg' | 'post' (Diablo Bowl bracket) | 'suck' (Suckoffs bracket).
  // 'post' = games inside the Diablo Bowl bracket and its 3rd place game; 'suck' = the Suckoffs bracket and its 3rd place game. 'all' = regular season plus every bracket game.
  // opts.postBracketOnly=false would count every post-regular-season week instead.
  function keep(g, kind, opts) {
    if (g.a.r === '' || g.b.r === '') return false;                 // not played yet
    if (g.a.s === 0 && g.b.s === 0 && g.a.r === 'T') return false;  // MFL shows an unplayed game as a 0-0 tie
    if (kind === 'reg') return !g.post;
    if (kind === 'post') return (opts && opts.postBracketOnly === false) ? g.post : (!!g.bracket && g.bc !== 'suck');   // the Diablo Bowl bracket and its 3rd place game
    if (kind === 'suck') return !!g.bracket && g.bc === 'suck';                                                    // the Suckoffs bracket and its 3rd place game
    return true;
  }
  function sides(g) { return [[g.a, g.b], [g.b, g.a]]; }

  // Overall record by owner, with a per-season breakdown.
  // A week can have two games per team (a double matchup week). Every game counts for the record,
  // but the team's score for that week counts once toward points totals.
  function overall(games, kind, opts) {
    var by = {}, seen = {};
    games.forEach(function (g) {
      if (!keep(g, kind, opts)) return;
      sides(g).forEach(function (p) {
        var me = p[0], op = p[1];
        var o = by[me.o] || (by[me.o] = { owner: me.o, w: 0, l: 0, t: 0, gp: 0, pf: 0, pa: 0, seasons: {} });
        var s = o.seasons[g.y] || (o.seasons[g.y] = { w: 0, l: 0, t: 0, pf: 0, pa: 0 });
        var k = me.r === 'W' ? 'w' : me.r === 'L' ? 'l' : 't';
        o[k]++; s[k]++; o.gp++; o.pa += op.s; s.pa += op.s;
        var sk = g.y + '|' + g.w + '|' + me.f;
        if (!seen[sk]) { seen[sk] = 1; o.pf += me.s; s.pf += me.s; }
      });
    });
    return Object.keys(by).map(function (k) {
      var o = by[k]; o.pct = o.gp ? (o.w + o.t / 2) / o.gp : 0; return o;
    }).sort(function (a, b) { return b.pct - a.pct || b.w - a.w; });
  }

  // Series (head to head): result[owner][opponent] = { w, l, t, pf, pa }
  function series(games, kind, opts) {
    var m = {};
    games.forEach(function (g) {
      if (!keep(g, kind, opts)) return;
      sides(g).forEach(function (p) {
        var me = p[0], op = p[1];
        var row = m[me.o] || (m[me.o] = {});
        var c = row[op.o] || (row[op.o] = { w: 0, l: 0, t: 0, pf: 0, pa: 0 });
        c[me.r === 'W' ? 'w' : me.r === 'L' ? 'l' : 't']++; c.pf += me.s; c.pa += op.s;
      });
    });
    return m;
  }

  // Streaks run across seasons: every game an owner played, in order, 2014 to now. A tie ends both kinds of streak.
  // Returns { winning: [...], losing: [...] } sorted longest first. Each: { owner, len, from:{y,w}, to:{y,w}, active }
  function streaks(games, kind, opts) {
    var per = {};
    games.forEach(function (g) {
      if (!keep(g, kind, opts)) return;
      sides(g).forEach(function (p) { (per[p[0].o] || (per[p[0].o] = [])).push({ y: g.y, w: g.w, r: p[0].r }); });
    });
    var win = [], lose = [];
    Object.keys(per).forEach(function (o) {
      var list = per[o].sort(function (a, b) { return a.y - b.y || a.w - b.w; });
      var cur = null;
      function close(active) {
        if (!cur) return;
        (cur.r === 'W' ? win : lose).push({ owner: o, len: cur.len, from: cur.from, to: cur.to, active: !!active });
        cur = null;
      }
      list.forEach(function (x, i) {
        if (x.r !== 'W' && x.r !== 'L') { close(false); return; }
        if (cur && cur.r === x.r) { cur.len++; cur.to = { y: x.y, w: x.w }; }
        else { close(false); cur = { r: x.r, len: 1, from: { y: x.y, w: x.w }, to: { y: x.y, w: x.w } }; }
      });
      close(true);   // the run still open at the end of the list is the active streak
    });
    function sortF(a, b) { return b.len - a.len || (a.from.y - b.from.y) || (a.from.w - b.from.w); }
    return { winning: win.sort(sortF), losing: lose.sort(sortF) };
  }

  // Single week team scores (one row per team per game), most or fewest.
  function weekScores(games, kind, opts) {
    var rows = [], seen = {};
    games.forEach(function (g) {
      if (!keep(g, kind, opts)) return;
      sides(g).forEach(function (p) {
        var sk = g.y + '|' + g.w + '|' + p[0].f;
        if (seen[sk]) return;                       // double matchup week: the score counts once
        seen[sk] = 1;
        rows.push({ owner: p[0].o, y: g.y, w: g.w, pts: p[0].s, vs: p[1].o, r: p[0].r });
      });
    });
    return rows;
  }

  // Season totals per owner and year
  function seasonTotals(games, kind, opts) {
    var by = {}, seen = {};
    games.forEach(function (g) {
      if (!keep(g, kind, opts)) return;
      sides(g).forEach(function (p) {
        var sk = g.y + '|' + g.w + '|' + p[0].f;
        if (seen[sk]) return; seen[sk] = 1;
        var k = p[0].o + '|' + g.y;
        var r = by[k] || (by[k] = { owner: p[0].o, y: g.y, pts: 0, gp: 0 });
        r.pts += p[0].s; r.gp++;
      });
    });
    return Object.keys(by).map(function (k) { by[k].pts = Math.round(by[k].pts * 100) / 100; return by[k]; });
  }

  // All seasons totals per owner
  function allSeasonTotals(games, kind, opts) {
    var by = {}, yrs = {}, seen = {};
    games.forEach(function (g) {
      if (!keep(g, kind, opts)) return;
      sides(g).forEach(function (p) {
        var sk = g.y + '|' + g.w + '|' + p[0].f;
        if (seen[sk]) return; seen[sk] = 1;
        var r = by[p[0].o] || (by[p[0].o] = { owner: p[0].o, pts: 0, gp: 0, seasons: 0 });
        r.pts += p[0].s; r.gp++;
        yrs[p[0].o + '|' + g.y] = 1;
      });
    });
    Object.keys(yrs).forEach(function (k) { by[k.split('|')[0]].seasons++; });
    return Object.keys(by).map(function (k) { by[k].pts = Math.round(by[k].pts * 100) / 100; by[k].avg = by[k].seasons ? by[k].pts / by[k].seasons : 0; return by[k]; });
  }

  // Game level: combined points and point difference
  function gameRows(games, kind, opts) {
    var rows = [];
    games.forEach(function (g) {
      if (!keep(g, kind, opts)) return;
      var hi = g.a.s >= g.b.s ? g.a : g.b, lo = hi === g.a ? g.b : g.a;
      rows.push({ y: g.y, w: g.w, combined: g.a.s + g.b.s, diff: Math.abs(g.a.s - g.b.s), winner: hi.o, winPts: hi.s, loser: lo.o, losePts: lo.s, tie: g.a.s === g.b.s });
    });
    return rows;
  }

  function top(rows, key, n, dir) {
    return rows.slice().sort(function (a, b) { return dir === 'asc' ? a[key] - b[key] : b[key] - a[key]; }).slice(0, n);
  }

  var api = { overall: overall, series: series, streaks: streaks, weekScores: weekScores, seasonTotals: seasonTotals,
              allSeasonTotals: allSeasonTotals, gameRows: gameRows, top: top, keep: keep };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.DMDLHistoryCalc = api;
})();
