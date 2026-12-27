/* DMDL history core: shared data layer for the Historical Records tab.
   Reads MFL's own exports for every season (league IDs come from the league export's
   history list, so renamed or re-created leagues are handled), keeps only what the records need,
   and builds one list of games keyed by OWNER.
   Where seasons come from, in order: the browser cache, then our saved history file
   (window.DMDL_HISTORY_SNAPSHOT, a JSON file we own), then MFL live. MFL limits how fast
   we can ask, so a season pulled live is saved in pieces and the run pauses and resumes by itself.
   Nothing here draws anything. Other scripts read window.DMDLHistory.
   Personal fields in the franchise export (phone, email, etc.) are never read into the data. */
(function () {
  'use strict';
  var ENABLED = true;
  if (!ENABLED || window.__dmdlHistoryCore) return;
  window.__dmdlHistoryCore = true;

  var VER = 'v1';
  var PACE_MS = 800;                 // gap between MFL calls
  var PAUSE_MS = 5 * 60 * 1000;      // wait this long when MFL says slow down, then pick up where we stopped
  var CURRENT_TTL = 10 * 60 * 1000;  // the current season is re-read after 10 minutes
  // Owner name fixes: lowercase letters and spaces only. Left side is merged into the right side.
  var OWNER_ALIASES = {
    'jad keileh': 'george keileh',                          // Jad helped run George's team; the team is George's
    'ryan daddino and bobby jensen': 'ryan daddino'         // 2017 was Ryan's team; Bobby joined late (Mike, Dec 21)
  };

  var path = location.pathname, search = location.search;
  var cy = +(path.match(/^\/(\d{4})\//) || [])[1] || new Date().getFullYear();
  var cl = window.DMDL_HISTORY_LEAGUE ||
    (search.match(/[?&]L=(\d+)/) || path.match(/\/home\/(\d+)/) || [])[1] || '';

  var state = { state: 'idle', done: 0, total: 0, msg: '', pauses: 0 };
  var listeners = [];
  function note(msg) { state.msg = msg; listeners.forEach(function (f) { try { f(state); } catch (e) {} }); }

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var lastCall = 0;
  async function pace() { var w = PACE_MS - (Date.now() - lastCall); if (w > 0) await sleep(w); lastCall = Date.now(); }
  function arr(x) { return x == null ? [] : Array.isArray(x) ? x : [x]; }
  function num(x) { var n = parseFloat(x); return isNaN(n) ? 0 : n; }

  // One MFL call. A 429 (slow down) is retried twice after a short wait, then raised as RATE so the run can pause.
  async function exp(year, L, type, extra) {
    var url = '/' + year + '/export?TYPE=' + type + '&L=' + L + (extra || '') + '&JSON=1';
    var lastErr = null;
    for (var t = 0; t < 4; t++) {
      await pace();
      try {
        var r = await fetch(url, { credentials: 'include' });
        if (r.status === 429) {
          var e429 = new Error('MFL asked us to slow down (429)'); e429.rate = true; lastErr = e429;
          if (t < 2) { await sleep(20000); continue; }
          throw e429;
        }
        if (!r.ok) throw new Error('HTTP ' + r.status);
        var j = await r.json();
        if (j && j.error) throw new Error('MFL: ' + (j.error.$t || j.error));
        return j;
      } catch (e) {
        if (e.rate) throw e;
        lastErr = e;
        await sleep(800 * (t + 1));
      }
    }
    throw lastErr || new Error('MFL call failed');
  }

  function cacheKey(y, L) { return 'dmdl_hist_' + VER + '_' + y + '_' + L; }
  function readCache(y, L, part, stale) {
    try {
      var c = JSON.parse(localStorage.getItem(cacheKey(y, L) + (part ? '_part' : '')) || 'null');
      if (!c) return null;
      if (!part && !stale && y >= cy && Date.now() - c.t > CURRENT_TTL) return null;
      return c.s;
    } catch (e) { return null; }
  }
  function writeCache(y, L, s, part) {
    try { localStorage.setItem(cacheKey(y, L) + (part ? '_part' : ''), JSON.stringify({ t: Date.now(), s: s })); } catch (e) {}
  }
  function dropPart(y, L) { try { localStorage.removeItem(cacheKey(y, L) + '_part'); } catch (e) {} }

  // Pull one season from MFL. Progress is saved after every week, so a pause loses nothing.
  async function pullSeason(year, L) {
    var season = readCache(year, L, true);
    if (!season) {
      var lj = (await exp(year, L, 'league')).league;
      var fr = {};
      arr(lj.franchises && lj.franchises.franchise).forEach(function (f) {
        // only these fields are kept
        fr[f.id] = { id: f.id, team: f.name || '', owner: f.owner_name || '', icon: f.icon || '', logo: f.logo || '' };
      });
      season = {
        year: year, league: L, name: lj.name || '',
        endWeek: parseInt(lj.endWeek, 10) || 17, lastReg: parseInt(lj.lastRegularSeasonWeek, 10) || 14,
        franchises: fr, games: [], byes: [], brackets: [], nextWeek: 1, bracketsDone: false
      };
      writeCache(year, L, season, true);
    }

    // weekly results (compact rows: week, a, aScore, aResult, aOpt, b, bScore, bResult, bOpt)
    var stop = false;
    for (var w = season.nextWeek; w <= season.endWeek && !stop; w++) {
      var wr = (await exp(year, L, 'weeklyResults', '&W=' + w)).weeklyResults;
      var played = false, rows = [], byes = [];
      arr(wr && wr.matchup).forEach(function (m) {
        var f = arr(m.franchise);
        // MFL marks a game that has not been played yet as a 0-0 tie; that is not a real game
        if (f.length === 2 && num(f[0].score) === 0 && num(f[1].score) === 0 && f[0].result !== 'W' && f[0].result !== 'L') return;
        if (f.some(function (x) { return x.result === 'W' || x.result === 'L' || x.result === 'T'; })) played = true;
        if (f.length === 2) {
          rows.push([w, f[0].id, num(f[0].score), f[0].result || '', num(f[0].opt_pts),
                        f[1].id, num(f[1].score), f[1].result || '', num(f[1].opt_pts)]);
        } else if (f.length === 1) {
          byes.push([w, f[0].id, num(f[0].score)]);
        }
      });
      if (!played && year >= cy) { stop = true; break; }   // current season: stop at the first unplayed week
      season.games = season.games.concat(rows);
      season.byes = season.byes.concat(byes);
      season.nextWeek = w + 1;
      writeCache(year, L, season, true);
    }

    // playoff brackets (who was in them, who won)
    if (!season.bracketsDone) {
      var pb = (await exp(year, L, 'playoffBrackets')).playoffBrackets;
      var list = arr(pb && pb.playoffBracket);
      for (var i = season.brackets.length; i < list.length; i++) {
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
        writeCache(year, L, season, true);
      }
      season.bracketsDone = true;
    }

    delete season.nextWeek; delete season.bracketsDone;
    writeCache(year, L, season);
    dropPart(year, L);
    return season;
  }

  // Seasons we already saved in our own history file (optional)
  var snapshot = null;
  async function loadSnapshot() {
    var url = window.DMDL_HISTORY_SNAPSHOT;
    if (!url || snapshot) return snapshot;
    try {
      var r = await fetch(url, { cache: 'no-cache' });
      if (r.ok) snapshot = await r.json();
    } catch (e) {}
    return snapshot;
  }
  function fromSnapshot(year) {
    if (!snapshot || year >= cy) return null;      // the current season is always read live
    var s = (snapshot.seasons || []).filter(function (x) { return x.year === year; })[0];
    return s || null;
  }

  // Current season, incremental: keep every finished game, re-read only the weeks that are new or still in play.
  // A game in play shows up as provisional (flag in slot 9) with a win or loss worked out from the score so far.
  async function updateCurrent(year, L, s) {
    var pw = 0;
    s.games.forEach(function (r) { if (r[9] && (!pw || r[0] < pw)) pw = r[0]; });
    if (pw) s.games = s.games.filter(function (r) { return r[0] < pw; });   // re-read the week that was in play
    var last = 0;
    s.games.forEach(function (r) { if (r[0] > last) last = r[0]; });
    for (var w = last + 1; w <= s.endWeek; w++) {
      var wr = (await exp(year, L, 'weeklyResults', '&W=' + w)).weeklyResults;
      var rows = [], anyProv = false, any = false;
      arr(wr && wr.matchup).forEach(function (m) {
        var f = arr(m.franchise);
        if (f.length !== 2) return;
        var a = num(f[0].score), b = num(f[1].score);
        var fin = (f[0].result === 'W' || f[0].result === 'L' || f[0].result === 'T') && !(a === 0 && b === 0 && f[0].result === 'T');
        if (fin) { any = true; rows.push([w, f[0].id, a, f[0].result, num(f[0].opt_pts), f[1].id, b, f[1].result, num(f[1].opt_pts)]); }
        else if (a > 0 || b > 0) {
          any = true; anyProv = true;
          rows.push([w, f[0].id, a, a > b ? 'W' : a < b ? 'L' : 'T', num(f[0].opt_pts), f[1].id, b, b > a ? 'W' : b < a ? 'L' : 'T', num(f[1].opt_pts), 1]);
        }
      });
      if (!any) break;
      s.games = s.games.concat(rows);
      if (anyProv) break;
    }
    var maxW = 0; s.games.forEach(function (r) { if (r[0] > maxW) maxW = r[0]; });
    if (maxW > s.lastReg) {                      // playoffs started: read the brackets again
      var pb = (await exp(year, L, 'playoffBrackets')).playoffBrackets;
      var list = arr(pb && pb.playoffBracket), out = [];
      for (var i = 0; i < list.length; i++) {
        var b2 = list[i];
        var det = (await exp(year, L, 'playoffBracket', '&BRACKET_ID=' + b2.id)).playoffBracket;
        out.push({ id: b2.id, name: b2.name || '', title: b2.bracketWinnerTitle || '', teams: parseInt(b2.teamsInvolved, 10) || 0,
          rounds: arr(det && det.playoffRound).map(function (rd) {
            return { w: parseInt(rd.week, 10), g: arr(rd.playoffGame).map(function (g) { var h = g.home || {}, a2 = g.away || {}; return [h.franchise_id || '', num(h.points), a2.franchise_id || '', num(a2.points)]; }) };
          }) });
      }
      s.brackets = out;
    }
    writeCache(year, L, s);
    return s;
  }

  async function getSeason(year, L) {
    var c = readCache(year, L, false);
    if (c) return c;
    if (year >= cy) {                              // current season: bring the saved copy up to date instead of starting over
      var old = readCache(year, L, false, true);
      if (old) return updateCurrent(year, L, old);
    }
    var s = fromSnapshot(year);
    if (s) return s;
    return pullSeason(year, L);
  }

  function ownerKey(name) {
    var k = String(name || '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
    return OWNER_ALIASES[k] || k || 'unknown';
  }

  function build(seasons) {
    var data = { seasons: {}, years: [], owners: {}, games: [], errors: [] };
    seasons.forEach(function (s) {
      if (s.error) { data.errors.push(s.year + ': ' + s.error); return; }
      data.seasons[s.year] = s; data.years.push(s.year);
    });
    data.years.sort(function (a, b) { return a - b; });
    data.years.forEach(function (y) {
      var s = data.seasons[y];
      Object.keys(s.franchises).forEach(function (id) {
        var f = s.franchises[id];
        f.ownerKey = ownerKey(f.owner);
        var o = data.owners[f.ownerKey] || (data.owners[f.ownerKey] = { key: f.ownerKey, display: f.owner, seasons: [] });
        if (o.key === 'ryan daddino') o.display = 'Ryan Daddino'; else if (!OWNER_ALIASES[String(f.owner || '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim()]) o.display = f.owner || o.display;
        o.seasons.push({ y: y, f: id, team: f.team, icon: f.icon, logo: f.logo });
      });
      // which games sit inside a playoff bracket
      var inBracket = {};
      var bClass = {}, prevB = '';   // 'main' = the Diablo Bowl bracket and its 3rd place game, 'suck' = the Suckoffs and its 3rd place game
      s.brackets.forEach(function (b) {
        var t = (b.title || '') + ' ' + (b.name || '');
        if (/champion|diablo/i.test(t)) { bClass[b.id] = 'main'; prevB = 'main'; }
        else if (/queen|suckoff/i.test(t)) { bClass[b.id] = 'suck'; prevB = 'suck'; }
        else if (/3rd/i.test(t)) { bClass[b.id] = prevB === 'suck' ? 'suck' : 'main'; }   // a 3rd place game belongs to the bracket just before it
        b.rounds.forEach(function (rd) {
          rd.g.forEach(function (g) { inBracket[rd.w + '|' + g[0] + '|' + g[2]] = b.id; inBracket[rd.w + '|' + g[2] + '|' + g[0]] = b.id; });
        });
      });
      s.games.forEach(function (r) {
        var fa = s.franchises[r[1]] || {}, fb = s.franchises[r[5]] || {};
        data.games.push({
          y: y, w: r[0], prov: !!r[9], post: r[0] > s.lastReg, bracket: inBracket[r[0] + '|' + r[1] + '|' + r[5]] || null, bc: bClass[inBracket[r[0] + '|' + r[1] + '|' + r[5]]] || '',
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
      await loadSnapshot();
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
        var s = null;
        while (!s) {
          try { s = await getSeason(hist[i].year, hist[i].id); }
          catch (e) {
            if (e.rate) {            // MFL wants us to slow down: wait, then continue from the saved progress
              state.state = 'paused'; state.pauses++;
              note('Paused. MFL asked us to slow down, trying again in ' + Math.round(PAUSE_MS / 60000) + ' minutes (' + hist[i].year + ')');
              await sleep(PAUSE_MS);
              state.state = 'loading';
            } else { s = { year: hist[i].year, error: String(e.message || e) }; }
          }
        }
        seasons.push(s);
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

  // Everything cached in this browser, as one object (used to build our saved history file)
  function exportCache() {
    var out = { v: 1, built: new Date().toISOString(), seasons: [] };
    Object.keys(localStorage).forEach(function (k) {
      if (k.indexOf('dmdl_hist_' + VER + '_') !== 0 || /_part$/.test(k)) return;
      try { out.seasons.push(JSON.parse(localStorage.getItem(k)).s); } catch (e) {}
    });
    out.seasons.sort(function (a, b) { return a.year - b.year; });
    return out;
  }

  // Build the data from whatever is already saved in this browser, with no calls to MFL (for tests and offline looks)
  function cachedData() {
    var snap = exportCache();
    return build(snap.seasons);
  }

  // Live updates: while the page is open and visible, re-read only the current week. Fast (every minute) while games are in play, slow otherwise.
  var liveTimer = null, liveListeners = [];
  async function liveOnce() {
    if (!api.data || !cl || document.hidden) return false;
    var s = api.data.seasons[cy];
    if (!s) return false;
    var cp = JSON.parse(JSON.stringify(s));
    await updateCurrent(cy, cl, cp);
    var seasons = api.data.years.map(function (y) { return y === cy ? cp : api.data.seasons[y]; });
    api.data = build(seasons);
    liveListeners.forEach(function (f) { try { f(api.data); } catch (e) {} });
    return true;
  }
  function startLive(onUpdate) {
    if (onUpdate) liveListeners.push(onUpdate);
    if (liveTimer) return;
    (function tick() {
      var inPlay = api.data && api.data.games.some(function (g) { return g.prov; });
      liveTimer = setTimeout(async function () {
        try { await liveOnce(); } catch (e) { if (e.rate) { liveTimer = setTimeout(tick, PAUSE_MS); return; } }
        tick();
      }, inPlay ? 60000 : 10 * 60000);
    })();
  }
  function stopLive() { if (liveTimer) clearTimeout(liveTimer); liveTimer = null; }

  var api = window.DMDLHistory = {
    version: VER, state: state, data: null, load: load, refresh: refresh, exportCache: exportCache, cachedData: cachedData, liveOnce: liveOnce, startLive: startLive, stopLive: stopLive,
    onProgress: function (f) { listeners.push(f); },
    ownerKey: ownerKey
  };
})();
