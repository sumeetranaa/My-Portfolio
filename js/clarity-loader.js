/* Microsoft Clarity: starts after the page has loaded, and not on devices opted out with ?notrack (same switch as Google Analytics) */
(function () {
  try { if (localStorage.getItem('notrack')) return; } catch (e) {}
  function go() {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', 'zy9e4dr01f');
  }
  if (document.readyState === 'complete') setTimeout(go, 1500);
  else addEventListener('load', function () { setTimeout(go, 1500); });
})();
