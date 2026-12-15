/* Rain + nature sound for the overcast meadow (preview). Active with ?g=7.
   Rain: a light 2D drizzle drawn behind the content. Sound: generated live with Web Audio (no files),
   four soundscapes to compare, a floating mute/unmute button at bottom right. */
(function () {
  if (!/[?&]g=7\b/.test(location.search)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- light rain ----------
  var cv = document.createElement('canvas'); cv.className = 'meadow-rain'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, Hh = 0, dpr = Math.min(devicePixelRatio || 1, 1.5), drops = [];
  function size() { W = innerWidth; Hh = innerHeight; cv.width = W * dpr; cv.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  var N = W < 700 ? 150 : 320;
  function seed(d, top) { d.x = Math.random() * (W + 200) - 100; d.y = top ? -Math.random() * Hh : Math.random() * Hh; d.z = Math.random();
    d.len = 10 + d.z * 22; d.v = 520 + d.z * 620; d.a = 0.05 + d.z * 0.17; d.dark = Math.random() < 0.35; }
  for (var i = 0; i < N; i++) { var d = {}; seed(d, false); drops.push(d); }
  var last = performance.now(), gustT = 0, rainLvl = 0.45;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now; gustT += dt;
    var wind = 0.16 + Math.sin(gustT * 0.35) * 0.06 + Math.sin(gustT * 1.3) * 0.02;
    ctx.clearRect(0, 0, W, Hh); ctx.lineCap = 'round';
    var lvl = window.__rainLevel == null ? 0.45 : window.__rainLevel; rainLvl += (lvl - rainLvl) * Math.min(1, dt * 1.5); var shown = Math.floor(drops.length * rainLvl);
    for (var i = 0; i < shown; i++) {
      var d = drops[i]; d.y += d.v * dt; d.x += d.v * wind * dt;
      if (d.y - d.len > Hh || d.x > W + 120) seed(d, true);
      ctx.strokeStyle = d.dark ? 'rgba(70,86,108,' + (d.a * 0.7).toFixed(3) + ')' : 'rgba(255,255,255,' + Math.min(0.5, d.a * 1.6).toFixed(3) + ')';
      ctx.lineWidth = 0.6 + d.z * 0.7;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.len * wind, d.y - d.len); ctx.stroke();
    }
    requestAnimationFrame(frame);
  }
  if (!reduce) requestAnimationFrame(frame);

  // ---------- sound engine (Web Audio, generated) ----------
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  var ac = null, master = null, verb = null, current = null, on = false, choice = 'drizzle';
  try { choice = localStorage.getItem('meadowSound2') || 'drizzle'; } catch (e) {}
  
  // rain: hush level, tone: how bright the hush is (Hz), drops: patter, pitch: drop pitch, wind: airflow,
  // birds: distant calls, thunder: far rumble, vis: how much rain is drawn on screen (0..1)
  var SOUNDS = {
    drizzle: { label: 'Soft drizzle', rain: 0.5, tone: 1800, drops: 0.18, pitch: 900, wind: 0, birds: 0, thunder: 0, vis: 0.45 },
    breeze: { label: 'Drizzle and breeze', rain: 0.4, tone: 1600, drops: 0.12, pitch: 850, wind: 0.32, birds: 0, thunder: 0, vis: 0.4 },
    grass: { label: 'Rain on grass', rain: 0.32, tone: 1300, drops: 0.45, pitch: 700, wind: 0.08, birds: 0, thunder: 0, vis: 0.6 },
    birds: { label: 'Rain and birdsong', rain: 0.3, tone: 1500, drops: 0.12, pitch: 900, wind: 0.1, birds: 1, thunder: 0, vis: 0.3 },
    wind: { label: 'Meadow wind', rain: 0, tone: 1400, drops: 0, pitch: 800, wind: 0.6, birds: 0.4, thunder: 0, vis: 0 },
    far: { label: 'Rain and far thunder', rain: 0.5, tone: 1500, drops: 0.15, pitch: 800, wind: 0.18, birds: 0, thunder: 1, vis: 0.7 }
  };
  if (!SOUNDS[choice]) choice = 'drizzle';
  window.__rainLevel = SOUNDS[choice].vis;
  function noiseBuffer(sec, kind) {
    var n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, n, ac.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch), last = 0, b0 = 0, b1 = 0, b2 = 0;
      for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1;
        if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
        else if (kind === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11; }
        else d[i] = w * 0.5; }
      var dl = d[n - 1] - d[0]; for (var q = 0; q < n; q++) d[q] -= dl * q / n; } // seamless loop, no click
    return b;
  }
  function dropBuffer(sec, density, pitch) { // soft, low, rounded taps at random times
    var sr = ac.sampleRate, n = Math.floor(sr * sec), b = ac.createBuffer(2, n, sr);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch), count = Math.floor(sec * density);
      for (var k = 0; k < count; k++) { var t0 = Math.floor(Math.random() * n), f = pitch * (0.7 + Math.random() * 1.1),
          amp = Math.pow(Math.random(), 2.6) * 0.35, len = Math.floor(sr * (0.018 + Math.random() * 0.03)), att = Math.floor(sr * 0.0025);
        for (var j = 0; j < len && t0 + j < n; j++) { var e = (j < att ? j / att : 1) * Math.exp(-(j - att) / (len * 0.3)); d[t0 + j] += Math.sin(6.2832 * f * (1 - 0.15 * j / len) * j / sr) * amp * e; } } }
    return b;
  }
  function loop(buf, rate) { var s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate || 1; return s; }
  function lfo(freq, depth, target, base) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = freq; g.gain.value = depth; o.connect(g); g.connect(target); target.value = base; o.start(); return o; }
  function makeVerb() { // a soft, open-air space so everything sits far away and calm
    var len = Math.floor(ac.sampleRate * 3.2), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) * 0.6; }
    var c = ac.createConvolver(); c.buffer = ir; var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; c.connect(lp); lp.connect(master); return c;
  }
  function build(cfg) {
    var out = ac.createGain(); out.gain.value = 0; var warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 3800; warm.Q.value = 0.5;
    out.connect(warm); warm.connect(master); var send = ac.createGain(); send.gain.value = 0.35; out.connect(send); send.connect(verb);
    var nodes = [], timers = [];
    var pink = noiseBuffer(7, 'pink'), brown = noiseBuffer(8, 'brown');
    if (cfg.rain) { // a warm, muffled hush rather than a hiss
      var s1 = loop(pink), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), lp2 = ac.createBiquadFilter(), g1 = ac.createGain();
      hp.type = 'highpass'; hp.frequency.value = 260; lp.type = 'lowpass'; lp.frequency.value = cfg.tone; lp2.type = 'lowpass'; lp2.frequency.value = cfg.tone * 1.3; g1.gain.value = cfg.rain;
      s1.connect(hp); hp.connect(lp); lp.connect(lp2); lp2.connect(g1); g1.connect(out); s1.start(); nodes.push(s1);
      nodes.push(lfo(0.05, cfg.rain * 0.18, g1.gain, cfg.rain), lfo(0.031, cfg.tone * 0.12, lp.frequency, cfg.tone));
    }
    if (cfg.drops) { // soft patter, two loops of different lengths so the pattern never repeats audibly
      [[4.3, 1], [6.1, 0.91]].forEach(function (p, i) { var s = loop(dropBuffer(p[0], 70 + cfg.drops * 160, cfg.pitch), p[1]), g = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
        g.gain.value = cfg.drops * (i ? 0.7 : 1); s.connect(g); if (pan) { pan.pan.value = i ? 0.4 : -0.4; g.connect(pan); pan.connect(out); } else g.connect(out); s.start(ac.currentTime + i * 0.37); nodes.push(s); });
    }
    if (cfg.wind) { // slow, breathing airflow through the grass
      var sw = loop(brown), lw = ac.createBiquadFilter(), gw = ac.createGain(); lw.type = 'lowpass'; lw.Q.value = 1.2;
      sw.connect(lw); lw.connect(gw); gw.connect(out); sw.start(); nodes.push(sw);
      nodes.push(lfo(0.045, 180, lw.frequency, 320), lfo(0.032, cfg.wind * 0.5, gw.gain, cfg.wind));
      var sr = loop(pink, 0.8), br = ac.createBiquadFilter(), gr = ac.createGain(); br.type = 'bandpass'; br.Q.value = 0.8; gr.gain.value = cfg.wind * 0.09; // grass rustle
      sr.connect(br); br.connect(gr); gr.connect(out); sr.start(); nodes.push(sr, lfo(0.06, 500, br.frequency, 1500), lfo(0.032, cfg.wind * 0.08, gr.gain, cfg.wind * 0.09));
    }
    if (cfg.birds) { // a few distant, soft calls now and then
      var call = function () {
        var t = ac.currentTime + 0.05, notes = 2 + Math.floor(Math.random() * 3), base = 2300 + Math.random() * 1300, pan = ac.createStereoPanner ? ac.createStereoPanner() : null, bus = ac.createGain();
        bus.gain.value = 0.05 * cfg.birds; if (pan) { pan.pan.value = Math.random() * 1.4 - 0.7; bus.connect(pan); pan.connect(out); } else bus.connect(out);
        for (var k = 0; k < notes; k++) { var o = ac.createOscillator(), g = ac.createGain(), st = t + k * (0.16 + Math.random() * 0.08), d = 0.09 + Math.random() * 0.07, f = base * (1 + (Math.random() - 0.4) * 0.25);
          o.type = 'sine'; o.frequency.setValueAtTime(f, st); o.frequency.exponentialRampToValueAtTime(f * (1.12 + Math.random() * 0.2), st + d * 0.6); o.frequency.exponentialRampToValueAtTime(f * 0.92, st + d);
          g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(1, st + 0.015); g.gain.exponentialRampToValueAtTime(0.001, st + d); o.connect(g); g.connect(bus); o.start(st); o.stop(st + d + 0.02); }
        timers.push(setTimeout(call, 4000 + Math.random() * 9000));
      };
      timers.push(setTimeout(call, 1500));
    }
    if (cfg.thunder) { // a very soft rumble far away every 25-50 s
      var rumble = function () { var s = ac.createBufferSource(), lp3 = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
        s.buffer = brown; lp3.type = 'lowpass'; lp3.frequency.value = 110; s.connect(lp3); lp3.connect(g); g.connect(out);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35, t + 2.2); g.gain.exponentialRampToValueAtTime(0.001, t + 8); s.start(t); s.stop(t + 8.1);
        timers.push(setTimeout(rumble, 25000 + Math.random() * 25000)); };
      timers.push(setTimeout(rumble, 7000));
    }
    out.gain.linearRampToValueAtTime(1, ac.currentTime + 3.5);
    return { stop: function () { timers.forEach(clearTimeout); var t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0, t + 1.5);
      setTimeout(function () { nodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); out.disconnect(); send.disconnect(); }, 1700); } };
  }
  function start() {
    if (!ac) { ac = new AC(); master = ac.createGain(); master.gain.value = 0.13; master.connect(ac.destination); verb = makeVerb(); }
    if (ac.state === 'suspended') ac.resume();
    if (current) current.stop(); current = build(SOUNDS[choice]); window.__rainLevel = SOUNDS[choice].vis;
  }
  function stop() { if (current) { current.stop(); current = null; } }

  // ---------- floating control ----------
  var wrap = document.createElement('div'); wrap.className = 'snd';
  var opts = Object.keys(SOUNDS).map(function (k) { return '<button type="button" class="snd-o" data-k="' + k + '" aria-pressed="false">' + SOUNDS[k].label + '</button>'; }).join('');
  wrap.innerHTML = '<div class="snd-list" role="group" aria-label="Choose a sound">' + opts + '</div>' +
    '<button type="button" class="snd-b" aria-pressed="false" aria-label="Play nature sound">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="spk" d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path class="w1" d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path class="w2" d="M18 6.8a7.4 7.4 0 0 1 0 10.4"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button>';
  document.body.appendChild(wrap);
  var btn = wrap.querySelector('.snd-b');
  function paint() {
    wrap.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.setAttribute('aria-label', on ? 'Mute nature sound' : 'Play nature sound');
    wrap.querySelectorAll('.snd-o').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === choice ? 'true' : 'false'); });
  }
  btn.addEventListener('click', function () { on = !on; if (on) start(); else stop(); paint(); });
  wrap.querySelectorAll('.snd-o').forEach(function (b) { b.addEventListener('click', function () {
    choice = b.dataset.k; try { localStorage.setItem('meadowSound2', choice); } catch (e) {}
    on = true; start(); paint(); }); });
  document.addEventListener('visibilitychange', function () { if (!ac) return; if (document.hidden) ac.suspend(); else if (on) ac.resume(); });
  paint();
})();
