/* DMDL rulebook: open/close sections and a working print button.
   Loaded by the "Bylaws (Collapsible)" home page message. Our own code, no jQuery, no outside services. */
(function () {
  if (window.__dmdlRulebook) return;
  window.__dmdlRulebook = true;

  var tries = 0;
  function start() {
    var R = document.getElementById('rulestabs');
    if (!R) { if (++tries < 40) setTimeout(start, 250); return; }
    if (R.getAttribute('data-dmdl-rulebook')) return;
    R.setAttribute('data-dmdl-rulebook', '1');

    function all(sel) { return Array.prototype.slice.call(R.querySelectorAll(sel)); }
    function isHidden(el) { return el.style.display === 'none'; }
    function show(el) { el.style.display = 'block'; }
    function hide(el) { el.style.display = 'none'; }
    function toggle(el) { if (isHidden(el)) show(el); else hide(el); }

    /* the element that opens and closes under a heading: the next sibling with the wanted class,
       stopping at the next heading */
    function target(head, cls, stopCls) {
      var n = head.nextElementSibling;
      while (n) {
        if (n.classList.contains(cls)) return n;
        if (n.classList.contains(stopCls)) return null;
        n = n.nextElementSibling;
      }
      return null;
    }

    /* mark open sections for screen readers and style hooks */
    function sync() {
      all('a.tabhead').forEach(function (h) {
        var t = target(h, 'show-sub-heads', 'tabhead');
        h.setAttribute('aria-expanded', t && !isHidden(t) ? 'true' : 'false');
      });
      all('a.subhead').forEach(function (h) {
        var t = target(h, 'sub-content', 'subhead');
        h.setAttribute('aria-expanded', t && !isHidden(t) ? 'true' : 'false');
      });
    }

    all('a.tabhead').forEach(function (h) {
      h.setAttribute('role', 'button');
      h.addEventListener('click', function (e) {
        e.preventDefault();
        var t = target(h, 'show-sub-heads', 'tabhead');
        if (t) { toggle(t); sync(); }
      });
    });
    all('a.subhead').forEach(function (h) {
      h.setAttribute('role', 'button');
      h.addEventListener('click', function (e) {
        e.preventDefault();
        var t = target(h, 'sub-content', 'subhead');
        if (t) { toggle(t); sync(); }
      });
    });

    function expandAll() { all('.show-sub-heads').forEach(show); all('.sub-content').forEach(show); sync(); }
    function hideAll() { all('.show-sub-heads').forEach(hide); all('.sub-content').forEach(hide); sync(); }
    function showSubs() { all('.show-sub-heads').forEach(show); sync(); }
    function hideSubs() { all('.show-sub-heads').forEach(hide); all('.sub-content').forEach(hide); sync(); }

    function bind(id, fn) {
      var a = document.getElementById(id);
      if (!a) return;
      a.setAttribute('role', 'button');
      a.addEventListener('click', function (e) { e.preventDefault(); fn(); });
    }
    bind('rules-expand-all', expandAll);
    bind('rules-hide-all', hideAll);
    bind('rules-show-subs', showSubs);
    bind('rules-hide-subs', hideSubs);

    /* printing: open everything, print only the rulebook, then put the page back how it was */
    var css = document.createElement('style');
    css.id = 'dmdl-rulebook-print-css';
    css.textContent =
      '@media print{' +
      'body.dmdl-printing *{visibility:hidden !important;}' +
      'body.dmdl-printing #custom-reports,body.dmdl-printing #custom-reports *{visibility:visible !important;}' +
      'body.dmdl-printing #custom-reports{position:absolute !important;left:0 !important;top:0 !important;width:100% !important;}' +
      'body.dmdl-printing #custom-reports,body.dmdl-printing #custom-reports *{background:#fff !important;color:#000 !important;text-shadow:none !important;box-shadow:none !important;}' +
      'body.dmdl-printing #custom-reports caption{border-bottom:2px solid #000 !important;}' +
      'body.dmdl-printing #rules-expand-all,body.dmdl-printing #rules-hide-all,body.dmdl-printing #rules-show-subs,body.dmdl-printing #rules-hide-subs,body.dmdl-printing #rules-print,body.dmdl-printing #print-rules{display:none !important;}' +
      'body.dmdl-printing #custom-reports a{text-decoration:none !important;}' +
      '}';
    document.head.appendChild(css);

    var saved = null;
    function snapshot() {
      saved = all('.show-sub-heads, .sub-content').map(function (el) { return [el, el.style.display]; });
    }
    function restore() {
      document.body.classList.remove('dmdl-printing');
      if (saved) { saved.forEach(function (p) { p[0].style.display = p[1]; }); saved = null; sync(); }
    }
    window.addEventListener('afterprint', restore);

    function printRules() {
      snapshot();
      expandAll();
      document.body.classList.add('dmdl-printing');
      setTimeout(function () { window.print(); }, 50);
    }

    var p = document.getElementById('rules-print');
    if (!p) {
      /* older copies of the message: the print icon in the controls row was a link to another page */
      var ctl = document.getElementById('rules-expand-all');
      var row = ctl && ctl.parentElement;
      if (row) {
        var links = row.querySelectorAll('a');
        var last = links[links.length - 1];
        if (last && last.querySelector('.fa-print')) { p = last; }
      }
    }
    if (p) {
      p.removeAttribute('href');
      p.removeAttribute('target');
      p.id = 'rules-print';
      p.title = 'Print the rulebook';
      p.setAttribute('role', 'button');
      p.style.cursor = 'pointer';
      p.addEventListener('click', function (e) { e.preventDefault(); printRules(); });
    }

    var oldCaptionPrint = document.getElementById('print-rules');
    if (oldCaptionPrint) { oldCaptionPrint.style.display = 'none'; }

    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
