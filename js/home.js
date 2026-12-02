(function () {
'use strict';
class Component extends DCLogic {
  state = { tab: 'shipped', open: 0, copied: false };
  renderVals() {
    const t = this.state.tab, o = this.state.open;
    const go = (i) => () => this.setState({ open: this.state.open === i ? -1 : i });
    return {
      isShipped: t === 'shipped',
      isLab: t === 'lab',
      knX: t === 'shipped' ? '0%' : '100%',
      shippedCls: t === 'shipped' ? 'on' : '',
      labCls: t === 'lab' ? 'on' : '',
      caption: t === 'shipped' ? 'Two case studies and one AI build, with the decisions behind them.' : 'Lab: three builds made with AI. Each will get its own repository and a write-up of how it was made.',
      flip: () => this.setState({ tab: t === 'shipped' ? 'lab' : 'shipped' }),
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
var app = DC.mount(Component, { init: function () { return location.hash === '#lab' ? { tab: 'lab' } : {}; } });
window.addEventListener('hashchange', function () { if (location.hash === '#lab') app.comp.setState({ tab: 'lab' }); else if (location.hash === '#work') app.comp.setState({ tab: 'shipped' }); });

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
