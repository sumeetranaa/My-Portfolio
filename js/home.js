(function () {
'use strict';
class Component extends DCLogic {
  state = { open: 0, copied: false };
  renderVals() {
    const o = this.state.open;
    const go = (i) => () => this.setState({ open: this.state.open === i ? -1 : i });
    return {
      open0: o === 0, open1: o === 1, open2: o === 2, open3: o === 3,
      cls0: o === 0 ? 'o' : '', cls1: o === 1 ? 'o' : '', cls2: o === 2 ? 'o' : '', cls3: o === 3 ? 'o' : '',
      go0: go(0), go1: go(1), go2: go(2), go3: go(3),
      mailLabel: this.state.copied ? 'Copied. Talk soon ✓' : 'sumeetrana849@gmail.com',
      copyMail: () => {
        try { navigator.clipboard && navigator.clipboard.writeText('sumeetrana849@gmail.com'); } catch (e) {}
        this.setState({ copied: true });
        setTimeout(() => this.setState({ copied: false }), 2200);
      }
    };
  }
}
DC.mount(Component);

/* mobile drawer menu */
(function () {
  var root = document.documentElement, burger = document.querySelector('.nav-burger'), drawer = document.getElementById('drawer'), page = document.querySelector('.page');
  if (!burger || !drawer) return;
  var closeBtn = drawer.querySelector('.drawer-x');
  function isOpen() { return root.classList.contains('menu-open'); }
  function open() {
    root.classList.add('menu-open'); burger.setAttribute('aria-expanded', 'true');
    if (page) page.inert = true;
    setTimeout(function () { closeBtn.focus(); }, 30);
  }
  function close(refocus) {
    root.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false');
    if (page) page.inert = false;
    if (refocus) burger.focus();
  }
  burger.addEventListener('click', function () { isOpen() ? close(true) : open(); });
  closeBtn.addEventListener('click', function () { close(true); });
  document.querySelector('[data-scrim]').addEventListener('click', function () { close(true); });
  drawer.addEventListener('click', function (e) { if (e.target.closest('a')) close(false); });
  document.addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
    if (e.key === 'Tab') {
      var f = drawer.querySelectorAll('button, a[href]'); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 900 && isOpen()) close(false); });
})();
})();

/* About: slide the portrait between designer and writer */
(function () {
  var el = document.getElementById('split'); if (!el) return;
  var wrap = el.parentNode, p = 52, raf = 0, used = false, drag = false;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function set(v) {
    p = Math.max(0, Math.min(100, v));
    el.style.setProperty('--p', p.toFixed(2));
    var r = Math.round(p);
    el.setAttribute('aria-valuenow', r);
    el.setAttribute('aria-valuetext', r + '% designer view, ' + (100 - r) + '% writer view');
    el.classList.toggle('no-d', p < 14);
    el.classList.toggle('no-w', p > 86);
  }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  function touch() { used = true; stop(); wrap.classList.add('used'); }
  function at(e) { var b = el.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); }
  el.addEventListener('pointerdown', function (e) {
    if (e.button && e.button !== 0) return;
    touch(); drag = true; el.classList.add('drag');
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    at(e);
  });
  el.addEventListener('pointermove', function (e) { if (drag) at(e); });
  function end() { drag = false; el.classList.remove('drag'); }
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('keydown', function (e) {
    var d = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, PageDown: -15, PageUp: 15 }[e.key];
    if (d) { touch(); set(p + d); e.preventDefault(); }
    else if (e.key === 'Home') { touch(); set(0); e.preventDefault(); }
    else if (e.key === 'End') { touch(); set(100); e.preventDefault(); }
  });
  /* one gentle sweep the first time it scrolls into view, so people see it moves */
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      if (used) return;
      var legs = [[52, 80, 700], [80, 4, 1400], [4, 52, 950]], i = 0, t0 = 0;
      function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
      function step(t) {
        if (used) return;
        if (!t0) t0 = t;
        var L = legs[i], k = Math.min(1, (t - t0) / L[2]);
        set(L[0] + (L[1] - L[0]) * ease(k));
        if (k >= 1) { i++; t0 = 0; if (i >= legs.length) { raf = 0; return; } }
        raf = requestAnimationFrame(step);
      }
      setTimeout(function () { if (!used) raf = requestAnimationFrame(step); }, 350);
    }, { threshold: .6 });
    io.observe(el);
  }
})();

/* Selected work: when the row holds more than three cards, the arrows scroll it sideways */
(function () {
  function row() { return document.querySelector('.wk'); }
  function nav() { return document.querySelector('.wknav'); }
  function upd() {
    var w = row(), n = nav();
    if (!w || !n) return;
    var on = window.matchMedia('(min-width:900px)').matches && w.scrollWidth > w.clientWidth + 4;
    n.classList.toggle('on', on);
    if (!on) return;
    var b = n.querySelectorAll('button');
    b[0].disabled = w.scrollLeft < 4;
    b[1].disabled = w.scrollLeft > w.scrollWidth - w.clientWidth - 4;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.wknav button');
    if (!t) return;
    var w = row(), c = w && w.querySelector('.cv');
    if (!c) return;
    var g = parseFloat(getComputedStyle(w).columnGap) || 24;
    w.scrollBy({ left: Number(t.getAttribute('data-wk')) * (c.getBoundingClientRect().width + g), behavior: 'smooth' });
  });
  document.addEventListener('scroll', upd, true);
  window.addEventListener('resize', upd);
  window.addEventListener('load', upd);
  setTimeout(upd, 400); setTimeout(upd, 1500);
})();

/* Selected work: with the pointer over the row, the mouse wheel moves it sideways; at either end the page scrolls again */
(function () {
  function active(w) { return window.matchMedia('(min-width:900px)').matches && w.scrollWidth > w.clientWidth + 4; }
  document.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.defaultPrevented) return;
    var w = e.target.closest && e.target.closest('.wk');
    if (!w || !active(w)) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;          /* a sideways swipe already scrolls the row natively */
    var d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? w.clientWidth : 1);
    if (!d) return;
    var max = w.scrollWidth - w.clientWidth;
    if ((d > 0 && w.scrollLeft >= max - 1) || (d < 0 && w.scrollLeft <= 1)) return;   /* at the end: let the page scroll */
    e.preventDefault();
    w.scrollLeft = Math.max(0, Math.min(max, w.scrollLeft + d));
  }, { passive: false });
})();

/* Hero: "craft" starts a little off, a cursor labelled "Sumeet" nudges each letter into place, then the pen-tool box closes around the word. Plays once. */
(function () {
  var hl = document.querySelector('.hl-pen');
  if (!hl || !hl.animate || window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var tn = null, n;
  for (n = hl.firstChild; n; n = n.nextSibling) { if (n.nodeType === 3 && n.nodeValue.trim() === 'craft') { tn = n; break; } }
  if (!tn) return;
  hl.classList.add('crafting');
  var ready = (document.fonts && document.fonts.ready) || Promise.resolve();
  ready.then(function () {
    var L = 'craft'.split('').map(function (ch) { var s = document.createElement('span'); s.className = 'cl'; s.setAttribute('aria-hidden', 'true'); s.textContent = ch; return s; });
    L.forEach(function (s) { hl.insertBefore(s, tn); });
    var sr = document.createElement('span'); sr.className = 'srt'; sr.textContent = 'craft'; hl.insertBefore(sr, tn);
    hl.removeChild(tn);
    L.forEach(function (s) { s.style.width = s.getBoundingClientRect().width + 'px'; });
    var fs = parseFloat(getComputedStyle(hl).fontSize);
    var R = L.map(function (s) { return { x: s.offsetLeft + s.offsetWidth / 2, y: s.offsetTop + s.offsetHeight * .52 }; });
    var mess = [{ x: 0, y: -.146, r: -7, s: 1.1, w: 760 }, { x: .083, y: .146, r: 9, s: .95, w: 300 }, { x: -.042, y: .104, r: -5, s: .82, w: 850 }, { x: -.167, y: -.063, r: -11, s: 1.12, w: 420 }, { x: .063, y: -.208, r: 6, s: .9, w: 800 }];
    var T = 6.2, drag = .5, arr = function (i) { return 1.1 + i * .85; };
    var D = Math.max(250, 1250 - performance.now());
    var cur = document.createElement('div'); cur.className = 'crafter'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<svg viewBox="0 0 26 26"><path d="M3 2l17 8.5-7.2 2.3L9.6 20z" fill="#2F5BFF" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><b>Sumeet</b>';
    hl.appendChild(cur);
    var opt = { duration: T * 1000, delay: D, fill: 'both' };
    var anims = [];
    function kf(list) { return list.map(function (a) { var o = a[1]; o.offset = Math.min(1, a[0] / T); if (a[2]) o.easing = a[2]; return o; }); }
    var rest = { transform: 'translate(0,0) rotate(0deg) scale(1)', fontWeight: 500 };
    function st(m) { return { transform: 'translate(' + (m.x * fs) + 'px,' + (m.y * fs) + 'px) rotate(' + m.r + 'deg) scale(' + m.s + ')', fontWeight: m.w }; }
    L.forEach(function (s, i) {
      var a = arr(i), m = st(mess[i]), r = { transform: rest.transform, fontWeight: 500 };
      anims.push(s.animate(kf([[0, Object.assign({}, m)], [a, Object.assign({}, m), 'cubic-bezier(.3,1.4,.5,1)'], [a + drag, Object.assign({}, r)], [T, Object.assign({}, r)]]), opt));
    });
    var home = { x: R[0].x - fs * .15, y: hl.offsetHeight + fs * .8 }, away = { x: R[4].x + fs * .3, y: hl.offsetHeight + fs * .8 };
    var tr = function (p) { return 'translate(' + p.x + 'px,' + p.y + 'px)'; };
    var stops = [[0, { transform: tr(home), opacity: 0 }], [.5, { transform: tr(home), opacity: 1 }]];
    L.forEach(function (s, i) {
      var a = arr(i), m = mess[i];
      stops.push([a - .05, { transform: tr({ x: R[i].x + m.x * fs, y: R[i].y + m.y * fs }), opacity: 1 }, 'cubic-bezier(.3,1.4,.5,1)']);
      stops.push([a + drag, { transform: tr(R[i]), opacity: 1 }, 'cubic-bezier(.4,0,.2,1)']);
    });
    stops.push([arr(4) + drag + .2, { transform: tr(R[4]), opacity: 1 }, 'ease-in']);
    stops.push([arr(4) + drag + .7, { transform: tr(away), opacity: 0 }], [T, { transform: tr(away), opacity: 0 }]);
    anims.push(cur.animate(kf(stops), opt));
    setTimeout(function () { hl.classList.remove('crafting'); }, D + (arr(4) + drag + .3) * 1000);
    setTimeout(function () { anims.forEach(function (x) { x.cancel(); }); if (cur.parentNode) cur.parentNode.removeChild(cur); }, D + T * 1000 + 50);
  });
})();
