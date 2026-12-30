/* DMDL palette bridge (Look B, test league only). Our scripts were written with a cool silver text ramp. This maps those values onto the warm cream ramp in the skin, by rewriting the colors inside style tags and inline styles as they appear. Nothing else is touched. To undo: remove the script line from message slot 3. */
(function () {
  var MAP = {
    '#e6e8ec': '#f4ecd9', '#f2f2f2': '#f4ecd9', '#eeeeee': '#f4ecd9',
    '#c9ccd1': '#d2c7b2', '#cccccc': '#d2c7b2',
    '#a9adb5': '#ab9f8c', '#8a8d93': '#8c8170', '#5d5f64': '#7a705f'
  };
  var RX = /#(e6e8ec|f2f2f2|eeeeee|c9ccd1|cccccc|a9adb5|8a8d93|5d5f64)\b/gi;
  function sub(t) { return t.replace(RX, function (m) { return MAP[m.toLowerCase()]; }); }
  function fixStyleTag(s) {
    if (s.getAttribute('data-dmdl-pal')) return;
    var t = s.textContent || '';
    if (RX.test(t)) { RX.lastIndex = 0; s.textContent = sub(t); }
    RX.lastIndex = 0;
    s.setAttribute('data-dmdl-pal', '1');
  }
  function fixAttrs(root) {
    var list = root.querySelectorAll ? root.querySelectorAll('[style*="#"]') : [];
    for (var i = 0; i < list.length; i++) {
      var v = list[i].getAttribute('style');
      if (v && RX.test(v)) { RX.lastIndex = 0; list[i].setAttribute('style', sub(v)); }
      RX.lastIndex = 0;
    }
  }
  function scanAll() {
    var st = document.getElementsByTagName('style');
    for (var i = 0; i < st.length; i++) fixStyleTag(st[i]);
    fixAttrs(document);
  }
  var timer = null;
  function later() { if (timer) return; timer = setTimeout(function () { timer = null; try { scanAll(); } catch (e) {} }, 150); }
  try {
    scanAll();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (n.nodeType !== 1) continue;
          if (n.tagName === 'STYLE') fixStyleTag(n);
          else fixAttrs(n);
        }
      }
      later();
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
})();
