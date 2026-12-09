/* deck.js · slideshow behaviour for the case-study pages: keyboard, swipe, URL hash, focus handling */
(function () {
  'use strict';
  window.DCDeck = function (n) {
    var latest = {}, comp = null, lastHash = '';

    function scrollableX(el, stop) {
      for (; el && el !== stop; el = el.parentElement) {
        if (el.scrollWidth > el.clientWidth + 2) {
          var ox = getComputedStyle(el).overflowX;
          if (ox === 'auto' || ox === 'scroll') return true;
        }
      }
      return false;
    }

    function setupSwipe() {
      var area = document.querySelector('.area');
      if (!area) return;
      var sx = 0, sy = 0, ok = false;
      area.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1) { ok = false; return; }
        ok = !e.target.closest('.dv,.sg,[data-noswipe]') && !scrollableX(e.target, area);
        sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      }, { passive: true });
      area.addEventListener('touchend', function (e) {
        if (!ok) return;
        ok = false;
        var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) latest.goNext(); else latest.goPrev();
        }
      }, { passive: true });
      area.addEventListener('touchcancel', function () { ok = false; }, { passive: true });
    }

    /* a soft fade at the bottom of the slide says "there is more below" */
    function updateMore() {
      var area = document.querySelector('.area'), sl = document.querySelector('.sl.on');
      if (!area || !sl) return;
      /* a slide that scrolls (phones) must be reachable by keyboard */
      var scrolls = window.innerWidth < 900 && sl.scrollHeight - sl.clientHeight > 2;
      if (scrolls) sl.setAttribute('tabindex', '0'); else sl.removeAttribute('tabindex');
      var more = sl.scrollHeight - sl.scrollTop - sl.clientHeight > 12;
      if (area.classList.contains('more') !== more) area.classList.toggle('more', more);
    }

    /* Wide screens: fit the slide into the full area above the bottom navigation. */
    function fit() {
      var a = document.querySelector('.area');
      if (!a) return;
      var s = window.innerWidth >= 900 ? Math.min(a.clientWidth / 1440, a.clientHeight / 764) : 1;
      document.documentElement.style.setProperty('--s', s.toFixed(4));
    }

    /* a polite, visually hidden line names the new slide for screen readers */
    var live = null, lastI = -1;
    function announce(i) {
      if (i === lastI) return;
      var first = lastI === -1; lastI = i;
      if (first) return;
      if (!live) {
        live = document.createElement('div');
        live.className = 'sr-only'; live.setAttribute('aria-live', 'polite'); live.setAttribute('aria-atomic', 'true');
        document.body.appendChild(live);
      }
      var sl = document.querySelectorAll('.sl')[i], h = sl && sl.querySelector('h1,h2');
      live.textContent = 'Slide ' + (i + 1) + ' of ' + n + (h ? ': ' + h.textContent : '');
    }

    return {
      init: function () {
        fit();
        var h = parseInt((location.hash || '').slice(1), 10);
        var deck = document.querySelector('.deck');
        if (deck) deck.classList.add('no-anim');
        return h >= 1 && h <= n ? { i: h - 1 } : {};
      },
      after: function (vals, c) {
        latest = vals; comp = c;
        var i = c.state.i;
        announce(i);
        Array.prototype.forEach.call(document.querySelectorAll('.sl'), function (el, k) {
          var on = k === i;
          if (el.inert === on) el.inert = !on;
          el.setAttribute('aria-hidden', on ? 'false' : 'true');
        });
        updateMore(); setTimeout(updateMore, 120); setTimeout(updateMore, 900);
        var hash = '#' + (i + 1);
        if (lastHash === '') lastHash = location.hash || '#1';
        if (hash !== lastHash) { lastHash = hash; try { history.replaceState(null, '', hash); } catch (e) {} }
        var deck = document.querySelector('.deck');
        if (deck && deck.classList.contains('no-anim')) {
          requestAnimationFrame(function () { requestAnimationFrame(function () { deck.classList.remove('no-anim'); }); });
        }
      },
      onKey: function (e, vals, c) {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
        var t = e.target;
        if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); vals.goNext(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); vals.goPrev(); }
      },
      ready: function (handle) {
        setupSwipe();
        fit(); window.addEventListener('resize', fit); window.addEventListener('load', fit);
        document.querySelector('.track').addEventListener('scroll', updateMore, true);
        window.addEventListener('resize', updateMore);
        window.addEventListener('load', updateMore);
        window.addEventListener('hashchange', function () {
          var h = parseInt((location.hash || '').slice(1), 10);
          if (h >= 1 && h <= n && handle.comp.state.i !== h - 1) handle.comp.setState({ i: h - 1 });
        });
      }
    };
  };
})();
