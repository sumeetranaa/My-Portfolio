/* Small, shared shade details for pointer, keyboard and touch exploration. */
(function () {
  'use strict';
  var palette = document.querySelector('.overview-palette');
  if (!palette) return;
  var tip = document.createElement('div');
  var name = document.createElement('span');
  var hex = document.createElement('span');
  var active = null, closeTimer;
  tip.id = 'overview-shade-tooltip';
  tip.className = 'palette-tooltip';
  tip.setAttribute('role', 'tooltip');
  name.setAttribute('aria-hidden', 'true');
  hex.className = 'palette-tooltip-hex';
  tip.appendChild(name);
  tip.appendChild(hex);
  tip.hidden = true;
  palette.appendChild(tip);

  function place() {
    if (!active || tip.hidden) return;
    var box = palette.getBoundingClientRect(), swatch = active.getBoundingClientRect();
    var left = swatch.left - box.left + (swatch.width - tip.offsetWidth) / 2;
    var top = swatch.top - box.top - tip.offsetHeight - 8;
    tip.style.left = Math.max(8, Math.min(left, palette.clientWidth - tip.offsetWidth - 8)) + 'px';
    tip.style.top = (top < 8 ? swatch.bottom - box.top + 8 : top) + 'px';
  }
  function hide() {
    clearTimeout(closeTimer);
    if (active) active.removeAttribute('aria-describedby');
    tip.hidden = true;
    active = null;
  }
  function show(button) {
    clearTimeout(closeTimer);
    if (active && active !== button) active.removeAttribute('aria-describedby');
    active = button;
    name.textContent = button.getAttribute('aria-label');
    hex.textContent = button.getAttribute('data-shade-hex');
    tip.hidden = false;
    button.setAttribute('aria-describedby', tip.id);
    place();
  }
  function leave() {
    if (active && active.matches(':focus-visible')) return;
    closeTimer = setTimeout(hide, 120);
  }
  palette.querySelectorAll('.swt').forEach(function (button) {
    var color = (button.getAttribute('style') || '').match(/background:\s*(#[0-9a-f]{6})/i);
    if (!color) return;
    button.setAttribute('data-shade-hex', color[1].toUpperCase());
    button.addEventListener('pointerenter', function (event) {
      if (event.pointerType !== 'touch') show(button);
    });
    button.addEventListener('pointerleave', leave);
    button.addEventListener('focus', function () { show(button); });
    button.addEventListener('blur', hide);
    button.addEventListener('click', function () { show(button); });
  });
  tip.addEventListener('pointerenter', function () { clearTimeout(closeTimer); });
  tip.addEventListener('pointerleave', leave);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') hide();
  });
  document.addEventListener('pointerdown', function (event) {
    if (!palette.contains(event.target)) hide();
  });
  window.addEventListener('resize', place);
  window.addEventListener('scroll', place, true);
})();
