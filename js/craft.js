/* Hero: "craft" plays with the visitor.
   The letters start a little out of place in the AI gradient. A cursor labelled "Sumeet" picks each one up (it turns blue as he
   touches it), sets it in line and draws the frame. Tap the word and it knocks them loose again; drag a corner of the frame to give
   them room, and he comes back to tidy up. Reduced motion: the finished word and frame, no loop. */
(function () {
  'use strict';
  var hl = document.querySelector('.hl-pen'), stage = document.getElementById('top');
  var root = document.documentElement;
  function release() { root.classList.remove('cp-pending'); }
  if (!hl || !stage) { release(); return; }
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CANCEL = { cancelled: true };
  var easeIO = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, p) { return a + (b - a) * p; };
  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }

  // if the stylesheet is stale or missing, leave the plain headline alone
  var probe = document.createElement('div'); probe.className = 'cp-layer'; stage.appendChild(probe);
  var okCss = getComputedStyle(probe).position === 'absolute'; stage.removeChild(probe);
  if (!okCss) { release(); return; }

  // the word stays in the headline, invisible, so the letters can be measured in place and the heading still reads "craft"
  var word = 'craft';
  [].slice.call(hl.childNodes).forEach(function (n) { hl.removeChild(n); });
  hl.classList.add('cp');
  var slotEls = word.split('').map(function (ch) { var s = el('span', 'cs', hl); s.setAttribute('aria-hidden', 'true'); s.textContent = ch; return s; });
  var sr = el('span', 'srt', hl); sr.textContent = word;

  var layer = el('div', 'cp-layer', stage); layer.setAttribute('aria-hidden', 'false');
  var fragments = el('div', 'cp-fragments', layer); fragments.setAttribute('aria-hidden', 'true');
  var breaking = false, releaseTimer = 0, looseOffsets = null;
  var ready = false, tweens = [], token = 0, timer = 0, visible = true, started = false, last = performance.now();
  var cur = { x: 0, y: 0 }, frame = null, frameOn = false, drag = null, spread = 0, W = 0, H = 0, fs = 72;
  var slots, home, ink, gT, gB, gX, base;

  var frameEl = el('div', 'cp-frame', layer); frameEl.tabIndex = 0; frameEl.setAttribute('role', 'button');
  frameEl.setAttribute('aria-label', 'craft. Press Enter to knock the letters loose.');
  ['tl', 'tr', 'bl', 'br'].forEach(function (c) { var h = el('i', 'h', frameEl); h.dataset.c = c; h.setAttribute('aria-hidden', 'true'); });
  var letters = word.split('').map(function (ch, i) {
    var e = el('span', 'cp-L', layer); e.setAttribute('aria-hidden', 'true');
    el('span', 'g', e).textContent = ch; el('span', 'b', e).textContent = ch;
    return { el: e, i: i, x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0, rx: 0, ry: 0, rr: 0, state: 'free', blue: false, ph: rand(0, 6.28), gx: 0, gy: 0, w: 0 };
  });
  var curEl = el('div', 'crafter', layer); curEl.setAttribute('aria-hidden', 'true');
  curEl.innerHTML = '<svg viewBox="0 0 26 26"><path d="M3 2l17 8.5-7.2 2.3L9.6 20z" fill="#2F5BFF" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><b>Sumeet</b>';

  // ------------------------------------------------------------ geometry
  function layout() {
    var s = stage.getBoundingClientRect(), cs = getComputedStyle(hl);
    W = s.width; H = s.height; fs = parseFloat(cs.fontSize);
    var tx = 0, ty = 0;
    for (var a = hl; a && a !== stage && a !== document.body; a = a.parentElement) {
      var tr = getComputedStyle(a).transform;
      if (tr && tr !== 'none') { var mt = new DOMMatrix(tr); tx += mt.m41; ty += mt.m42; }
    }
    slots = slotEls.map(function (sp) { var r = sp.getBoundingClientRect(); return { x: r.left - s.left - tx, y: r.top - s.top - ty, w: r.width, h: r.height }; });
    letters.forEach(function (l, i) { l.w = slots[i].w; var e = l.el; e.style.fontSize = fs + 'px'; e.style.width = slots[i].w + 'px'; e.style.height = slots[i].h + 'px'; });
    var ctx = document.createElement('canvas').getContext('2d'); ctx.font = '600 ' + fs + 'px Onest';
    var m = ctx.measureText(word), mx = ctx.measureText('x');
    var box = slots[0].h, asc = m.fontBoundingBoxAscent || fs * .95, desc = m.fontBoundingBoxDescent || fs * .25;
    base = (box - (asc + desc)) / 2 + asc;
    gT = base - m.actualBoundingBoxAscent; gB = base + m.actualBoundingBoxDescent; gX = base - mx.actualBoundingBoxAscent;
    ink = word.split('').map(function (ch, i) { var mm = ctx.measureText(ch); return { l: slots[i].x - mm.actualBoundingBoxLeft, r: slots[i].x + mm.actualBoundingBoxRight }; });
    var x0 = ink[0].l, x1 = ink[4].r;
    home = { x: x0 - .09 * fs, y: slots[0].y + gT - .1 * fs, w: (x1 - x0) + .18 * fs, h: (gB - gT) + .17 * fs };
  }
  // the area the letters may use: the frame, or a little more than the word when there is no frame
  function bounds() {
    if (frameOn && frame) return { x: frame.x + .06 * fs, y: frame.y + .06 * fs, w: frame.w - .12 * fs, h: frame.h - .12 * fs };
    return { x: home.x - .1 * fs, y: home.y - .22 * fs, w: home.w + .2 * fs, h: home.h + .5 * fs };
  }
  function setBlue(l, v) { if (l.blue === v) return; l.blue = v; l.el.classList.toggle('blue', v); }
  // new loose positions: the letters stay in order, only a little out of place
  function knock(strength) {
    var b = bounds(), n = letters.length;
    letters.forEach(function (l, i) {
      var s = slots[i], inkW = ink[i].r - ink[i].l, tx, ty;
      if (frameOn && frame && (frame.w > home.w + .3 * fs || frame.h > home.h + .3 * fs)) {
        var cx = b.x + (i + .5) * b.w / n + rand(-.12, .12) * fs;
        tx = cx - (ink[i].l + inkW / 2 - s.x);
        ty = rand(b.y - gT, b.y + b.h - gB);
      } else {
        tx = s.x + rand(-.17, .17) * fs * strength; ty = s.y + rand(-.26, .26) * fs * strength;
      }
      tx = clamp(tx, b.x - (ink[i].l - s.x), Math.max(b.x - (ink[i].l - s.x), b.x + b.w - (ink[i].r - s.x)));
      ty = clamp(ty, b.y - gT, Math.max(b.y - gT, b.y + b.h - gB));
      if (i > 0) { var prev = letters[i - 1], gap = .06 * fs, pr = prev.tx + (ink[i - 1].r - slots[i - 1].x); if (tx + (ink[i].l - s.x) < pr + gap) tx = pr + gap - (ink[i].l - s.x); }
      if (l.state === 'set') { l.x = s.x; l.y = s.y; l.r = 0; }
      l.tx = tx; l.ty = ty; l.tr = rand(-13, 13) * (strength > .5 ? 1 : .6);
      l.state = 'free'; setBlue(l, false);
    });
  }

  // ------------------------------------------------------------ time
  function tween(ms, fn, ease) { var tk = token; return new Promise(function (res, rej) { tweens.push({ t0: performance.now(), d: ms, fn: fn, ease: ease || easeIO, res: res, rej: rej, tk: tk }); }); }
  function wait(ms) { return tween(ms, function () {}, function (t) { return t; }); }
  function clearFragments() {
    [].slice.call(fragments.children).forEach(function (piece) { piece.getAnimations().forEach(function (animation) { animation.cancel(); }); piece.remove(); });
  }
  function cancel() { token++; clearTimeout(timer); clearTimeout(releaseTimer); breaking = false; clearFragments(); var t = tweens; tweens = []; t.forEach(function (x) { x.rej(CANCEL); }); }
  function later(ms) { var tk = token; clearTimeout(timer); timer = setTimeout(function () { if (tk === token) run(); }, ms); }
  function moveTo(target, ms) { var sx = cur.x, sy = cur.y; return tween(ms, function (p) { var t = target(); cur.x = lerp(sx, t.x, p); cur.y = lerp(sy, t.y, p); }); }

  function idle() { return !tweens.length && !drag && letters.every(function (l) { return l.state === 'set'; }); }
  function tick(now) {
    var dt = Math.min(.034, (now - last) / 1000); last = now;
    if (visible && ready) {
      var live = tweens.slice();
      for (var i = 0; i < live.length; i++) {
        var t = live[i], p = Math.min(1, (now - t.t0) / t.d);
        t.fn(t.ease(p));
        if (p >= 1) { tweens.splice(tweens.indexOf(t), 1); t.res(); }
      }
      if (!idle()) { step(dt, now); render(); }
    }
    requestAnimationFrame(tick);
  }
  // loose letters ease toward their targets and sway a little; no random jitter
  function step(dt, now) {
    letters.forEach(function (l) {
      if (l.state === 'free') {
        var k = 1 - Math.exp(-dt * 5);
        l.x += (l.tx - l.x) * k; l.y += (l.ty - l.y) * k; l.r += (l.tr - l.r) * k;
        l.rx = l.x + Math.sin(now / 1300 + l.ph) * .014 * fs; l.ry = l.y + Math.cos(now / 1700 + l.ph) * .02 * fs; l.rr = l.r + Math.sin(now / 1900 + l.ph) * 1.6;
      } else if (l.state === 'held') {
        l.x = cur.x + l.gx; l.y = cur.y + l.gy; l.r *= Math.exp(-dt * 9); l.rx = l.x; l.ry = l.y; l.rr = l.r;
      } else { l.rx = l.x; l.ry = l.y; l.rr = l.r; }
    });
  }
  function render() {
    letters.forEach(function (l) { l.el.style.transform = 'translate3d(' + l.rx.toFixed(2) + 'px,' + l.ry.toFixed(2) + 'px,0) rotate(' + l.rr.toFixed(2) + 'deg)'; });
    if (frame) { var s = frameEl.style; s.transform = 'translate3d(' + frame.x + 'px,' + frame.y + 'px,0)'; s.width = Math.max(0, frame.w) + 'px'; s.height = Math.max(0, frame.h) + 'px'; }
    curEl.style.transform = 'translate3d(' + (cur.x - 3) + 'px,' + (cur.y - 2) + 'px,0)';
  }

  // ------------------------------------------------------------ Sumeet
  function showCursor() {
    if (curEl.classList.contains('on')) return;
    cur.x = home.x + home.w * .5; cur.y = Math.min(H - 30, home.y + home.h + 1.2 * fs);
    curEl.style.transform = 'translate3d(' + (cur.x - 3) + 'px,' + (cur.y - 2) + 'px,0)'; void curEl.offsetWidth; curEl.classList.add('on');
  }
  function hideCursor() { curEl.classList.remove('on'); }
  function exit() { var away = { x: home.x + home.w + .6 * fs, y: Math.min(H - 20, home.y + home.h + 1.1 * fs) }; return moveTo(function () { return away; }, 520).then(hideCursor); }

  async function placeOne(l) {
    var slot = slots[l.i];
    await moveTo(function () { return { x: l.rx + l.w * .55, y: l.ry + (gX + gB) / 2 }; }, 560);
    l.state = 'held'; l.gx = l.rx - cur.x; l.gy = l.ry - cur.y; setBlue(l, true);
    await moveTo(function () { return { x: slot.x - l.gx, y: slot.y - l.gy }; }, 520);
    l.state = 'set'; l.x = slot.x; l.y = slot.y; l.r = 0; l.rx = slot.x; l.ry = slot.y; l.rr = 0;
    await wait(80);
  }
  async function drawFrame() {
    await moveTo(function () { return { x: home.x, y: home.y }; }, 480);
    frame = { x: home.x, y: home.y, w: 0, h: 0 }; frameOn = false; frameEl.classList.remove('ready'); frameEl.classList.add('on');
    var ex = home.x + home.w, ey = home.y + home.h, sx = cur.x, sy = cur.y;
    await tween(640, function (p) { cur.x = lerp(sx, ex, p); cur.y = lerp(sy, ey, p); frame = { x: home.x, y: home.y, w: cur.x - home.x, h: cur.y - home.y }; });
    frame = { x: home.x, y: home.y, w: home.w, h: home.h }; frameOn = true; frameEl.classList.add('ready');
    await wait(240);
  }
  async function tightenFrame() {
    var f = frame, sx = f.x, sy = f.y, ex = f.x + f.w, ey = f.y + f.h;
    frameEl.classList.remove('ready');
    await moveTo(function () { return { x: frame.x, y: frame.y }; }, 380);
    await tween(460, function (p) { var x = lerp(sx, home.x, p), y = lerp(sy, home.y, p); frame = { x: x, y: y, w: ex - x, h: ey - y }; cur.x = x; cur.y = y; });
    await moveTo(function () { return { x: frame.x + frame.w, y: frame.y + frame.h }; }, 360);
    sx = frame.x; sy = frame.y; var bx = ex, by = ey;
    await tween(460, function (p) { var x = lerp(bx, home.x + home.w, p), y = lerp(by, home.y + home.h, p); frame = { x: sx, y: sy, w: x - sx, h: y - sy }; cur.x = x; cur.y = y; });
    frame = { x: home.x, y: home.y, w: home.w, h: home.h }; frameEl.classList.add('ready');
    await wait(200);
  }
  async function run() {
    if (reduced) { settle(); return; }
    try {
      showCursor(); await wait(250);
      var todo = letters.filter(function (l) { return l.state !== 'set'; });
      for (var k = 0; k < todo.length; k++) await placeOne(todo[k]);
      if (!frameOn) await drawFrame(); else await tightenFrame();
      spread = 0; await exit();
    } catch (e) { if (e !== CANCEL) throw e; }
  }
  function settle() {
    letters.forEach(function (l, i) { l.state = 'set'; l.x = l.rx = slots[i].x; l.y = l.ry = slots[i].y; l.r = l.rr = 0; setBlue(l, true); });
    frame = { x: home.x, y: home.y, w: home.w, h: home.h }; frameOn = true; frameEl.classList.add('on', 'ready'); render();
  }
  function begin() {
    letters.forEach(function (l, i) { l.x = l.rx = slots[i].x; l.y = l.ry = slots[i].y; l.r = l.rr = 0; });
    knock(1);
    looseOffsets = letters.map(function (l, i) { return { x: (l.tx - slots[i].x) / fs, y: (l.ty - slots[i].y) / fs, r: l.tr }; });
    later(1100);
  }
  function shatterFrame() {
    var f = frame, edges = [[[0, 0], [f.w, 0]], [[f.w, 0], [f.w, f.h]], [[f.w, f.h], [0, f.h]], [[0, f.h], [0, 0]]];
    var index = 0;
    edges.forEach(function (edge, side) {
      for (var n = 0; n < 5; n++) {
        var vertical = side % 2 === 1, length = (vertical ? f.h : f.w) / 5;
        var x = edge[0][0] + (edge[1][0] - edge[0][0]) * n / 5;
        var y = edge[0][1] + (edge[1][1] - edge[0][1]) * n / 5;
        var piece = el('i', 'cp-shard', fragments);
        piece.style.left = (f.x + x - (side === 2 ? length : 0)) + 'px';
        piece.style.top = (f.y + y - (side === 3 ? length : 0)) + 'px';
        piece.style.width = (vertical ? 1.5 : Math.max(1, length - .7)) + 'px';
        piece.style.height = (vertical ? Math.max(1, length - .7) : 1.5) + 'px';
        var cx = x + (vertical ? 0 : (side === 2 ? -1 : 1) * length / 2);
        var cy = y + (vertical ? (side === 3 ? -1 : 1) * length / 2 : 0);
        var dx = (cx - f.w / 2) * .45, dy = (cy - f.h / 2) * .65;
        var angle = (index % 2 ? 1 : -1) * (28 + index * 4);
        var animation = piece.animate([
          { transform: 'translate(0,0) rotate(0)', opacity: 1 },
          { transform: 'translate(' + dx * .4 + 'px,' + dy * .3 + 'px) rotate(' + angle * .4 + 'deg)', opacity: 1, offset: .35 },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + angle + 'deg)', opacity: 0 }
        ], { duration: 680, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
        animation.finished.then(function () { this.remove(); }.bind(piece), function () {});
        index++;
      }
    });
  }
  function releaseLetters() {
    breaking = false;
    knock(1);
    if (looseOffsets) letters.forEach(function (l, i) { l.tx = slots[i].x + looseOffsets[i].x * fs; l.ty = slots[i].y + looseOffsets[i].y * fs; l.tr = looseOffsets[i].r; });
    later(1600);
  }
  function knockLoose() {
    if (reduced || breaking) return;
    cancel(); hideCursor();
    var intact = frameOn && frame;
    if (intact) { breaking = true; shatterFrame(); }
    frameOn = false; frameEl.classList.remove('on', 'ready');
    if (intact) releaseTimer = setTimeout(releaseLetters, 180); else releaseLetters();
  }

  // ------------------------------------------------------------ input
  frameEl.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); knockLoose(); } });
  var down = null;
  layer.addEventListener('pointerdown', function (e) {
    if (breaking) return;
    var h = e.target.closest('.h');
    if (h && frameOn) {
      e.preventDefault(); h.setPointerCapture(e.pointerId); cancel(); hideCursor(); frameEl.classList.remove('ready');
      drag = { c: h.dataset.c, f: { x: frame.x, y: frame.y, w: frame.w, h: frame.h }, sx: e.clientX, sy: e.clientY };
      return;
    }
    if (e.target.closest('.cp-L, .cp-frame')) down = { x: e.clientX, y: e.clientY };
  });
  layer.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var d = drag, f = d.f, dx = e.clientX - d.sx, dy = e.clientY - d.sy, m = 8;
    var x0 = f.x, y0 = f.y, x1 = f.x + f.w, y1 = f.y + f.h;
    if (d.c.indexOf('l') > -1) x0 = clamp(f.x + dx, m, x1 - home.w); else x1 = clamp(x1 + dx, x0 + home.w, W - m);
    if (d.c.indexOf('t') > -1) y0 = clamp(f.y + dy, m, y1 - home.h); else y1 = clamp(y1 + dy, y0 + home.h, H - m);
    frame = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    var area = frame.w * frame.h;
    if (!spread && (frame.w > home.w + .25 * fs || frame.h > home.h + .25 * fs)) { spread = area; knock(1); }
    else if (spread && Math.abs(area - spread) > 1.4 * fs * fs) { spread = area; knock(1); }
  });
  function end(e) {
    if (drag) { drag = null; if (reduced) { frame = { x: home.x, y: home.y, w: home.w, h: home.h }; frameEl.classList.add('ready'); } else later(spread ? 1100 : 400); return; }
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) knockLoose();
    down = null;
  }
  layer.addEventListener('pointerup', end);
  layer.addEventListener('pointercancel', function () { down = null; if (drag) { drag = null; later(800); } });

  if ('IntersectionObserver' in window) new IntersectionObserver(function (ents) { ents.forEach(function (en) { visible = en.isIntersecting; }); }, { threshold: 0 }).observe(stage);
  var rt = 0;
  function relayout() { cancel(); hideCursor(); drag = null; layout(); if (!started) return; settle(); }
  if ('ResizeObserver' in window) {
    var lastW = 0;
    new ResizeObserver(function () { var w = stage.clientWidth; if (!ready || w === lastW) return; lastW = w; clearTimeout(rt); rt = setTimeout(relayout, 150); }).observe(stage);
  }
  function risen() {
    var anims = stage.getAnimations ? stage.getAnimations({ subtree: true }).filter(function (a) { return a.animationName === 'rise'; }) : [];
    return Promise.all(anims.map(function (a) { return a.finished.catch(function () {}); }));
  }
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (r) { setTimeout(r, ms); })]); }
  var fontReady = document.fonts && document.fonts.load
    ? Promise.all([document.fonts.load('600 72px Onest', 'craftabcx'), document.fonts.ready]) : Promise.resolve();
  withTimeout(fontReady.catch(function () {}), 2500)
    .then(function () { return withTimeout(risen(), 2000); })
    .then(function () {
      layout(); ready = true; started = true; lastW = stage.clientWidth;
      if (reduced) settle(); else begin();
      render(); layer.classList.add('on'); release();
      requestAnimationFrame(tick);
      // geometry can still move after first paint (late font swap, image or scrollbar shifts): measure again and settle if it did
      var moved = function () {
        if (!ready) return;
        var before = slots.map(function (q) { return q.x + ',' + q.y; }).join('|'), keep = { W: W, H: H, fs: fs };
        layout();
        var after = slots.map(function (q) { return q.x + ',' + q.y; }).join('|');
        if (before !== after) relayout();
      };
      window.addEventListener('load', function () { setTimeout(moved, 60); });
      if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { setTimeout(moved, 60); });
    });
  var lastW;
})();
