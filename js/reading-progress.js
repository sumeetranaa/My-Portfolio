(() => {
  'use strict';
  const bar = document.querySelector('.reading-progress');
  if (!bar) return;
  let scheduled = false;
  function update() {
    scheduled = false;
    const page = document.scrollingElement || document.documentElement;
    const distance = page.scrollHeight - document.documentElement.clientHeight;
    const progress = distance > 0 ? (distance - page.scrollTop <= 1 ? 1 : Math.max(0, Math.min(1, page.scrollTop / distance))) : 0;
    bar.style.setProperty('--page-progress', String(progress));
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  window.addEventListener('load', schedule, { once: true });
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  document.fonts?.ready.then(schedule);
  update();
})();
