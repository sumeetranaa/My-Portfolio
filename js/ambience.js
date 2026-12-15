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
  var N = W < 700 ? 110 : 230;
  function seed(d, top) { d.x = Math.random() * (W + 200) - 100; d.y = top ? -Math.random() * Hh : Math.random() * Hh; d.z = Math.random();
    d.len = 10 + d.z * 22; d.v = 520 + d.z * 620; d.a = 0.05 + d.z * 0.17; d.dark = Math.random() < 0.35; }
  for (var i = 0; i < N; i++) { var d = {}; seed(d, false); drops.push(d); }
  var last = performance.now(), gustT = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now; gustT += dt;
    var wind = 0.16 + Math.sin(gustT * 0.35) * 0.06 + Math.sin(gustT * 1.3) * 0.02;
    ctx.clearRect(0, 0, W, Hh); ctx.lineCap = 'round';
    for (var i = 0; i < drops.length; i++) {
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
  var ac = null, master = null, current = null, on = false, choice = 'light';
  try { choice = localStorage.getItem('meadowSound') || 'light'; } catch (e) {}
  var SOUNDS = {
    light: { label: 'Light rain', rain: 0.55, drops: 0.35, wind: 0.0, leaves: 0, thunder: 0 },
    wind: { label: 'Rain and wind', rain: 0.45, drops: 0.25, wind: 0.55, leaves: 0, thunder: 0 },
    leaves: { label: 'Rain on leaves', rain: 0.35, drops: 0.8, wind: 0.12, leaves: 1, thunder: 0 },
    storm: { label: 'Distant storm', rain: 0.65, drops: 0.3, wind: 0.35, leaves: 0, thunder: 1 }
  };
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
  function dropBuffer(sec, density, bright) { // many tiny decaying ticks at random times and pitches
    var sr = ac.sampleRate, n = Math.floor(sr * sec), b = ac.createBuffer(2, n, sr);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch), count = Math.floor(sec * density);
      for (var k = 0; k < count; k++) { var t0 = Math.floor(Math.random() * n), f = (bright ? 2400 : 1500) + Math.random() * (bright ? 4200 : 2600),
          amp = Math.pow(Math.random(), 2.2) * 0.5, len = Math.floor(sr * (0.004 + Math.random() * 0.012)), ph = Math.random() * 6.28;
        for (var j = 0; j < len && t0 + j < n; j++) { var e = Math.exp(-j / (len * 0.25)); d[t0 + j] += Math.sin(ph + 6.2832 * f * j / sr) * amp * e + (Math.random() * 2 - 1) * amp * 0.3 * e; } } }
    return b;
  }
  function loop(buf, rate) { var s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate || 1; return s; }
  function lfo(freq, depth, target, base) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = freq; g.gain.value = depth; o.connect(g); g.connect(target); target.value = base; o.start(); return o; }
  function build(cfg) {
    var out = ac.createGain(); out.gain.value = 0; out.connect(master); var nodes = [];
    var white = noiseBuffer(4, 'white'), pink = noiseBuffer(5, 'pink'), brown = noiseBuffer(6, 'brown');
    if (cfg.rain) { // steady rain hiss: two filtered noise layers
      var s1 = loop(pink), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g1 = ac.createGain();
      hp.type = 'highpass'; hp.frequency.value = 500; lp.type = 'lowpass'; lp.frequency.value = 7000; g1.gain.value = cfg.rain;
      s1.connect(hp); hp.connect(lp); lp.connect(g1); g1.connect(out); s1.start(); nodes.push(s1);
      var s2 = loop(white, 0.97), bp = ac.createBiquadFilter(), g2 = ac.createGain(); bp.type = 'bandpass'; bp.frequency.value = 5200; bp.Q.value = 0.6; g2.gain.value = cfg.rain * 0.18;
      s2.connect(bp); bp.connect(g2); g2.connect(out); s2.start(); nodes.push(s2);
      nodes.push(lfo(0.07, cfg.rain * 0.12, g1.gain, cfg.rain));
    }
    if (cfg.drops) { // individual drops, two loops of different lengths so the pattern never repeats audibly
      [[3.7, 1], [5.3, 0.93]].forEach(function (p, i) { var s = loop(dropBuffer(p[0], cfg.leaves ? 520 : 260, !!cfg.leaves), p[1]), g = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
        g.gain.value = cfg.drops * (i ? 0.7 : 1); s.connect(g); if (pan) { pan.pan.value = i ? 0.35 : -0.35; g.connect(pan); pan.connect(out); } else g.connect(out); s.start(ac.currentTime + i * 0.37); nodes.push(s); });
    }
    if (cfg.wind) { // slow gusts: brown noise through a moving low-pass
      var sw = loop(brown), lw = ac.createBiquadFilter(), gw = ac.createGain(); lw.type = 'lowpass'; lw.Q.value = 2.5;
      sw.connect(lw); lw.connect(gw); gw.connect(out); sw.start(); nodes.push(sw);
      nodes.push(lfo(0.06, 260, lw.frequency, 380), lfo(0.045, cfg.wind * 0.45, gw.gain, cfg.wind));
      var sw2 = loop(white, 0.5), bw = ac.createBiquadFilter(), gw2 = ac.createGain(); bw.type = 'bandpass'; bw.Q.value = 9; gw2.gain.value = cfg.wind * 0.05;
      sw2.connect(bw); bw.connect(gw2); gw2.connect(out); sw2.start(); nodes.push(sw2, lfo(0.03, 180, bw.frequency, 620));
    }
    var timer = 0;
    if (cfg.thunder) { // a soft distant rumble every 20-45 s
      var rumble = function () { var s = ac.createBufferSource(), lp2 = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
        s.buffer = brown; lp2.type = 'lowpass'; lp2.frequency.value = 140; s.connect(lp2); lp2.connect(g); g.connect(out);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.9, t + 1.4); g.gain.exponentialRampToValueAtTime(0.001, t + 6.5); s.start(t); s.stop(t + 6.6);
        timer = setTimeout(rumble, 20000 + Math.random() * 25000); };
      timer = setTimeout(rumble, 6000);
    }
    out.gain.linearRampToValueAtTime(1, ac.currentTime + 2.5);
    return { out: out, stop: function () { clearTimeout(timer); var t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0, t + 1.2);
      setTimeout(function () { nodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); out.disconnect(); }, 1400); } };
  }
  function start() {
    if (!ac) { ac = new AC(); master = ac.createGain(); master.gain.value = 0.32; master.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
    if (current) current.stop(); current = build(SOUNDS[choice]);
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
    choice = b.dataset.k; try { localStorage.setItem('meadowSound', choice); } catch (e) {}
    on = true; start(); paint(); }); });
  document.addEventListener('visibilitychange', function () { if (!ac) return; if (document.hidden) ac.suspend(); else if (on) ac.resume(); });
  paint();
})();
