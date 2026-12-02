/*
 * dc.js · a tiny state-to-DOM binder (vanilla JS, no dependencies).
 *
 * Each page ships its markup already rendered for the initial state, so it reads
 * correctly before any script runs. This file only keeps the DOM in step with the
 * page's `Component` (state + renderVals) after that.
 *
 *   data-t="name"           text content
 *   data-if="name"          shown / hidden
 *   data-b-<attr>="tpl"     attribute template, {{name}} filled from renderVals()
 *   data-on-click="name"    click handler  (vals[name])
 */
(function () {
  'use strict';

  function DCLogic() { this.state = {}; this.__render = null; }
  DCLogic.prototype.setState = function (patch) {
    Object.assign(this.state, patch);
    if (this.__render) this.__render();
  };

  function str(v) {
    if (v == null || typeof v === 'function') return '';
    return String(v);
  }

  function mount(Component, opts) {
    opts = opts || {};
    var comp = new Component();
    if (opts.init) Object.assign(comp.state, opts.init());

    var binds = Array.prototype.map.call(document.querySelectorAll('[data-bind]'), function (el) {
      var a = [];
      Array.prototype.forEach.call(el.attributes, function (at) {
        if (at.name.indexOf('data-b-') === 0) a.push([at.name.slice(7), at.value]);
      });
      return { el: el, a: a };
    });
    var texts = Array.prototype.slice.call(document.querySelectorAll('[data-t]'));
    var ifs = Array.prototype.slice.call(document.querySelectorAll('[data-if]'));
    var vals = {};
    var hole = /\{\{\s*(\w+)\s*\}\}/g;

    function render() {
      vals = comp.renderVals();
      texts.forEach(function (el) {
        var t = str(vals[el.getAttribute('data-t')]);
        if (el.textContent !== t) el.textContent = t;
      });
      ifs.forEach(function (el) {
        var show = !!vals[el.getAttribute('data-if')];
        if (el.hidden === show) el.hidden = !show;
      });
      binds.forEach(function (b) {
        b.a.forEach(function (pair) {
          var v = pair[1].replace(hole, function (m, k) { return str(vals[k]); });
          if (b.el.getAttribute(pair[0]) !== v) b.el.setAttribute(pair[0], v);
        });
      });
      if (opts.after) opts.after(vals, comp);
    }
    comp.__render = render;

    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-on-click]');
      if (!el) return;
      var f = vals[el.getAttribute('data-on-click')];
      if (typeof f === 'function') { if (el.tagName === 'A') e.preventDefault(); f(e); }
    });
    document.addEventListener('keydown', function (e) {
      var el = e.target;
      if ((e.key === 'Enter' || e.key === ' ') && el.matches && el.matches('[role="button"][data-on-click]')) {
        e.preventDefault(); el.click(); return;
      }
      if (opts.onKey) opts.onKey(e, vals, comp);
    });

    render();
    return { comp: comp, render: render, vals: function () { return vals; } };
  }

  /* Phones: the screens scroll with the wheel and touch; with a mouse they can also be dragged (the cursor says so). */
  function phoneDrag() {
    var down = null, moved = false;
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      var scr = e.target.closest('.dv .scr');
      if (!scr) return;
      down = { scr: scr, y: e.clientY, top: scr.scrollTop }; moved = false;
    });
    document.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dy = e.clientY - down.y;
      if (Math.abs(dy) > 4) { moved = true; down.scr.style.cursor = 'grabbing'; }
      if (moved) down.scr.scrollTop = down.top - dy;
    });
    function up() { if (down) { down.scr.style.cursor = ''; down = null; } }
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
    document.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  }
  phoneDrag();

  window.DCLogic = DCLogic;
  window.DC = { mount: mount };
})();
