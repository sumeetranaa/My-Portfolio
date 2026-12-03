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
