/* Rain + "Distant storm" sound for the overcast meadow (preview, ?g=7), with a live settings panel.
   Rain is drawn behind the content; sound is generated with Web Audio (no files). */
(function () {
  if (!/[?&]g=7\b/.test(location.search)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // settings (defaults = the original "Distant storm")
  var DEF = { volume: 0.14, rain: 0.18, hiss: 0.6, drops: 0.09, wind: 0.14, warmth: 0.04, space: 0.06, thunder: 0.91, every: 10, visual: 1 };
  var S = {}, k;
  for (k in DEF) S[k] = DEF[k];
  try { var saved = JSON.parse(localStorage.getItem('meadowStorm2') || 'null'); if (saved) for (k in DEF) if (typeof saved[k] === 'number') S[k] = saved[k]; } catch (e) {}
  function save() { try { localStorage.setItem('meadowStorm2', JSON.stringify(S)); } catch (e) {} }

  // ---------- rain on screen ----------
  // Far drops fall behind the page. Near drops fall in front of it and land on the tops of the heading words,
  // the subheading, chips, card edges and section panels: a small splash, then a bead that fades.
  function mk(cls, z) { var c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); return c; }
  var back = mk('meadow-rain'), front = mk('meadow-rain meadow-rain-front');
  var bx = back.getContext('2d'), fx = front.getContext('2d'), W = 0, Hh = 0, dpr = Math.min(devicePixelRatio || 1, 1.5), drops = [], parts = [], beads = [];
  function size() { W = innerWidth; Hh = innerHeight; [[back, bx], [front, fx]].forEach(function (p) { p[0].width = W * dpr; p[0].height = Hh * dpr; p[1].setTransform(dpr, 0, 0, dpr, 0, 0); }); dirty = true; }
  var dirty = true; size(); addEventListener('resize', size); addEventListener('scroll', function () { dirty = true; }, { passive: true });
  var N = W < 700 ? 170 : 360;
  function seed(d, top) { d.x = Math.random() * (W + 240) - 120; d.y = top ? -Math.random() * Hh * 0.5 : Math.random() * Hh; d.z = Math.random(); d.near = d.z > 0.55;
    d.len = 10 + d.z * 22; d.v = 520 + d.z * 620; d.a = 0.05 + d.z * 0.17; d.dark = d.near ? Math.random() < 0.7 : Math.random() < 0.35; d.py = d.y; }
  for (var i = 0; i < N; i++) { var dd = {}; seed(dd, false); drops.push(dd); }
  // surfaces the rain can land on
  var SURF = [], wordEls = [];
  function collectWords() {
    wordEls = [];
    document.querySelectorAll('#top h1 .ln, #top .sub, #experience h2, #about p, .ct-title, .wk .cv [style*="--CARDT"]').forEach(function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { var re = /\S+/g, m; while ((m = re.exec(n.data))) { var r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); wordEls.push({ r: r, hero: !!el.closest('#top') }); } }
    });
  }
  function surfaces() {
    SURF = []; var edge = 1e9, wk = document.getElementById('work'); if (wk) edge = wk.getBoundingClientRect().top - 30;  // where the grass begins
    wordEls.forEach(function (w) { var b = w.r.getBoundingClientRect(); if (b.width < 4 || b.bottom < 0 || b.top > Hh) return; if (w.hero && b.bottom > edge) return;
      SURF.push({ l: b.left + 2, r: b.right - 2, t: b.top + b.height * 0.3, el: w.r, k: 'w' }); });
    document.querySelectorAll('.wk .cv, .lift-eyebrow, .wk .cv span[style*="border-radius:999px"], #experience, #about, #contact, .ct-card, .nav-links').forEach(function (el) {
      var b = el.getBoundingClientRect(); if (b.width < 4 || b.bottom < 0 || b.top > Hh || b.right < 0 || b.left > W) return;
      if (el.classList.contains('lift-eyebrow') && b.bottom > edge) return;
      var rad = Math.min(28, b.height / 2); SURF.push({ l: b.left + rad * 0.6, r: b.right - rad * 0.6, t: b.top, el: el, k: 'e' });
    });
    dirty = false;
  }
  function splash(x, y, s) {
    var n = 3 + Math.floor(Math.random() * 4);
    for (var i = 0; i < n && parts.length < 500; i++) parts.push({ x: x, y: y, vx: (Math.random() * 2 - 1) * 90, vy: -(50 + Math.random() * 120), life: 0.28 + Math.random() * 0.2, t: 0, r: 0.7 + Math.random() * 0.8 });
    parts.push({ ring: 1, x: x, y: y, t: 0, life: 0.28 });
    if (beads.length < 160 && Math.random() < 0.45) { var ref = s.el.getBoundingClientRect ? s.el.getBoundingClientRect() : null;
      if (ref) beads.push({ el: s.el, dx: x - ref.left, dy: y - ref.top, t: 0, life: 1.8 + Math.random() * 1.8, r: 1.1 + Math.random() * 1.2, slide: Math.random() < 0.3 ? 6 + Math.random() * 10 : 0 }); }
  }
  var last = performance.now(), gustT = 0, flash = 0, frameN = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now; gustT += dt; frameN++;
    if (dirty || frameN % 20 === 0) surfaces();
    var wind = 0.06 + S.wind * 0.3 + Math.sin(gustT * 0.35) * 0.05 * (0.3 + S.wind) + Math.sin(gustT * 1.3) * 0.015;
    bx.clearRect(0, 0, W, Hh); fx.clearRect(0, 0, W, Hh); bx.lineCap = fx.lineCap = 'round';
    var shown = Math.floor(drops.length * S.visual);
    for (var i = 0; i < shown; i++) {
      var d = drops[i]; d.py = d.y; d.y += d.v * dt; d.x += d.v * wind * dt;
      if (d.near) { for (var j = 0; j < SURF.length; j++) { var sf = SURF[j]; if (d.x > sf.l && d.x < sf.r && d.py < sf.t && d.y >= sf.t) { splash(d.x, sf.t, sf); seed(d, true); break; } } }
      if (d.y - d.len > Hh || d.x > W + 140) seed(d, true);
      var c = d.near ? fx : bx;
      c.strokeStyle = d.dark ? 'rgba(70,86,108,' + (d.a * (d.near ? 0.55 : 0.7)).toFixed(3) + ')' : 'rgba(255,255,255,' + Math.min(0.5, d.a * 1.6).toFixed(3) + ')';
      c.lineWidth = 0.6 + d.z * 0.7; c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x - d.len * wind, d.y - d.len); c.stroke();
    }
    // splashes
    for (i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; } var f = 1 - p.t / p.life;
      if (p.ring) { fx.strokeStyle = 'rgba(90,108,132,' + (0.35 * f).toFixed(3) + ')'; fx.lineWidth = 0.8; fx.beginPath(); fx.ellipse(p.x, p.y, 1 + 7 * (1 - f), 0.6 + 1.6 * (1 - f), 0, 0, 6.283); fx.stroke(); continue; }
      p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      fx.fillStyle = 'rgba(120,140,165,' + (0.6 * f).toFixed(3) + ')'; fx.beginPath(); fx.arc(p.x, p.y, p.r, 0, 6.283); fx.fill(); }
    // beads: a tiny drop of water resting where rain landed, some slide down a little, then fade
    for (i = beads.length - 1; i >= 0; i--) { var bd = beads[i]; bd.t += dt; if (bd.t > bd.life) { beads.splice(i, 1); continue; }
      var rb = bd.el.getBoundingClientRect(), fb = Math.min(1, bd.t * 6) * (1 - Math.max(0, (bd.t - bd.life * 0.6) / (bd.life * 0.4)));
      var x = rb.left + bd.dx, y = rb.top + bd.dy + bd.slide * Math.min(1, bd.t / bd.life) - bd.r * 0.6;
      fx.fillStyle = 'rgba(110,130,158,' + (0.28 * fb).toFixed(3) + ')'; fx.beginPath(); fx.ellipse(x, y, bd.r * 1.15, bd.r, 0, 0, 6.283); fx.fill();
      fx.fillStyle = 'rgba(255,255,255,' + (0.85 * fb).toFixed(3) + ')'; fx.beginPath(); fx.arc(x - bd.r * 0.35, y - bd.r * 0.35, bd.r * 0.38, 0, 6.283); fx.fill(); }
    if (flash > 0.001) { bx.fillStyle = 'rgba(255,255,255,' + (flash * 0.18).toFixed(3) + ')'; bx.fillRect(0, 0, W, Hh); flash *= Math.pow(0.02, dt); }
    requestAnimationFrame(frame);
  }
  if (!reduce) { var go = function () { collectWords(); requestAnimationFrame(frame); }; if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go(); }

  // ---------- sound ----------
  var AC = window.AudioContext || window.webkitAudioContext;
  var ac = null, master = null, mix = null, warmF = null, wet = null, G = {}, thunderTimer = 0, on = false, brown = null;
  function noiseBuffer(sec, kind) {
    var n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, n, ac.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch), l = 0, b0 = 0, b1 = 0, b2 = 0;
      for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1;
        if (kind === 'brown') { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.2; }
        else if (kind === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11; }
        else d[i] = w * 0.5; }
      var dl = d[n - 1] - d[0]; for (var q = 0; q < n; q++) d[q] -= dl * q / n; }
    return b;
  }
  function dropBuffer(sec, density) {
    var sr = ac.sampleRate, n = Math.floor(sr * sec), b = ac.createBuffer(2, n, sr);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch), count = Math.floor(sec * density);
      for (var k = 0; k < count; k++) { var t0 = Math.floor(Math.random() * n), f = 1500 + Math.random() * 2600, amp = Math.pow(Math.random(), 2.2) * 0.5,
          len = Math.floor(sr * (0.004 + Math.random() * 0.012)), ph = Math.random() * 6.28;
        for (var j = 0; j < len && t0 + j < n; j++) { var e = Math.exp(-j / (len * 0.25)); d[t0 + j] += Math.sin(ph + 6.2832 * f * j / sr) * amp * e + (Math.random() * 2 - 1) * amp * 0.3 * e; } } }
    return b;
  }
  function loop(buf, rate) { var s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate || 1; return s; }
  function lfo(freq, depth, param) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = freq; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); return g; }
  function warmHz() { return 14000 * Math.pow(1500 / 14000, S.warmth); }
  function setLive(k) {
    if (!ac) return; var t = ac.currentTime;
    if (k === 'volume') master.gain.setTargetAtTime(on ? S.volume : 0, t, 0.15);
    if (k === 'rain' || k === 'hiss') { G.rain.gain.setTargetAtTime(S.rain, t, 0.2); G.rainL.gain.setTargetAtTime(S.rain * 0.12, t, 0.2); G.hiss.gain.setTargetAtTime(S.rain * S.hiss, t, 0.2); }
    if (k === 'drops') { G.d1.gain.setTargetAtTime(S.drops, t, 0.2); G.d2.gain.setTargetAtTime(S.drops * 0.7, t, 0.2); }
    if (k === 'wind') { G.wind.gain.setTargetAtTime(S.wind, t, 0.3); G.windL.gain.setTargetAtTime(S.wind * 0.45, t, 0.3); G.whistle.gain.setTargetAtTime(S.wind * 0.05, t, 0.3); }
    if (k === 'warmth') warmF.frequency.setTargetAtTime(warmHz(), t, 0.2);
    if (k === 'space') wet.gain.setTargetAtTime(S.space * 0.6, t, 0.2);
  }
  function thunderNow() {
    if (!ac || !on) return; var s = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    s.buffer = brown; lp.type = 'lowpass'; lp.frequency.value = 140; s.connect(lp); lp.connect(g); g.connect(mix);
    var peak = Math.max(0.0001, 0.9 * S.thunder); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 1.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 6.5);
    s.start(t); s.stop(t + 6.6); if (!reduce && S.thunder > 0.05) flash = Math.min(1, 0.4 + S.thunder * 0.4);
  }
  function scheduleThunder(first) { clearTimeout(thunderTimer); if (!on || S.thunder <= 0.01) return;
    thunderTimer = setTimeout(function () { thunderNow(); scheduleThunder(); }, first ? 6000 : (S.every * (0.7 + Math.random() * 0.6)) * 1000); }
  function startAudio() {
    if (!AC) return;
    if (!ac) {
      ac = new AC(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      warmF = ac.createBiquadFilter(); warmF.type = 'lowpass'; warmF.frequency.value = warmHz(); warmF.Q.value = 0.5; warmF.connect(master);
      mix = ac.createGain(); var dry = ac.createGain(); mix.connect(dry); dry.connect(warmF);
      var len = Math.floor(ac.sampleRate * 3), ir = ac.createBuffer(2, len, ac.sampleRate);
      for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3) * 0.5; }
      var conv = ac.createConvolver(); conv.buffer = ir; wet = ac.createGain(); wet.gain.value = S.space * 0.6; mix.connect(conv); conv.connect(wet); wet.connect(warmF);
      var white = noiseBuffer(4, 'white'), pink = noiseBuffer(5, 'pink'); brown = noiseBuffer(6, 'brown');
      var s1 = loop(pink), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500; lp.type = 'lowpass'; lp.frequency.value = 7000;
      G.rain = ac.createGain(); G.rain.gain.value = S.rain; s1.connect(hp); hp.connect(lp); lp.connect(G.rain); G.rain.connect(mix); s1.start();
      G.rainL = lfo(0.07, S.rain * 0.12, G.rain.gain);
      var s2 = loop(white, 0.97), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 5200; bp.Q.value = 0.6;
      G.hiss = ac.createGain(); G.hiss.gain.value = S.rain * S.hiss; s2.connect(bp); bp.connect(G.hiss); G.hiss.connect(mix); s2.start();
      [['d1', 3.7, 1, -0.35], ['d2', 5.3, 0.93, 0.35]].forEach(function (p, i) { var s = loop(dropBuffer(p[1], 260), p[2]); G[p[0]] = ac.createGain(); G[p[0]].gain.value = S.drops * (i ? 0.7 : 1);
        s.connect(G[p[0]]); if (ac.createStereoPanner) { var pn = ac.createStereoPanner(); pn.pan.value = p[3]; G[p[0]].connect(pn); pn.connect(mix); } else G[p[0]].connect(mix); s.start(ac.currentTime + i * 0.37); });
      var sw = loop(brown), lw = ac.createBiquadFilter(); lw.type = 'lowpass'; lw.Q.value = 2.5; lw.frequency.value = 380; G.wind = ac.createGain(); G.wind.gain.value = S.wind;
      sw.connect(lw); lw.connect(G.wind); G.wind.connect(mix); sw.start(); lfo(0.06, 260, lw.frequency); G.windL = lfo(0.045, S.wind * 0.45, G.wind.gain);
      var sw2 = loop(white, 0.5), bw = ac.createBiquadFilter(); bw.type = 'bandpass'; bw.Q.value = 9; bw.frequency.value = 620; G.whistle = ac.createGain(); G.whistle.gain.value = S.wind * 0.05;
      sw2.connect(bw); bw.connect(G.whistle); G.whistle.connect(mix); sw2.start(); lfo(0.03, 180, bw.frequency);
    }
    if (ac.state === 'suspended') ac.resume();
    master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(S.volume, ac.currentTime, 0.8);
    scheduleThunder(true);
  }
  function stopAudio() { if (!ac) return; clearTimeout(thunderTimer); master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(0, ac.currentTime, 0.35); }

  // ---------- controls: sound button + settings panel ----------
  var ROWS = [
    ['volume', 'Volume', 0, 0.8, 0.01], ['rain', 'Rain', 0, 1.2, 0.01], ['hiss', 'Rain brightness', 0, 0.6, 0.01], ['drops', 'Raindrops', 0, 1.2, 0.01],
    ['wind', 'Wind', 0, 1, 0.01], ['warmth', 'Warmth (softer)', 0, 1, 0.01], ['space', 'Open-air echo', 0, 1, 0.01],
    ['thunder', 'Thunder loudness', 0, 1.6, 0.01], ['every', 'Thunder every', 10, 90, 1], ['visual', 'Rain on screen', 0, 1, 0.01]
  ];
  var wrap = document.createElement('div'); wrap.className = 'snd';
  wrap.innerHTML = '<div class="snd-panel" id="sndPanel" role="group" aria-label="Sound settings" hidden><div class="snd-h">Distant storm settings</div>' +
    ROWS.map(function (r) { return '<label class="snd-r"><span>' + r[1] + '</span><input type="range" data-k="' + r[0] + '" min="' + r[2] + '" max="' + r[3] + '" step="' + r[4] + '"><output data-o="' + r[0] + '"></output></label>'; }).join('') +
    '<div class="snd-a"><button type="button" class="snd-t">Thunder now</button><button type="button" class="snd-reset">Reset</button><button type="button" class="snd-copy">Copy settings</button></div>' +
    '<textarea class="snd-out" readonly rows="2" aria-label="Your settings"></textarea></div>' +
    '<button type="button" class="snd-g" aria-expanded="false" aria-controls="sndPanel" aria-label="Sound settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg></button>' +
    '<button type="button" class="snd-b" aria-pressed="false" aria-label="Play nature sound"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="spk" d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path class="w1" d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path class="w2" d="M18 6.8a7.4 7.4 0 0 1 0 10.4"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button>';
  document.body.appendChild(wrap);
  var btn = wrap.querySelector('.snd-b'), gear = wrap.querySelector('.snd-g'), panel = wrap.querySelector('.snd-panel'), outTxt = wrap.querySelector('.snd-out');
  function fmt(k) { return k === 'every' ? S[k] + ' s' : Math.round(S[k] * 100) + '%'; }
  function refresh() {
    wrap.querySelectorAll('input[type=range]').forEach(function (inp) { inp.value = S[inp.dataset.k]; });
    wrap.querySelectorAll('output').forEach(function (o) { o.textContent = fmt(o.dataset.o); });
    outTxt.value = JSON.stringify(S);
  }
  function paint() { wrap.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.setAttribute('aria-label', on ? 'Mute nature sound' : 'Play nature sound'); }
  wrap.querySelectorAll('input[type=range]').forEach(function (inp) {
    inp.addEventListener('input', function () { var k = inp.dataset.k; S[k] = parseFloat(inp.value); setLive(k); if (k === 'thunder' || k === 'every') scheduleThunder(); refresh(); save(); });
  });
  wrap.querySelector('.snd-t').addEventListener('click', function () { if (!on) { on = true; startAudio(); paint(); setTimeout(thunderNow, 400); } else thunderNow(); });
  wrap.querySelector('.snd-reset').addEventListener('click', function () { for (var k in DEF) { S[k] = DEF[k]; setLive(k); } scheduleThunder(); refresh(); save(); });
  wrap.querySelector('.snd-copy').addEventListener('click', function (e) {
    outTxt.select(); var b = e.currentTarget;
    var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy settings'; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(outTxt.value).then(done, done); else done();
  });
  gear.addEventListener('click', function () { var open = panel.hidden; panel.hidden = !open; gear.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  btn.addEventListener('click', function () { on = !on; if (on) startAudio(); else stopAudio(); paint(); });
  document.addEventListener('visibilitychange', function () { if (!ac) return; if (document.hidden) ac.suspend(); else if (on) ac.resume(); });
  refresh(); paint();
})();
