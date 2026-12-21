/* DMDL League Poll card, version 1 (test league). Fills <div id="dmdl-poll"> in a home page message.
   Reads MFL's own League Polls page (options O=69). Shows each OPEN poll; hides itself when none is open.
   Not voted yet: shows the choices and a Vote button (sends the same form MFL's own page sends, to vote_poll).
   Already voted, or viewing as commissioner: shows the results with bars and who has not voted.
   Set ENABLED to false to turn it off. */
(function () {
  var ENABLED = true;
  var root = document.getElementById('dmdl-poll');
  if (!ENABLED || !root || root.getAttribute('data-ready')) return;
  root.setAttribute('data-ready', '1');
  root.style.display = 'none';

  var P = { red: '#c8102e', amber: '#f6a73c', white: '#e6e8ec', silver: '#c9ccd1', mute: '#a9adb5', panel: '#141214', line: '#2a262b', ok: '#5fe39a' };
  var css = [
    '#dmdl-poll{font-family:Oswald,sans-serif;color:' + P.white + ';margin:4px 0}',
    '#dmdl-poll .pl{background:' + P.panel + ';border:1px solid ' + P.line + ';border-left:4px solid ' + P.red + ';border-radius:10px;padding:14px 18px;margin-bottom:10px}',
    '#dmdl-poll .top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}',
    '#dmdl-poll .tag{font:600 12px/1 Oswald,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:' + P.mute + '}',
    '#dmdl-poll .tag b{color:' + P.amber + ';font-weight:600}',
    '#dmdl-poll .when{font:400 12px Oswald,sans-serif;letter-spacing:.06em;color:' + P.mute + '}',
    '#dmdl-poll h3{margin:8px 0 10px;border:0;background:none;padding:0;text-align:left;font:600 20px/1.2 Oswald,sans-serif;letter-spacing:.02em;text-transform:uppercase;color:' + P.white + '}',
    '#dmdl-poll .ch{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}',
    '#dmdl-poll .ch label{display:flex;align-items:center;gap:10px;border:1px solid #3a343b;background:#1b191c;border-radius:8px;padding:11px 12px;cursor:pointer;font:500 14px Oswald,sans-serif;letter-spacing:.03em;color:' + P.white + '}',
    '#dmdl-poll .ch label:hover{border-color:' + P.amber + '}',
    '#dmdl-poll .ch input{accent-color:' + P.red + ';width:16px;height:16px;margin:0;flex:none}',
    '#dmdl-poll .ch label.sel{border-color:' + P.red + ';background:#2a1a1e}',
    '#dmdl-poll .row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px}',
    '#dmdl-poll button{font:600 13px Oswald,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;border:1px solid ' + P.red + ';background:' + P.red + ';color:#fff;border-radius:8px;padding:10px 20px}',
    '#dmdl-poll button:hover{filter:brightness(1.12)}',
    '#dmdl-poll button[disabled]{opacity:.45;cursor:default}',
    '#dmdl-poll .msg{font:400 13px Oswald,sans-serif;color:' + P.mute + ';letter-spacing:.03em}',
    '#dmdl-poll .msg.ok{color:' + P.ok + '}',
    '#dmdl-poll .msg.bad{color:' + P.amber + '}',
    '#dmdl-poll .rs{display:grid;gap:8px}',
    '#dmdl-poll .rr{position:relative;border:1px solid ' + P.line + ';background:#1b191c;border-radius:8px;overflow:hidden;padding:10px 12px;display:flex;justify-content:space-between;gap:10px;font:500 14px Oswald,sans-serif;letter-spacing:.03em}',
    '#dmdl-poll .rr i{position:absolute;left:0;top:0;bottom:0;background:rgba(200,16,46,.35);z-index:0}',
    '#dmdl-poll .rr span{position:relative;z-index:1}',
    '#dmdl-poll .rr.win{border-color:' + P.red + '}',
    '#dmdl-poll .nv{margin-top:10px;font:400 12px/1.5 Oswald,sans-serif;color:' + P.mute + ';letter-spacing:.03em}',
    '#dmdl-poll .nv b{color:' + P.silver + ';font-weight:500}',
    '#dmdl-poll a.all{color:' + P.silver + ';font:600 12px Oswald,sans-serif;letter-spacing:.08em;text-transform:uppercase;text-decoration:none}',
    '#dmdl-poll a.all:hover{color:' + P.amber + '}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(n) { return (n && n.textContent || '').replace(/\s+/g, ' ').trim(); }
  var m = location.pathname.match(/^\/(\d{4})\//);
  var year = m ? m[1] : String(new Date().getFullYear());
  var lid = (typeof league_id !== 'undefined' && league_id) || (location.pathname.match(/\/(\d+)\/?$/) || [])[1] || '';
  if (!lid) return;
  var pollsUrl = '/' + year + '/options?L=' + lid + '&O=69';

  function load() {
    return fetch(pollsUrl, { credentials: 'include', cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.text();
    }).then(function (h) { return parse(new DOMParser().parseFromString(h, 'text/html')); });
  }

  function parse(d) {
    var out = [];
    [].slice.call(d.querySelectorAll('table[id^="poll_"], td[id^="poll_"]')).forEach(function (el) {
      var id = el.id.replace('poll_', '');
      var tbl = el.tagName === 'TABLE' ? el : el.querySelector('table');
      if (!tbl || out.some(function (p) { return p.id === id; })) return;
      var q = txt(tbl.querySelector('.poll-question'));
      var box = el.closest('td.two_column_layout') || el.closest('form') || el.parentElement;
      var boxText = (box ? box.innerText || box.textContent : '').replace(/\s+/g, ' ');
      var open = boxText.match(/Open Until\s+(.*?)(?:\s+Franchises Who|\s*$)/i);
      var closed = /Closed\s+\w{3}\s/i.test(boxText) && !open;
      if (!q || closed || !open) return;
      var poll = { id: id, q: q, until: open[1].replace(/\s+\d+:\d+:\d+/, function (t) { return t.replace(/:\d+$/, ''); }).trim(), choices: [], results: [], total: 0, notVoted: '', allVoted: false, form: null };
      var radios = [].slice.call(tbl.querySelectorAll('input[type=radio],input[type=checkbox]'));
      if (radios.length) {
        poll.multi = radios[0].type === 'checkbox';
        radios.forEach(function (r) { var lb = d.querySelector('label[for="' + r.id + '"]'); poll.choices.push({ value: r.value, name: r.name, label: txt(lb) }); });
        var f = tbl.closest('form');
        poll.form = f ? { action: f.getAttribute('action') || ('vote_poll'), hidden: [].slice.call(f.querySelectorAll('input[type=hidden]')).map(function (h) { return [h.name, h.value]; }) } : null;
      } else {
        [].slice.call(tbl.querySelectorAll('tr')).forEach(function (tr) {
          var lab = tr.querySelector('.inputlabel'); if (!lab) return;
          var name = txt(lab).replace(/:$/, '');
          var num = parseInt(txt(lab.nextElementSibling), 10);
          if (/^Total Votes/i.test(name)) { poll.total = isNaN(num) ? 0 : num; return; }
          poll.results.push({ label: name, n: isNaN(num) ? 0 : num });
        });
        if (!poll.total) poll.total = poll.results.reduce(function (a, r) { return a + r.n; }, 0);
      }
      var nv = boxText.match(/Franchises Who Have Not Yet Voted In This Poll:\s*(.*?)(?:Back To Top|$)/i);
      var lis = box ? [].slice.call(box.querySelectorAll('li')).map(txt).filter(Boolean) : [];
      if (lis.length) poll.notVoted = lis.join(', ');
      else if (nv && /^All Franchises Have Voted/i.test((nv[1] || '').trim())) poll.allVoted = true;
      out.push(poll);
    });
    return out;
  }

  function resultsHtml(p) {
    var max = Math.max.apply(null, p.results.map(function (r) { return r.n; }).concat([0]));
    return '<div class="rs">' + p.results.map(function (r) {
      var pct = p.total ? Math.round(r.n * 100 / p.total) : 0;
      return '<div class="rr' + (max && r.n === max ? ' win' : '') + '"><i style="width:' + pct + '%"></i><span>' + esc(r.label) + '</span><span>' + r.n + (p.total ? ' \u00b7 ' + pct + '%' : '') + '</span></div>';
    }).join('') + '</div>' +
      '<div class="nv">' + p.total + ' vote' + (p.total === 1 ? '' : 's') + (p.notVoted ? ' \u00b7 Still to vote: <b>' + esc(p.notVoted) + '</b>' : (p.allVoted ? ' \u00b7 Everyone has voted' : '')) + '</div>';
  }

  function render(polls) {
    if (!polls.length) { root.style.display = 'none'; root.innerHTML = ''; return; }
    root.style.display = '';
    root.innerHTML = polls.map(function (p) {
      var vote = p.choices.length > 0;
      var h = '<div class="pl" data-id="' + esc(p.id) + '"><div class="top"><div class="tag"><b>League poll</b>' + (vote ? ' \u00b7 your vote is needed' : '') + '</div><div class="when">Open until ' + esc(p.until) + '</div></div><h3>' + esc(p.q) + '</h3>';
      if (vote) {
        h += '<div class="ch">' + p.choices.map(function (c, i) {
          return '<label><input type="' + (p.multi ? 'checkbox' : 'radio') + '" name="dmdlpoll' + esc(p.id) + '" value="' + esc(c.value) + '" data-name="' + esc(c.name) + '"><span>' + esc(c.label) + '</span></label>';
        }).join('') + '</div><div class="row"><button type="button" class="go" disabled>Vote</button><span class="msg">Pick an answer</span><a class="all" href="' + esc(pollsUrl) + '">All polls</a></div>';
      } else {
        h += resultsHtml(p) + '<div class="row"><a class="all" href="' + esc(pollsUrl) + '">All polls</a></div>';
      }
      return h + '</div>';
    }).join('');
    [].slice.call(root.querySelectorAll('.pl')).forEach(function (box) {
      var p = polls.filter(function (x) { return x.id === box.getAttribute('data-id'); })[0];
      var go = box.querySelector('.go'); if (!go) return;
      var msg = box.querySelector('.msg');
      box.addEventListener('change', function () {
        var picked = box.querySelectorAll('input:checked');
        [].slice.call(box.querySelectorAll('label')).forEach(function (l) { l.classList.toggle('sel', l.querySelector('input').checked); });
        go.disabled = !picked.length; msg.textContent = picked.length ? '' : 'Pick an answer'; msg.className = 'msg';
      });
      go.addEventListener('click', function () {
        var body = new URLSearchParams();
        (p.form && p.form.hidden || [['LEAGUE_ID', lid], ['POLL_ID', p.id]]).forEach(function (kv) { body.append(kv[0], kv[1]); });
        [].slice.call(box.querySelectorAll('input:checked')).forEach(function (i) { body.append(i.getAttribute('data-name') || 'ANSWER', i.value); });
        go.disabled = true; msg.textContent = 'Sending your vote...'; msg.className = 'msg';
        fetch('/' + year + '/vote_poll', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
          .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return load(); })
          .then(function (np) {
            var still = np.filter(function (x) { return x.id === p.id && x.choices.length; }).length;
            render(np);
            if (still) {
              var nm = root.querySelector('.pl[data-id="' + p.id + '"] .msg');
              if (nm) { nm.textContent = 'Your vote was not recorded. Use All polls.'; nm.className = 'msg bad'; }
              return;
            }
            var nb = root.querySelector('.pl[data-id="' + p.id + '"] .tag');
            if (nb) nb.innerHTML += ' \u00b7 <span style="color:' + P.ok + '">vote recorded</span>';
          })
          .catch(function () { go.disabled = false; msg.textContent = 'Could not record your vote here. Use All polls.'; msg.className = 'msg bad'; });
      });
    });
  }

  load().then(render).catch(function () { root.style.display = 'none'; });
})();
