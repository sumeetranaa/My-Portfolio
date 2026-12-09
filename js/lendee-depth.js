/* Lendee case study · decision hotspots on the home screens, and Esc to close drawers. */
(function () {
  'use strict';
  var mq = window.matchMedia('(max-width:899px)');
  var reduce = window.matchMedia('(prefers-reduced-motion:reduce)');

  function activate(root, k, scroll) {
    var items = root.querySelectorAll('.dec-i');
    Array.prototype.forEach.call(items, function (li, j) {
      var on = j === k;
      li.classList.toggle('on', on);
      var b = li.querySelector('.dec-b');
      if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    var sl = root.closest('.sl');
    var pins = sl.querySelectorAll('.pin');
    Array.prototype.forEach.call(pins, function (p) { p.classList.toggle('on', +p.getAttribute('data-k') === k); });
    var panel = root.parentNode.querySelector('.dec-panel');
    if (panel) {
      var li = items[k];
      panel.innerHTML = '<div class="dp-t"></div>' + li.querySelector('.dec-ri').outerHTML;
      panel.firstChild.textContent = li.getAttribute('data-title');
    }
    if (!scroll) return;
    /* on phones, show the redesigned screen when a decision is chosen */
    if (mq.matches) {
      var hp = sl.querySelector('.hm-ph');
      if (hp && hp.classList.contains('is-b')) {
        var after = sl.querySelector('.hm-tg button:last-child');
        if (after) after.click();
      }
    }
    var phone = sl.querySelector('.dv.ah .scr');
    if (!phone) return;
    var pin = sl.querySelector('.pin[data-k="' + k + '"]');
    if (!pin) return;
    var top = Math.max(0, pin.offsetTop + pin.offsetParent.offsetTop - phone.clientHeight * 0.38);
    try { phone.scrollTo({ top: top, behavior: reduce.matches ? 'auto' : 'smooth' }); } catch (e) { phone.scrollTop = top; }
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('.dec-b,.pin') : null;
    if (!t) return;
    var sl = t.closest('.sl');
    var root = sl && sl.querySelector('.dec');
    if (!root) return;
    var k = t.classList.contains('pin') ? +t.getAttribute('data-k') : +t.parentNode.getAttribute('data-k');
    activate(root, k, true);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelectorAll('.sl.on details.dr[open]');
    Array.prototype.forEach.call(open, function (d) { d.removeAttribute('open'); var s = d.querySelector('summary'); if (s) s.focus(); });
  });

  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('.dec'), function (root) { activate(root, 0, false); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
