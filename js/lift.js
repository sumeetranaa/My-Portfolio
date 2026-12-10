/* Visual lift (proposal): tags sections so lift.css can style them, adds one pull-quote and counts the result numbers up once. */
(function () {
  'use strict';
  var main = document.getElementById('main'); if (!main) return;
  var secs = [].slice.call(main.children);
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function label(s) { var m = s.querySelector('.mono'); return m ? m.textContent.trim().toLowerCase() : ''; }
  var result = null;
  secs.forEach(function (s, i) {
    var l = label(s);
    if (i === 0) s.classList.add('lift-hero');
    if (l === 'the problem') s.classList.add('lift-problem');
    if (l === 'result') { s.classList.add('lift-result'); result = s; }
    if (s.querySelector('a.cta')) s.classList.add('lift-cta');
  });
  if (!result) return;
  // one serif voice, using the page's own sentence
  var read = result.querySelector('.callout, .ov-read');
  if (read) {
    var t = /doesn.t prove it/.test(read.textContent) ? 'That supports the lift. It doesn’t prove it.' : /not measured agent output/.test(read.textContent) ? 'These numbers show the system the agents now follow, not the effect on what they produce.' : '';
    if (t) { var q = document.createElement('p'); q.className = 'lift-pull'; q.textContent = t; read.parentNode.insertBefore(q, read); }
  }
  // count the plain numbers up once when the band scrolls into view
  var nums = [].slice.call(result.querySelectorAll('.card .big')).map(function (b) {
    var m = b.textContent.trim().match(/^([+−-]?)(\d+(?:\.\d+)?)(%?)$/); return m ? { el: b, sign: m[1], n: parseFloat(m[2]), dec: (m[2].split('.')[1] || '').length, pct: m[3], text: b.textContent } : null;
  }).filter(Boolean);
  function run() {
    result.classList.add('in');
    if (reduced) return;
    var t0 = performance.now(), d = 1100;
    (function f(now) {
      var p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 3);
      nums.forEach(function (o) { o.el.textContent = p >= 1 ? o.text : o.sign + (o.n * e).toFixed(o.dec) + o.pct; });
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: .25 });
    io.observe(result);
  } else run();
})();
