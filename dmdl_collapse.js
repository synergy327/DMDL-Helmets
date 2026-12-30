/* DMDL collapse toggles (our own file, hosted on GitHub Pages).
   Adds a Hide / Show button to the Taxi Watch and Records Watch boxes, on whatever page they appear.
   Hidden state is remembered per box in this browser only (localStorage). Read only: it never changes the league.
   To remove: delete the script line from the league header, or delete this file. */
(function () {
  if (window.__dmCollapse) return; window.__dmCollapse = 1;
  var BOXES = [
    { id: 'dm-taxi-watch', key: 'dmdl_collapse_taxi', name: 'Taxi Watch' },
    { id: 'dm-record-watch', key: 'dmdl_collapse_records', name: 'Records Watch' }
  ];
  var css = [
    '.dm-cl-box.dm-cl-off > :not(.t){display:none!important}',
    '.dm-cl-box .t{position:relative;padding-right:84px;cursor:pointer;user-select:none}',
    '.dm-cl-box.dm-cl-off .t{margin-bottom:0!important}',
    '.dm-cl-btn{position:absolute;right:0;top:50%;transform:translateY(-50%);background:transparent;border:1px solid #3a363b;color:#c9c5bd;font:700 9px/1 Oswald,Arial,sans-serif;letter-spacing:1.2px;text-transform:uppercase;padding:4px 8px;border-radius:2px;cursor:pointer}',
    '.dm-cl-btn:hover,.dm-cl-box .t:hover .dm-cl-btn{border-color:#c8102e;color:#fff}',
    '.dm-cl-btn:focus-visible{outline:2px solid #f5a623;outline-offset:2px}',
    '.dm-cl-box.dm-cl-off{padding-top:6px;padding-bottom:6px}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'dmdl-collapse-css'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function apply(box, def) {
    var el = document.getElementById(def.id); if (!el) return;
    var t = el.querySelector(':scope > .t'); if (!t) return;
    el.classList.add('dm-cl-box');
    var btn = t.querySelector('.dm-cl-btn');
    if (!btn) {
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dm-cl-btn';
      t.appendChild(btn);
      var toggle = function (ev) {
        if (ev.target.closest && ev.target.closest('a')) return;
        var off = !el.classList.contains('dm-cl-off');
        el.classList.toggle('dm-cl-off', off); set(def.key, off ? '1' : '0'); label(el, btn, def);
      };
      btn.addEventListener('click', function (ev) { ev.stopPropagation(); toggle(ev); });
      t.addEventListener('click', toggle);
      if (get(def.key) === '1') el.classList.add('dm-cl-off');
    }
    label(el, btn, def);
  }
  function label(el, btn, def) {
    var off = el.classList.contains('dm-cl-off');
    btn.textContent = off ? 'Show' : 'Hide';
    btn.setAttribute('aria-expanded', off ? 'false' : 'true');
    btn.setAttribute('aria-label', (off ? 'Show ' : 'Hide ') + def.name);
  }
  function run() { BOXES.forEach(function (d) { apply(null, d); }); }
  run();
  var pending = 0;
  new MutationObserver(function () { if (pending) return; pending = setTimeout(function () { pending = 0; run(); }, 50); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
