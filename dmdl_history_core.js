/* DMDL history core: shared data layer for the Historical Records tab.
   Reads MFL's own exports for every past season (league IDs come from the league export's
   history list, so renamed or re-created leagues are handled), keeps only what the records need,
   caches finished seasons in the browser for good, and builds one list of games keyed by OWNER.
   Nothing here draws anything. Other scripts read window.DMDLHistory.
   Personal fields in the franchise export (phone, email, etc.) are never read into the data. */
(function () {
  'use strict';
  var ENABLED = true;
  if (!ENABLED || window.__dmdlHistoryCore) return;
  window.__dmdlHistoryCore = true;

  var VER = 'v1';
  var PACE_MS = 550;                 // gap between MFL calls (MFL answers 429 if hammered; it slows itself further after a 429)
  var CURRENT_TTL = 10 * 60 * 1000;  // current season is re-read after 10 minutes
  var OWNER_ALIASES = {};            // example: { 'mike roge': 'mike rogers' }  (fix typos in old owner names here)

  var path = location.pathname, search = location.search;
  var cy = +(path.match(/^\/(\d{4})\//) || [])[1] || new Date().getFullYear();
  var cl = window.DMDL_HISTORY_LEAGUE ||
    (search.match(/[?&]L=(\d+)/) || path.match(/\/home\/(\d+)/) || [])[1] || '';

  var state = { state: 'idle', done: 0, total: 0, msg: '' };
  var listeners = [];
  function note(msg) { state.msg = msg; listeners.forEach(function (f) { try { f(state); } catch (e) {} }); }

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var lastCall = 0;
  async function pace() { var w = PACE_MS - (Date.now() - lastCall); if (w > 0) await sleep(w); lastCall = Date.now(); }
  function arr(x) { return x == null ? [] : Array.isArray(x) ? x : [x]; }
  function num(x) { var n = parseFloat(x); return isNaN(n) ? 0 : n; }

  async function exp(year, L, type, extra) {
    var url = '/' + year + '/export?TYPE=' + type + '&L=' + L + (extra || '') + '&JSON=1';
    var lastErr = null;
    for (var t = 0; t < 8; t++) {
      await pace();
      try {
        var r = await fetch(url, { credentials: 'include' });
        if (r.status === 429) {
          PACE_MS = Math.min(PACE_MS + 150, 1500);   // MFL says slow down: stay slower for the rest of the run
          lastErr = new Error('HTTP 429');
          await sleep(3000 * (t + 1));
          continue;
        }
        if (!r.ok) throw new Error('HTTP ' + r.status);
        var j = await r.json();
        if (j && j.error) throw new Error('MFL: ' + (j.error.$t || j.error));
        return j;
      } catch (e) {
        lastErr = e;
        await sleep(800 * (t + 1));
      }
    }
    throw lastErr || new Error('MFL call failed');
  }

  function cacheKey(y, L) { return 'dmdl_hist_' + VER + '_' + y + '_' + L; }
  function readCache(y, L) {
    try {
      var c = JSON.parse(localStorage.getItem(cacheKey(y, L)) || 'null');
      if (!c) return null;
      if (y >= cy && Date.now() - c.t > CURRENT_TTL) return null;
      return c.s;
    } catch (e) { return null; }
  }
  function writeCache(y, L, s) {
    try { localStorage.setItem(cacheKey(y, L), JSON.stringify({ t: Date.now(), s: s })); } catch (e) {}
  }

  async function loadSeason(year, L) {
    var hit = readCache(year, L);
    if (hit) return hit;
    var lj = (await exp(year, L, 'league')).league;
    var fr = {};
    arr(lj.franchises && lj.franchises.franchise).forEach(function (f) {
      // only these fields are kept
      fr[f.id] = { id: f.id, team: f.name || '', owner: f.owner_name || '', icon: f.icon || '', logo: f.logo || '' };
    });
    var endWeek = parseInt(lj.endWeek, 10) || 17;
    var lastReg = parseInt(lj.lastRegularSeasonWeek, 10) || 14;
    var season = {
      year: year, league: L, name: lj.name || '', endWeek: endWeek, lastReg: lastReg,
      franchises: fr, games: [], byes: [], brackets: []
    };

    // weekly results (compact rows: week, a, aScore, aResult, aOpt, b, bScore, bResult, bOpt)
    for (var w = 1; w <= endWeek; w++) {
      var wr = (await exp(year, L, 'weeklyResults', '&W=' + w)).weeklyResults;
      var ms = arr(wr && wr.matchup);
      var played = false;
      ms.forEach(function (m) {
        var f = arr(m.franchise);
        if (f.some(function (x) { return x.result === 'W' || x.result === 'L' || x.result === 'T'; })) played = true;
        if (f.length === 2) {
          season.games.push([w, f[0].id, num(f[0].score), f[0].result || '', num(f[0].opt_pts),
                                f[1].id, num(f[1].score), f[1].result || '', num(f[1].opt_pts)]);
        } else if (f.length === 1) {
          season.byes.push([w, f[0].id, num(f[0].score)]);
        }
      });
      if (!played && year >= cy) break;   // current season: stop at the first unplayed week
    }

    // playoff brackets (who was in them, who won)
    try {
      var pb = (await exp(year, L, 'playoffBrackets')).playoffBrackets;
      var list = arr(pb && pb.playoffBracket);
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        var det = (await exp(year, L, 'playoffBracket', '&BRACKET_ID=' + b.id)).playoffBracket;
        var rounds = arr(det && det.playoffRound).map(function (rd) {
          return {
            w: parseInt(rd.week, 10),
            g: arr(rd.playoffGame).map(function (g) {
              var h = g.home || {}, a = g.away || {};
              return [h.franchise_id || '', num(h.points), a.franchise_id || '', num(a.points)];
            })
          };
        });
        season.brackets.push({ id: b.id, name: b.name || '', title: b.bracketWinnerTitle || '', teams: parseInt(b.teamsInvolved, 10) || 0, rounds: rounds });
      }
    } catch (e) { season.bracketError = String(e.message || e); }

    writeCache(year, L, season);
    return season;
  }

  function ownerKey(name) {
    var k = String(name || '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
    return OWNER_ALIASES[k] || k || 'unknown';
  }

  function build(seasons) {
    var data = { seasons: {}, years: [], owners: {}, games: [], errors: [] };
    seasons.forEach(function (s) {
      if (s.error) { data.errors.push(s.year + ': ' + s.error); return; }
      data.seasons[s.year] = s;
      data.years.push(s.year);
      Object.keys(s.franchises).forEach(function (id) {
        var f = s.franchises[id];
        f.ownerKey = ownerKey(f.owner);
        var o = data.owners[f.ownerKey] || (data.owners[f.ownerKey] = { key: f.ownerKey, display: f.owner, seasons: [] });
        o.display = f.owner || o.display;          // latest season wins (years are processed in order)
        o.seasons.push({ y: s.year, f: id, team: f.team, icon: f.icon, logo: f.logo });
      });
    });
    data.years.sort(function (a, b) { return a - b; });
    // owners are rebuilt in year order so "display" is the most recent name
    data.years.forEach(function (y) {
      var s = data.seasons[y];
      // which games sit inside a playoff bracket
      var inBracket = {};
      s.brackets.forEach(function (b) {
        b.rounds.forEach(function (rd) {
          rd.g.forEach(function (g) { inBracket[rd.w + '|' + g[0] + '|' + g[2]] = b.id; inBracket[rd.w + '|' + g[2] + '|' + g[0]] = b.id; });
        });
      });
      s.games.forEach(function (r) {
        var fa = s.franchises[r[1]] || {}, fb = s.franchises[r[5]] || {};
        var bid = inBracket[r[0] + '|' + r[1] + '|' + r[5]] || null;
        data.games.push({
          y: y, w: r[0], post: r[0] > s.lastReg, bracket: bid,
          a: { f: r[1], o: fa.ownerKey || 'unknown', s: r[2], r: r[3], opt: r[4] },
          b: { f: r[5], o: fb.ownerKey || 'unknown', s: r[6], r: r[7], opt: r[8] }
        });
      });
    });
    data.games.sort(function (x, y) { return x.y - y.y || x.w - y.w; });
    return data;
  }

  var pending = null;
  function load() {
    if (pending) return pending;
    pending = (async function () {
      if (!cl) throw new Error('No league id found on this page');
      state.state = 'loading'; state.done = 0; note('Finding past seasons');
      var cur = (await exp(cy, cl, 'league')).league;
      var hist = arr(cur.history && cur.history.league).map(function (h) {
        return { year: parseInt(h.year, 10), id: (String(h.url || '').match(/(\d+)\/?$/) || [])[1] };
      }).filter(function (h) { return h.year && h.id; });
      if (!hist.some(function (h) { return h.year === cy; })) hist.push({ year: cy, id: cl });
      hist.sort(function (a, b) { return a.year - b.year; });
      state.total = hist.length;
      var seasons = [];
      for (var i = 0; i < hist.length; i++) {
        note('Loading ' + hist[i].year);
        try { seasons.push(await loadSeason(hist[i].year, hist[i].id)); }
        catch (e) { seasons.push({ year: hist[i].year, error: String(e.message || e) }); }
        state.done = i + 1;
      }
      var data = build(seasons);
      api.data = data; state.state = 'ready'; note('Ready');
      return data;
    })();
    pending.catch(function () { state.state = 'error'; pending = null; });
    return pending;
  }

  function refresh(all) {
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf('dmdl_hist_' + VER + '_') !== 0) return;
        if (all || k.indexOf('_' + cy + '_') > 0) localStorage.removeItem(k);
      });
    } catch (e) {}
    pending = null; api.data = null;
    return load();
  }

  var api = window.DMDLHistory = {
    version: VER, state: state, data: null, load: load, refresh: refresh,
    onProgress: function (f) { listeners.push(f); },
    ownerKey: ownerKey
  };
})();
