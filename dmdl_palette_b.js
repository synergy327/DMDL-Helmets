/* DMDL palette bridge (Look B, test league only). Our scripts were written with a cool silver text ramp and cool gray-black panels. This maps those values onto the warm cream and red-brown ramp, by rewriting the colors inside style tags and inline styles as they appear (and when a script changes an inline style later). Nothing else is touched. To undo: remove the script line from message slot 3. Updated Dec 30: panels, borders and extra oranges added. */
(function () {
  var MAP = {
    '#e6e8ec': '#f4ecd9',
    '#f2f2f2': '#f4ecd9',
    '#eeeeee': '#f4ecd9',
    '#dddddd': '#f4ecd9',
    '#c9ccd1': '#d2c7b2',
    '#cccccc': '#d2c7b2',
    '#c9c5bd': '#d2c7b2',
    '#a9adb5': '#ab9f8c',
    '#8a8d93': '#8c8170',
    '#5d5f64': '#7a705f',
    '#0b0a0b': '#0e0909',
    '#111111': '#0e0909',
    '#141214': '#170e0e',
    '#1b191c': '#1c1211',
    '#1d1a1e': '#1c1211',
    '#1f1c20': '#1f1514',
    '#201d21': '#1f1514',
    '#211e22': '#1f1514',
    '#2a262b': '#2c201e',
    '#2a282c': '#2c201e',
    '#232126': '#2c201e',
    '#333333': '#2c201e',
    '#3a343b': '#3d2e2a',
    '#3a363b': '#3d2e2a',
    '#555555': '#3d2e2a',
    '#e08a3c': '#f6a73c',
    '#f2a75c': '#f6a73c',
    '#e0143a': '#c8102e',
    '#daa520': '#f6a73c',
    '#ece6da': '#f4ecd9',
    '#6f6a73': '#8c8170',
    '#0d0b0d': '#0e0909'
  };
  var RX = new RegExp('#(' + Object.keys(MAP).map(function (k) { return k.slice(1); }).join('|') + ')\\b', 'gi');
  var RGB = { '11,10,11': '14,9,9', '20,18,20': '23,14,14', '32,29,33': '31,21,20', '26,24,27': '28,18,17', '8,6,8': '10,6,6' };
  var RXR = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g;
  function sub(t) {
    return t.replace(RX, function (m) { return MAP[m.toLowerCase()]; }).replace(RXR, function (m, r, g, b) {
      var k = r + ',' + g + ',' + b;
      return RGB[k] ? m.replace(/\d+\s*,\s*\d+\s*,\s*\d+/, RGB[k]) : m;
    });
  }
  function fixStyleTag(s) {
    if (s.getAttribute('data-dmdl-pal2')) return;
    var t = s.textContent || '';
    var n = sub(t);
    if (n !== t) s.textContent = n;
    s.setAttribute('data-dmdl-pal2', '1');
  }
  function fixEl(e) {
    var v = e.getAttribute && e.getAttribute('style');
    if (!v) return;
    var n = sub(v);
    if (n !== v) e.setAttribute('style', n);
  }
  function fixAttrs(root) {
    if (root.getAttribute) fixEl(root);
    var list = root.querySelectorAll ? root.querySelectorAll('[style]') : [];
    for (var i = 0; i < list.length; i++) fixEl(list[i]);
  }
  function scanAll() {
    var st = document.getElementsByTagName('style');
    for (var i = 0; i < st.length; i++) fixStyleTag(st[i]);
    fixAttrs(document.documentElement);
  }
  var timer = null;
  function later() { if (timer) return; timer = setTimeout(function () { timer = null; try { scanAll(); } catch (e) {} }, 150); }
  try {
    scanAll();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var mu = muts[i];
        if (mu.type === 'attributes') { fixEl(mu.target); continue; }
        var added = mu.addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (n.nodeType !== 1) continue;
          if (n.tagName === 'STYLE') fixStyleTag(n);
          else fixAttrs(n);
        }
      }
      later();
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
  } catch (e) {}
})();
