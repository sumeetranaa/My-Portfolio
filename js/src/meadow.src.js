// Meadow hero: real-time sky, rolling grass hills, a wordmark behind the crest, objects in the grass.
// Preview build. Variant via ?g=1 (noon) | 2 (golden hour) | 3 (dusk).
import * as THREE from 'three';

function meadowInit() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const g = (location.search.match(/[?&]g=(\d)/) || [])[1] || '7';
  const body = document.body;
  body.classList.add('meadow', 'meadow-g' + g);
  const posterMode = /[?&]poster\b/.test(location.search); if (posterMode) body.classList.add('meadow-postermode');
  // Framing: one camera pitch per shape of screen (portrait, mid, wide). The crest is placed under the hero text with a
  // vertical lens shift, so every viewport is an exact crop of one still per shape. index.html positions that still
  // (the poster shown before this script runs) with the same numbers, so the hand-off to the live scene does not move.
  // cf0 = where the crest sits (fraction of the screen height) at the base pitch; aref = the screen shape the clouds are laid out for.
  const FRAME = { p: { fov: 44, cf0: 0.644, aref: 0.462 }, m: { fov: 34, cf0: 0.665, aref: 1.333 }, w: { fov: 30, cf0: 0.585, aref: 1.6 } };
  // the crest can sit anywhere from CF_LO to CF_HI of the screen height, so a still covers 1 + (CF_HI - CF_LO) screen heights.
  // index.html holds the same numbers (meadowCf) and decides where the crest goes; this file only follows it.
  const CF_LO = 0.35, CF_HI = 0.8, SPAN = 1 + CF_HI - CF_LO;
  const PQ = posterMode ? new URLSearchParams(location.search) : null;
  const pcls = PQ && FRAME[PQ.get('pc')] ? PQ.get('pc') : null; // still capture: ?poster=1&pc=w|m|p&ps=0|1&am=<width in screen heights>
  const clsOf = (a) => pcls || (a < 1 ? 'p' : a < 1.4 ? 'm' : 'w');

  const PRESETS = {
    1: { // noon
      top: '#BCD8F4', mid: '#98CBFD', hor: '#D3E6FA', sun: [-0.5, 0.62, -0.45], sunCol: '#FFF6E6', glow: '#FFFFFF', glowAmt: 0.25,
      cloud: '#FFFFFF', cloudShade: '#A2B6D6', cover: 0.5, fog: '#CFE1F4', hills: ['#8DB0DA', '#7499C2', '#5F9292'],
      gBase: '#223E24', gMid: '#557F3E', gTip: '#BCD27E', ground: '#35522B', trans: '#E8FF9A', word: '#FFFFFF', wordA: 1,
      hemiSky: '#CFE3FF', hemiGround: '#3E6B2A', skyCloudScale: 12, skyCloudHeight: 0.18, skyCloudSide: 1, exposure: 1.0, motes: '#FFFFFF', moteN: 90, moteGlow: 0.5
    },
    2: { // golden hour
      top: '#7E97CF', mid: '#C9B9C8', hor: '#FFD9A6', sun: [-0.55, 0.16, -0.82], sunCol: '#FFC27A', glow: '#FFD08A', glowAmt: 0.9,
      cloud: '#FFE8CC', cloudShade: '#B69AB0', cover: 0.46, fog: '#F4D2AE', hills: ['#B9A3B9', '#A99A9E', '#7E8A55'],
      gBase: '#2D4A14', gMid: '#7A8E2A', gTip: '#F2D46E', ground: '#34461A', trans: '#FFD27A', word: '#FFF6EA', wordA: 1,
      hemiSky: '#FFDDB8', hemiGround: '#4A4A20', exposure: 1.0, motes: '#FFD9A0', moteN: 140, moteGlow: 0.9
    },
    4: { // brand light: pale blue sky, porcelain hills
      top: '#8DB4F8', mid: '#C2D8FC', hor: '#F3F7FE', sun: [-0.45, 0.6, -0.4], sunCol: '#FFFFFF', glow: '#FFFFFF', glowAmt: 0.25,
      cloud: '#FFFFFF', cloudShade: '#C3D0EE', cover: 0.5, fog: '#EDF2FC', hills: ['#D3DEF6', '#C4D3F3', '#B8CAF0'],
      gBase: '#C9D5F0', gMid: '#E8EEFB', gTip: '#FFFFFF', ground: '#E4EBFA', trans: '#FFFFFF', word: '#FFFFFF', wordA: 1,
      hemiSky: '#E6EDFF', hemiGround: '#C9D5F0', skyCloudScale: 12, skyCloudHeight: 0.18, skyCloudSide: 1, exposure: 1.0, motes: '#2F5BFF', moteN: 60, moteGlow: 0.6
    },
    5: { // summer, vivid: deep blue sky, high sun, one big smooth hill (Bliss-like)
      top: '#2E6CDB', mid: '#6CA6EE', hor: '#CFE3F8', sun: [-0.35, 0.78, -0.15], sunCol: '#FFF5DE', glow: '#FFFFFF', glowAmt: 0.2,
      cloud: '#FFFFFF', cloudShade: '#9FB6DA', fog: '#C6DCF4', hills: ['#86AADB', '#6794CF', '#4F8A7A'],
      gBase: '#16410F', gMid: '#3A8A1C', gTip: '#B4E25A', ground: '#285A15', trans: '#E8FF9A', hemiSky: '#CDE2FF', hemiGround: '#2F5A1E',
      skyCloudScale: 13, skyCloudHeight: 0.17, skyCloudSide: 1, terrain: 2, gH: 0.9, cover: 0.5, word: '#FFFFFF', wordA: 1, exposure: 1.0, motes: '#FFFFFF', moteN: 70, moteGlow: 0.5 },
    6: { // morning light: low sun from the left, warm horizon, dewy bright tips, longer grass
      top: '#5D93E6', mid: '#A9CBF2', hor: '#F3E7D6', sun: [-0.8, 0.3, -0.05], sunCol: '#FFE7BE', glow: '#FFE6C0', glowAmt: 0.45,
      cloud: '#FFF8EE', cloudShade: '#B4B9CF', fog: '#E6E2DA', hills: ['#AAB9D2', '#94A8C3', '#7E9A86'],
      gBase: '#1E3D14', gMid: '#4B8A2A', gTip: '#D6E88C', ground: '#2F5420', trans: '#F8FFB4', hemiSky: '#D9E4F6', hemiGround: '#3A5524',
      skyCloudScale: 12, skyCloudHeight: 0.18, skyCloudSide: 1, terrain: 1, gH: 1.2, cover: 0.5, word: '#FFFFFF', wordA: 1, exposure: 1.0, motes: '#FFFFFF', moteN: 70, moteGlow: 0.5 },
    7: { // soft overcast, photographic: diffuse light, muted greens, fuller clouds, tall wild grass, dramatic ridges
      top: '#8FA9C6', mid: '#B4C5D8', hor: '#DCE3EA', sun: [-0.1, 0.92, -0.3], sunCol: '#EEF2F5', glow: '#FFFFFF', glowAmt: 0.08,
      cloud: '#F4F6F9', cloudShade: '#A9B4C2', fog: '#D3DBE3', hills: ['#9DACBD', '#8B9DB0', '#6D8576'],
      gBase: '#1F3A1C', gMid: '#4C7040', gTip: '#9FBA7C', ground: '#2E4A26', trans: '#D9E8C0', hemiSky: '#D6DEE8', hemiGround: '#33452C',
      skyCloudScale: 10, skyCloudHeight: 0.3, skyCloudSide: 0.6, terrain: 3, gH: 1.35, cover: 0.5, word: '#FFFFFF', wordA: 1, exposure: 1.0, motes: '#FFFFFF', moteN: 70, moteGlow: 0.5 },
    8: { // late afternoon: sun from the right, warm light raking across the ridges
      top: '#5A8CD9', mid: '#A6C3EA', hor: '#F5DCBC', sun: [0.75, 0.32, -0.45], sunCol: '#FFD9A2', glow: '#FFD49A', glowAmt: 0.55,
      cloud: '#FFF1DE', cloudShade: '#B5AFC2', fog: '#E9D8C4', hills: ['#B2B5CA', '#9EA7BD', '#808F6E'],
      gBase: '#26401A', gMid: '#5C8A2A', gTip: '#E3D87A', ground: '#34502A', trans: '#FFDC8A', hemiSky: '#E6E4F0', hemiGround: '#4A5226',
      skyCloudScale: 12, skyCloudHeight: 0.18, skyCloudSide: 1, terrain: 2, gH: 1.05, cover: 0.5, word: '#FFFFFF', wordA: 1, exposure: 1.0, motes: '#FFFFFF', moteN: 70, moteGlow: 0.5 },
    3: { // dusk
      top: '#141B45', mid: '#43417F', hor: '#EE9F84', sun: [0.25, 0.05, -0.97], sunCol: '#FF9F7A', glow: '#FF9C7C', glowAmt: 0.75,
      cloud: '#B590B4', cloudShade: '#3A3670', cover: 0.44, fog: '#6E5C8E', hills: ['#4A4479', '#3C3B66', '#24314A'],
      gBase: '#0D1E1A', gMid: '#1F3B2C', gTip: '#6E8A5C', ground: '#10201A', trans: '#FFB08A', word: '#FFE8DC', wordA: 0.92,
      hemiSky: '#6C64B0', hemiGround: '#14201C', exposure: 1.0, motes: '#FFE58A', moteN: 220, moteGlow: 1.6
    }
  };
  const P = Object.assign({}, PRESETS[g] || PRESETS[1]);
  // weather moods for the rain look (?w=1..5): how dark it is, the sky's texture and the light on the grass
  const WEATHER = {
    2: { top: '#7FA2CF', mid: '#AFC6E0', hor: '#E6EBF0', sun: [-0.35, 0.55, -0.5], sunCol: '#FFF3DD', glow: '#FFF6E8', glowAmt: 0.35, cloud: '#FFFFFF', cloudShade: '#9DADC2',
      deck: 0.32, deckCol: '#F1F4F8', deckShade: '#AAB8CA', gBase: '#1E3A1B', gMid: '#55803F', gTip: '#C2D88A', ground: '#2E4A26', hemiSky: '#DCE5EE', fog: '#DCE4EC', skyCloudHeight: 0.26, exposure: 1.02 },
    3: { top: '#7C8C9E', mid: '#98A6B5', hor: '#C3CCD5', sun: [0, 0.9, -0.3], sunCol: '#C9D1D8', glowAmt: 0.02, cloud: '#D9DFE6', cloudShade: '#7E8B9A',
      deck: 0.85, deckCol: '#BAC4CF', deckShade: '#7D8A99', gBase: '#1A3119', gMid: '#3F5E36', gTip: '#7F9A68', ground: '#283F22', hemiSky: '#B5C0CB', fog: '#B9C3CD', skyCloudHeight: 0.32, exposure: 0.95 },
    4: { top: '#3A4656', mid: '#556274', hor: '#8C97A3', sun: [0.2, 0.85, -0.4], sunCol: '#9AA6B2', glowAmt: 0, cloud: '#9BA6B3', cloudShade: '#3E4957',
      deck: 1, deckCol: '#6D7887', deckShade: '#2F3A47', gBase: '#0F2010', gMid: '#2B4528', gTip: '#5D7550', ground: '#1A2A17', hemiSky: '#7D8896', fog: '#7E8995', skyCloudHeight: 0.36, exposure: 0.9 },
    5: { top: '#A9B5C1', mid: '#C3CCD5', hor: '#DDE2E7', sun: [-0.2, 0.8, -0.4], sunCol: '#E2E7EC', glowAmt: 0.05, cloud: '#EEF1F4', cloudShade: '#B3BDC8',
      deck: 0.6, deckCol: '#D9DFE5', deckShade: '#B0BBC6', gBase: '#22381F', gMid: '#58775A', gTip: '#A5B897', ground: '#33502E', hemiSky: '#D2D9E0', fog: '#D6DCE2', fogNear: 4, fogFar: 55, skyCloudHeight: 0.22 }
  };
  const wq = (location.search.match(/[?&]w=(\d)/) || [])[1];
  if (g === '7' && WEATHER[wq]) { Object.assign(P, WEATHER[wq]); document.body.classList.add('meadow-w' + wq); }
  const C = (h) => new THREE.Color(h);

  // ---------- renderer ----------
  const canvas = document.createElement('canvas');
  canvas.className = 'meadow-cv';
  canvas.setAttribute('aria-hidden', 'true');
  body.insertBefore(canvas, body.firstChild);
  // the sky lives on its own canvas underneath the fixed hero text; the land canvas sits above the text
  const skyCanvas = document.createElement('canvas'); skyCanvas.className = 'meadow-sky'; skyCanvas.setAttribute('aria-hidden', 'true');
  body.insertBefore(skyCanvas, body.firstChild);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    var skyR = new THREE.WebGLRenderer({ canvas: skyCanvas, antialias: false, alpha: false });
  } catch (e) { body.classList.add('meadow-nogl'); canvas.remove(); skyCanvas.remove(); return; }
  const nat = !pcls && (coarse || innerWidth < 900); // phones/tablets: the land canvas scrolls natively with the page (no repaint lag)
  let natDraw = false; if (nat) body.classList.add('meadow-nat');
  const small = pcls && PQ.has('ps') ? PQ.get('ps') === '1' : Math.min(innerWidth, innerHeight) < 700 || innerWidth < 700;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.4));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = P.exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  skyR.setPixelRatio(Math.min(devicePixelRatio || 1, 1)); skyR.toneMapping = THREE.NeutralToneMapping; skyR.toneMappingExposure = P.exposure; skyR.outputColorSpace = THREE.SRGBColorSpace;
  const skyScene = new THREE.Scene();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
  const sunDir = new THREE.Vector3().fromArray(P.sun).normalize();

  // ---------- shared GLSL ----------
  const NOISE = `
    float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
    float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vnoise(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s; }
  `;
  const FOG = `
    uniform vec3 uFog; uniform float uFogNear; uniform float uFogFar;
    vec3 applyFog(vec3 c, float d, float y){ float f=smoothstep(uFogNear,uFogFar,d); f=pow(f,1.25); f*=mix(1.,.75,clamp(y/8.,0.,1.)); return mix(c,uFog,clamp(f,0.,1.)); }
  `;
  const fogU = { uFog: { value: C(P.fog) }, uFogNear: { value: P.fogNear || 18 }, uFogFar: { value: P.fogFar || 150 } };
  const timeU = { value: 0 };

  // ===== SKY SECTION START (sky agent owns this) =====
  // ---------- sky (fullscreen, real view rays) ----------
  // Cumulus banks live in (azimuth, elevation) space so they read as tall, rounded towers near the
  // horizon instead of foreshortened streaks. Density = warped fbm minus a height envelope; light is
  // marched 2 taps toward the sun; bellies are shaded; aerial haze near the horizon.
  const skyMat = new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false,
    uniforms: {
      uTime: timeU, uInvProj: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() },
      uTop: { value: C(P.top) }, uMid: { value: C(P.mid) }, uHor: { value: C(P.hor) },
      uSun: { value: sunDir }, uSunCol: { value: C(P.sunCol) }, uGlow: { value: C(P.glow) }, uGlowAmt: { value: P.glowAmt },
      uCloud: { value: C(P.cloud) }, uCloudShade: { value: C(P.cloudShade) }, uCover: { value: P.cover }, uStars: { value: g === '3' ? 1 : 0 },
      uCScale: { value: P.skyCloudScale || 9 }, uCHeight: { value: P.skyCloudHeight || 0.15 }, uCSide: { value: P.skyCloudSide == null ? 1 : P.skyCloudSide },
      uAspect: { value: 1 }, uEnvK: { value: 1 }, uDeck: { value: P.deck || 0 }, uDeckCol: { value: C(P.deckCol || '#FFFFFF') }, uDeckShade: { value: C(P.deckShade || '#AAAAAA') }
    },
    vertexShader: `varying vec2 vNdc; void main(){ vNdc=position.xy; gl_Position=vec4(position.xy,.9999,1.); }`,
    fragmentShader: NOISE + `
      varying vec2 vNdc; uniform float uTime; uniform mat4 uInvProj; uniform mat4 uCamWorld;
      uniform vec3 uTop,uMid,uHor,uSun,uSunCol,uGlow,uCloud,uCloudShade; uniform float uGlowAmt,uCover,uStars;
      uniform float uCScale,uCHeight,uCSide,uAspect,uEnvK,uDeck; uniform vec3 uDeckCol,uDeckShade;
      // envelope height of the cloud bank at this azimuth / screen x
      float env(float az, float sx){
        float pr=smoothstep(1.2,.5,uAspect);                            // portrait: lower, broader banks
        float side=smoothstep(mix(.2,-.1,pr),mix(.85,1.1,pr),abs(sx));                       // banks on left + right
        float lump=smoothstep(.45,.85,vnoise(vec2(az*4.+3.1,1.7)));      // a few small heaps elsewhere
        float m=max(side*uCSide*(.75+.5*vnoise(vec2(az*2.3,5.)))*mix(1.,.72,step(sx,0.)), lump*.3);
        return m*uCHeight*mix(1.,.8,pr);
      }
      // round "cauliflower" puffs: max of random spheres per cell (2D worley-style), two sizes
      float puff(vec2 q){ vec2 i=floor(q), f=fract(q); float v=0.;
        for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 c=i+g;
          vec2 o=vec2(hash(c),hash(c+19.19)); float r=.55+.5*hash(c+7.7); float dd=length(g+o-f)/r;
          v=max(v,sqrt(max(0.,1.-dd*dd))); }
        return v; }
      float dens(vec2 q, float e, float H){
        float h=(e+.012)/max(H,1e-3);
        float n=.62*puff(q)+.30*puff(q*2.3+5.3)+.16*vnoise(q*6.1)-.04;
        return n-mix(.22,.80,clamp(h,0.,1.4))-smoothstep(.75,1.15,h)*.6 - smoothstep(.12,-.25,h)*.35;
      }
      void main(){
        vec4 v=uInvProj*vec4(vNdc,1.,1.); v/=v.w; vec3 dir=normalize((uCamWorld*vec4(v.xyz,0.)).xyz);
        float e=dir.y;
        // sky gradient: pale hazy horizon -> saturated mid blue -> slightly softer top
        vec3 col=mix(uHor,uMid,smoothstep(-.01,.11,e));
        col=mix(col,uTop,smoothstep(.10,.42,e));
        float s=max(dot(dir,uSun),0.);
        col+=uGlow*(pow(s,6.)*.25+pow(s,48.)*.5)*uGlowAmt; col+=uSunCol*smoothstep(.9994,.9998,s)*2.;
        if(uStars>.5){ vec2 sp=dir.xz/(dir.y+.25)*120.; float st=step(.9965,hash(floor(sp))); col+=vec3(st)*smoothstep(.12,.5,e)*(.5+.5*sin(uTime*2.+hash(floor(sp))*40.)); }
        float az=atan(dir.x,-dir.z);
        // very faint high veil so the upper sky is not a dead gradient (kept low-contrast for text)
        if(e>0.){
          vec2 hp=dir.xz/(e+.12)*1.1+vec2(uTime*.004,0.);
          float hv=fbm(hp*vec2(.6,1.6));
          col=mix(col,mix(uMid,vec3(1.),.55),smoothstep(.5,.85,hv)*.22*smoothstep(.05,.2,e));
        }
        // overcast deck: a textured layer of low cloud across the sky (thin and broken up to a full grey ceiling)
        if(uDeck>0. && e>-.02){
          vec2 dp=dir.xz/(max(e,0.)+.06)*.9+vec2(uTime*.012,uTime*.004);
          vec2 ww=vec2(fbm(dp*.35+3.),fbm(dp*.35+9.));
          float n=fbm(dp*.6+ww*1.4);
          float cov=smoothstep(.62-uDeck*.55,.82-uDeck*.45,n+.2*uDeck);
          vec3 dc=mix(uDeckShade,uDeckCol,smoothstep(.35,.85,fbm(dp*1.4+ww*.8)));
          dc=mix(dc,uHor,.45*(1.-smoothstep(0.,.12,e)));
          col=mix(col,dc,cov*clamp(.35+uDeck,0.,1.));
        }
        float H=env(az,vNdc.x*uEnvK);
        if(e>-.02 && e<H*1.45+.01){
          vec2 q=vec2(az,e)*uCScale; q.x+=uTime*.0025*uCScale;
          vec2 w=vec2(vnoise(q*.7+1.3),vnoise(q*.7+7.1))-.5;
          q+=w*.6;
          float d=dens(q,e,H);
          float a=smoothstep(-.01,.11,d)*.96;
          if(a>.001){
            // light march toward the sun (projected into az/elev space: mostly up, a bit toward the sun azimuth)
            float sAz=atan(uSun.x,-uSun.z);
            vec2 L=normalize(vec2(clamp(sAz-az,-1.,1.)*.7,1.));
            float st=.022;
            float d1=dens(q+L*st*uCScale*.9,e+L.y*st*.9,H);
            float d2=dens(q+L*st*uCScale*2.2,e+L.y*st*2.2,H);
            float od=max(d1,0.)*1.+max(d2,0.)*.6;
            float lit=exp(-od*7.);
            float h=clamp((e+.012)/max(H,1e-3),0.,1.);
            float belly=smoothstep(.0,.55,h);
            vec3 cc=mix(uCloudShade,uCloud,clamp(lit*.85+belly*.25,0.,1.));
            cc*=mix(.92,1.,belly);
            // thin silver rim where density is low and the sun is behind the edge
            cc+=uSunCol*(1.-smoothstep(0.,.10,d))*.12*lit;
            cc+=uGlow*pow(s,6.)*.25*uGlowAmt;
            // aerial perspective: bases sink into the horizon haze
            cc=mix(cc,uHor,.35*(1.-smoothstep(.0,.06,e)));
            cc=mix(cc,col,.22*(1.-lit)+.08);                                // shaded parts pick up the sky tint
            col=mix(col,cc,a);
          }
        }
        col+=(hash(gl_FragCoord.xy+fract(uTime))-.5)/255.;
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyMat);
  sky.frustumCulled = false; sky.renderOrder = -10;

  skyScene.add(sky);

  // ===== SKY SECTION END =====

  // ===== GROUND SECTION START (grass agent owns this) =====
  // ---------- terrain height (JS) ----------
  // Layered rolling ridges, one behind another: a foreground lawn lip, a middle ridge, a lower valley,
  // the main crest (CREST_Z) and a taller back ridge peeking over it, plus a big smooth hill rising on the left.
  function h2(x, y) { let n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
  function vn(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
  function fb(x, y) { let s = 0, a = 0.5; for (let i = 0; i < 4; i++) { s += a * vn(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= 0.5; } return s; }
  const sq = (v) => v * v;
  // one ridge: a soft, asymmetric gaussian band whose centre line and height wander along x
  function ridge(x, z, zc, amp, wf, wb) { const dz = z - zc; return amp * Math.exp(-sq(dz / (dz > 0 ? wf : wb))); }
  const TERR = P.terrain || 1;
  function H(x, z) {
    if (TERR === 2) return Hbliss(x, z);
    if (TERR === 3) { const b = Hbase(x, z); return z < 9 ? (b - 0.08) * 1.4 + 0.08 : b; }
    return Hbase(x, z);
  }
  function Hbliss(x, z) {
    let y = 0.08;
    y += 1.95 * Math.exp(-sq((z + 12) / 8.5)) * (0.86 + 0.22 * Math.sin(x * 0.05 + 0.6));
    y += 2.2 * Math.exp(-sq((x + 8) / 11) - sq((z + 7) / 7));   // big hill rising on the left
    y += 0.9 * Math.exp(-sq((x - 9) / 9) - sq((z + 4) / 5));
    y += 0.45 * Math.exp(-sq((z - 4) / 3.2)) * (0.8 + 0.3 * Math.sin(x * 0.17 + 1.2));
    y += 2.3 * Math.exp(-sq((z + 34 + 3 * Math.sin(x * 0.06)) / 8));
    y += -2.4 / (1 + Math.exp((z + 46) / 4));
    y += (fb(x * 0.08 + 3, z * 0.08) - 0.5) * 0.12 * (z > 9 ? Math.max(0, 1 - (z - 9) / 3) : 1);
    return y;
  }
  function Hbase(x, z) {
    let y = 0.08;
    // R1: foreground ridge (its camera-facing slope is the stage under the cards)
    y += ridge(x, z, 4.2 + 1.3 * Math.sin(x * 0.21 + 1.3), 0.66 + 0.2 * Math.sin(x * 0.29 + 0.4), 2.3, 2.5);
    // R2: middle ridge crossing the view, deep valley behind it
    y += ridge(x, z, -3.2 + 1.6 * Math.sin(x * 0.15 + 2.2), 0.66 + 0.22 * Math.sin(x * 0.19 + 0.2) + 0.16 * Math.sin(x * 0.41 + 1.0) + 0.25 * (fb(x * 0.06 + 5, 2.1) - 0.5), 2.3, 2.6);
    // R3: main crest (CREST_Z) under the hero text
    y += ridge(x, z, -12 + 1.3 * Math.sin(x * 0.11 + 0.4), 1.45 + 0.35 * Math.sin(x * 0.075 + 0.8) + 0.22 * Math.sin(x * 0.21 + 1.9) + 0.45 * (fb(x * 0.04 + 2, 1.7) - 0.5), 3.0, 5.0);
    // R4: taller back ridge peeking over the crest, hazier with distance
    y += ridge(x, z, -31 + 3 * Math.sin(x * 0.07 + 1.1), 2.7 + 1.0 * Math.sin(x * 0.05 + 2.6) + 0.8 * (fb(x * 0.03 + 8, 4.2) - 0.5), 6, 8);
    // big smooth hill rising on the left
    y += 2.2 * Math.exp(-sq((x + 10.5) / 6.5) - sq((z + 9) / 5.5));
    // overall fall-off into the far valley, gentle micro roll
    y += -2.4 / (1 + Math.exp((z + 44) / 4));
    y += (fb(x * 0.09 + 3, z * 0.09) - 0.5) * (z > -20 ? 0.2 : 0.12) * (z > 9 ? Math.max(0, 1 - (z - 9) / 3) : 1);
    return y;
  }
  const CREST_Z = -12;
  // fast height lookup: H is costly, so sample it once on a grid over the grass area and interpolate
  const HG = (() => {
    const X0 = -42, X1 = 42, Z0 = -62, Z1 = 72, st = 0.3, nx = Math.ceil((X1 - X0) / st) + 1, nz = Math.ceil((Z1 - Z0) / st) + 1, a = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) a[j * nx + i] = H(X0 + i * st, Z0 + j * st);
    const f = (x, z) => { const fx = (x - X0) / st, fz = (z - Z0) / st; if (fx < 0 || fz < 0 || fx >= nx - 1 || fz >= nz - 1) return H(x, z);
      const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * nx + i; return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + nx] * (1 - u) + a[k + nx + 1] * u) * v; };
    f.inside = (x, z) => x > X0 + 2 && x < X1 - 2 && z > Z0 + 2 && z < Z1 - 2;
    return f;
  })();
  // shading helpers shared by ground + grass: exaggerated normal (reads the hill form) and curvature AO
  const G_NK = 3.2;
  function gInfo(x, z, out, o) {
    const e = 0.35, dx = (HG(x + e, z) - HG(x - e, z)) / (2 * e), dz = (HG(x, z + e) - HG(x, z - e)) / (2 * e);
    let nx = -dx * G_NK, ny = 1, nz = -dz * G_NK; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
    const k = 1.8, h0 = HG(x, z), lap = (HG(x + k, z) + HG(x - k, z) + HG(x, z + k) + HG(x, z - k) - 4 * h0) / (k * k);
    const ao = Math.min(1.25, Math.max(0.55, 1 - lap * 3.2));
    out[o] = nx; out[o + 1] = ny; out[o + 2] = nz; out[o + 3] = ao;
  }
  // GLSL shared lawn shading: albedo (height-in-blade, clumps, hue patches) + sun/sky light
  const GSHADE = `
    uniform vec3 uBase,uMidC,uTip,uSun,uSunCol,uHemi,uKey;
    float gClump(vec2 xz){ return fbm(xz*.75+vec2(1.7,4.2)); }
    // pa: hue patches, pz: brightness patches (low frequency; the grass computes them per blade in the vertex shader)
    vec2 gPatch(vec2 xz){ return vec2(fbm(xz*.05+vec2(3.1,7.7)), fbm(xz*.22+vec2(9.,2.))); }
    vec3 gAlbedoP(float t, float var, vec2 pp){
      float hue=smoothstep(.32,.72,pp.x);
      vec3 mid=mix(uMidC*vec3(.86,1.,1.08), uMidC*vec3(1.16,1.06,.78), hue);
      vec3 tip=mix(uTip*vec3(.84,.97,1.06), uTip*vec3(1.07,1.04,.8), hue);
      vec3 c=mix(uBase,mid,smoothstep(0.,.55,t)); c=mix(c,tip,smoothstep(.35,1.,t)*(.5+.5*var));
      return c*(.8+.4*var)*(.88+.24*pp.y);
    }
    vec3 gAlbedo(vec2 xz, float t, float var){ return gAlbedoP(t,var,gPatch(xz)); }
    float gLit(vec3 N){ return smoothstep(.18,.97,dot(N,uKey)); }
    vec3 gLight(vec3 alb, float lit, float ao){
      vec3 sh=alb*vec3(.78,1.,1.3);
      vec3 c=sh*uHemi*.5*ao + alb*uSunCol*lit*1.3*mix(.6,1.,ao) + uHemi*.022*(1.-lit*.6);
      return mix(c, c*vec3(1.06,1.02,.9), lit*lit);
    }
  `;
  const gKey = new THREE.Vector3(sunDir.x * 0.6, Math.max(0.2, sunDir.y) * 1.6 + 0.4, sunDir.z * 0.6).normalize();
  // ---------- ground (the carpet under and beyond the blades, same shading as the grass) ----------
  const groundGeo = new THREE.PlaneGeometry(260, 260, 260, 260);
  groundGeo.rotateX(-Math.PI / 2); groundGeo.translate(0, 0, -5);
  { const pa = groundGeo.attributes.position, gi = new Float32Array(pa.count * 4);
    const far = [];
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i); if (HG.inside(x, z)) { pa.setY(i, HG(x, z)); gInfo(x, z, gi, i * 4); } else { pa.setY(i, H(x, z)); far.push(i); } }
    groundGeo.computeVertexNormals(); const nr = groundGeo.attributes.normal;
    for (const i of far) { let nx = nr.getX(i) * G_NK, ny = nr.getY(i), nz = nr.getZ(i) * G_NK; const l = Math.hypot(nx, ny, nz); gi[i * 4] = nx / l; gi[i * 4 + 1] = ny / l; gi[i * 4 + 2] = nz / l; gi[i * 4 + 3] = 1; }
    groundGeo.setAttribute('aG', new THREE.BufferAttribute(gi, 4)); }
  const groundMat = new THREE.ShaderMaterial({
    uniforms: { ...fogU, uBase: { value: C(P.gBase) }, uMidC: { value: C(P.gMid) }, uTip: { value: C(P.gTip) }, uSun: { value: sunDir }, uKey: { value: gKey }, uSunCol: { value: C(P.sunCol) }, uHemi: { value: C(P.hemiSky) }, uGround: { value: C(P.ground) } },
    vertexShader: `attribute vec4 aG; varying vec3 vW; varying vec4 vG; varying float vD; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vG=aG; vec4 mv=viewMatrix*w; vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: NOISE + FOG + GSHADE + `varying vec3 vW; varying vec4 vG; varying float vD; uniform vec3 uGround;
      void main(){
        float far=smoothstep(5.,30.,vD);
        float var=gClump(vW.xz)*.7+.15;
        float t=mix(.5,.85,far);
        vec3 alb=mix(uGround*1.05,gAlbedo(vW.xz,t,var),.3+.7*far);
        // fine velvet mottling on the far carpet (where blades are sub-pixel)
        float mott=fbm(vW.xz*vec2(1.6,2.4)); alb*=.9+.2*mott;
        float ao=vG.w*mix(.84,1.,far);
        vec3 c=gLight(alb,gLit(normalize(vG.xyz)),ao);
        gl_FragColor=vec4(applyFog(c,vD*.85,vW.y),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const groundMesh = new THREE.Mesh(groundGeo, groundMat); scene.add(groundMesh);
  // ---------- alternative surface styles (?s=velvet | contour) ----------
  const STYLE = (location.search.match(/[?&]s=(\w+)/) || [])[1] || 'grass';
  let surfMat = null;
  if (STYLE !== 'grass') {
    groundMesh.visible = false;
    const sg = new THREE.PlaneGeometry(150, 170, small ? 220 : 380, small ? 260 : 440);
    sg.rotateX(-Math.PI / 2); sg.translate(0, 0, -15);
    { const pa = sg.attributes.position, gi = new Float32Array(pa.count * 4);
      for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i); pa.setY(i, H(x, z)); gInfo(x, z, gi, i * 4); }
      sg.setAttribute('aG', new THREE.BufferAttribute(gi, 4)); }
    surfMat = new THREE.ShaderMaterial({
      extensions: { derivatives: true },
      uniforms: { ...fogU, uTime: timeU, uMouse: { value: new THREE.Vector3(999, 0, 999) }, uMouseOn: { value: 0 }, uKey: { value: gKey }, uSun: { value: sunDir },
        uBase: { value: C(P.gBase) }, uMid: { value: C(P.gMid) }, uTip: { value: C(P.gTip) }, uSunCol: { value: C(P.sunCol) }, uHemi: { value: C(P.hemiSky) },
        uLine: { value: C('#2F5BFF') }, uStyle: { value: STYLE === 'contour' ? 1 : 0 } },
      vertexShader: `attribute vec4 aG; uniform float uTime,uMouseOn; uniform vec3 uMouse;
        varying vec3 vW; varying vec4 vG; varying float vD; varying float vRip; varying float vNear;
        void main(){ vec3 p=position; vec2 dm=p.xz-uMouse.xz; float d=length(dm);
          float ring=sin(d*7.-uTime*5.)*exp(-d*.55)*.055;          // ripples rolling out from the cursor
          float press=-.16*exp(-d*d*1.6);                            // soft dent right under it
          float br=sin(p.x*.35+uTime*.9)*sin(p.z*.3+uTime*.7)*.025;  // slow breathing of the land
          p.y+= (ring+press)*uMouseOn + br;
          vRip=ring*uMouseOn; vNear=exp(-d*d*.08)*uMouseOn;
          vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vG=aG; vec4 mv=viewMatrix*w; vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: NOISE + FOG + `uniform vec3 uKey,uSun,uBase,uMid,uTip,uSunCol,uHemi,uLine; uniform float uStyle,uTime;
        varying vec3 vW; varying vec4 vG; varying float vD; varying float vRip; varying float vNear;
        void main(){
          vec3 fn=normalize(cross(dFdx(vW),dFdy(vW))); if(fn.y<0.) fn=-fn;
          vec3 N=normalize(mix(vG.xyz,fn,.55));
          vec3 V=normalize(cameraPosition-vW);
          float lit=smoothstep(.1,.98,dot(N,uKey)); float ao=vG.w;
          vec3 c;
          if(uStyle<.5){
            // velvet: soft lit body, fibre grain, bright sheen at grazing angles
            float grain=fbm(vW.xz*38.)*.5+fbm(vW.xz*9.)*.5;
            vec3 alb=mix(uBase,uMid,.35+.65*lit); alb=mix(alb,uTip,pow(lit,2.2)*.6); alb*=.9+.2*grain;
            float sheen=pow(1.-max(dot(N,V),0.),2.6);
            c=alb*(uHemi*.42*ao+uSunCol*lit*1.05)+uTip*sheen*.55*(.5+.5*lit)+uSunCol*vRip*2.2;
          } else {
            // contour: porcelain hills with topographic lines that glow near the cursor
            vec3 alb=mix(uBase,uMid,.25+.75*lit); alb=mix(alb,uTip,pow(lit,1.4)*.8);
            c=alb*(.62+.38*lit)*mix(.9,1.,ao);
            float sheen=pow(1.-max(dot(N,V),0.),3.); c+=vec3(1.)*sheen*.18;
            float h=vW.y*4.; float fw=fwidth(h); float fh=fract(h); float l=1.-smoothstep(0.,fw*1.3,min(fh,1.-fh));
            float h2=vW.y*20.; float fw2=fwidth(h2); float fh2=fract(h2); float l2=1.-smoothstep(0.,fw2*1.2,min(fh2,1.-fh2));
            vec2 gd=fract(vW.xz*3.)-.5; float dd=length(gd); float dot1=1.-smoothstep(.035,.035+fwidth(vW.x*3.)*1.5,dd);
            float fade=1.-smoothstep(6.,34.,vD);
            l+=dot1*.55;
            c=mix(c,uLine,clamp(l*(.24+vNear*.7)+l2*.07+vNear*.05,0.,1.)*fade);
          }
          gl_FragColor=vec4(applyFog(c,vD*.9,vW.y),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    scene.add(new THREE.Mesh(sg, surfMat));
  }
  // ===== GROUND SECTION END =====

  // ===== FARHILLS SECTION START (sky agent owns this) =====
  // ---------- far hills: layered ranges with slope shading, aerial haze and a soft (DOF-like) silhouette ----------
  const hillDefs = [
    { z: -210, base: 14, amp: 16, f: 0.012, seed: 11, haze: 0.36, soft: 0.6 },
    { z: -155, base: 7.0, amp: 10, f: 0.022, seed: 4, haze: 0.2, soft: 0.42 },
    { z: -105, base: 2.4, amp: 5, f: 0.034, seed: 7, haze: 0.08, soft: 0.28 }
  ];
  hillDefs.forEach((d, i) => {
    const N = 260, W = 560, pos = [], idx = [], al = [], sl = [], tp = [];
    const ridge = (x) => d.base + d.amp * (fb(x * d.f + d.seed, d.seed) - 0.35) + Math.sin(x * d.f * 0.7 + d.seed) * d.amp * 0.35;
    for (let k = 0; k <= N; k++) {
      const x = -W / 2 + W * k / N;
      const top = ridge(x), zt = d.z + (fb(x * 0.05, i) - 0.5) * 6;
      const s = (ridge(x + 1.5) - ridge(x - 1.5)) / 3;
      pos.push(x, -12, d.z, x, top, zt, x, top + d.soft, zt);
      al.push(1, 1, 0); sl.push(s, s, s); tp.push(top, top, top);
      if (k < N) { const a = k * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    geo.setAttribute('aA', new THREE.Float32BufferAttribute(al, 1)); geo.setAttribute('aS', new THREE.Float32BufferAttribute(sl, 1)); geo.setAttribute('aTop', new THREE.Float32BufferAttribute(tp, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { ...fogU, uCol: { value: C(P.hills[i]) }, uHaze: { value: d.haze }, uHor: { value: C(P.hor) }, uSun: { value: sunDir }, uAmp: { value: d.amp }, uSeed: { value: d.seed } },
      vertexShader: `attribute float aA,aS,aTop; varying float vA,vS,vTop; varying vec3 vW; void main(){ vA=aA; vS=aS; vTop=aTop; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: NOISE + FOG + `varying float vA,vS,vTop; varying vec3 vW; uniform vec3 uCol,uHor,uSun; uniform float uHaze,uAmp,uSeed;
        void main(){
          float depth=max(vTop-vW.y,0.);
          // slope facing the sun is lit, the other side falls into soft shade; strongest near the ridge
          float lam=clamp(.5-vS*uSun.x*6.,0.,1.);
          float n=fbm(vec2(vW.x*.09+uSeed,vW.y*.22));          // spurs / tree mottling
          float sh=mix(.72,1.18,lam)+(n-.5)*.3;
          sh=mix(sh,1.,smoothstep(0.,uAmp*1.4,depth)*.5);
          vec3 c=uCol*sh;
          c*=mix(1.10,.86,smoothstep(0.,uAmp*.8,depth));              // crest catches more light
          // aerial perspective: more haze toward the base (denser air) and with distance
          float hz=uHaze+.22*smoothstep(0.,uAmp*1.2,depth);
          c=mix(c,mix(uFog,uHor,.5),clamp(hz,0.,.9));
          gl_FragColor=vec4(c,vA);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const m = new THREE.Mesh(geo, mat); m.renderOrder = -5 + i; scene.add(m);
  });

  // ===== FARHILLS SECTION END =====

  // ---------- wordmark behind the crest ----------
  const word = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uMap: { value: null }, uCol: { value: C(P.word) }, uHor: { value: C(P.hor) }, uA: { value: 0 }, uWordA: { value: P.wordA } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    toneMapped: false,
    fragmentShader: `varying vec2 vUv; uniform sampler2D uMap; uniform vec3 uCol,uHor; uniform float uA,uWordA;
      void main(){ float a=texture2D(uMap,vUv).a; vec3 c=mix(uHor,uCol,.9+.1*vUv.y); gl_FragColor=vec4(c,a*uA*uWordA);
        #include <colorspace_fragment>
      }`
  }));
  word.renderOrder = 1; word.visible = false; scene.add(word);
  let wordAspect = 3.6;
  function buildWord() {
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 640;
    const FONT = '650 460px Onest, Inter, system-ui, sans-serif'; const x = cv.getContext('2d'); x.font = FONT;
    try { x.letterSpacing = '-28px'; } catch (e) {}
    const txt = 'sumeet', m = x.measureText(txt);
    const w = m.width + 40, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    cv.width = Math.ceil(w); cv.height = Math.ceil(asc + desc + 40);
    const y = cv.getContext('2d'); y.font = FONT; try { y.letterSpacing = '-28px'; } catch (e) {}
    y.fillStyle = '#fff'; y.textBaseline = 'alphabetic'; y.fillText(txt, 20, asc + 20);
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace;
    word.material.uniforms.uMap.value = tex; wordAspect = cv.width / cv.height; word.visible = true; if (vw) { layoutScene(); kick(); }
  }
  const WORD_Z = -40, CAM_Y = 2.0, CAM_Z = 13;
  let wordBaseY = 0;
  function crestTop() { let m = 1e9; for (let x = -9; x <= 9; x += 1) m = Math.min(m, H(x, CREST_Z)); return m + 0.3; }
  function layoutWord() {} // replaced by layoutScene below
  // wordmark removed at the user's request (kept the code path off)

  // ===== GRASS SECTION START (grass agent owns this) =====
  // ---------- grass ----------
  // Fine, dense blades near the camera (log-distributed in depth, wider + sparser with distance),
  // shaded with the terrain's exaggerated normal + curvature AO so the ridges read, translucent tips.
  // blades spread across the view's width; a still drawn wider than the screen gets more of them so the density matches
  const gAr = pcls ? Number(PQ.get('am')) : innerWidth / Math.max(1, innerHeight), gFov = FRAME[clsOf(gAr)].fov;
  const gHt = (a) => Math.max(Math.tan(THREE.MathUtils.degToRad(gFov / 2)) * a, small ? 0.2 : 0.5) * 1.1;
  const BLADES0 = small ? 40000 : 110000;
  const BLADES = pcls ? Math.max(BLADES0, Math.round(BLADES0 * (gHt(gAr) * 9 + 1.7) / (gHt(FRAME[pcls].aref) * 9 + 1.7))) : BLADES0;
  const seg = 5, bpos = [], bidx = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg; if (i < seg) { bpos.push(-0.5, t, 0, 0.5, t, 0); } else bpos.push(0, 1, 0); }
  for (let i = 0; i < seg - 1; i++) { const a = i * 2; bidx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  bidx.push((seg - 1) * 2, (seg - 1) * 2 + 1, seg * 2);
  const bgeo = new THREE.InstancedBufferGeometry();
  bgeo.setAttribute('position', new THREE.Float32BufferAttribute(bpos, 3)); bgeo.setIndex(bidx);
  const off = new Float32Array(BLADES * 3), prm = new Float32Array(BLADES * 4), gin = new Float32Array(BLADES * 4);
  let rs = 1234567; const R = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };
  {
    const ht = gHt(gAr); let rsAfter = 0;
    const D0 = small ? 3.5 : 4.8, D1 = 37;
    for (let i = 0; i < BLADES; i++) {
      const u = Math.pow(R(), 0.9);
      const d = D0 * Math.pow(D1 / D0, u); // distance from the camera plane (z=13)
      const z = 13 - d;
      const x = (R() * 2 - 1) * (ht * d + 1.7);
      off[i * 3] = x; off[i * 3 + 1] = HG(x, z); off[i * 3 + 2] = z;
      gInfo(x, z, gin, i * 4);
      const tall = 0.72 + 0.6 * fb(x * 0.45 + 11, z * 0.45 + 3); // taller / shorter clumps
      const sc = 1.05 - 0.55 * THREE.MathUtils.smoothstep(d, 3, 17) + 0.004 * d;
      prm[i * 4] = (0.12 + R() * 0.14) * tall * sc * (P.gH || 1);                 // height
      prm[i * 4 + 1] = (0.0055 + R() * 0.0055) * (1 + d * 0.1);      // width (wider far away for coverage)
      prm[i * 4 + 2] = (R() * 2 - 1) * 1.2;                          // facing jitter
      prm[i * 4 + 3] = R();
      if (i === BLADES0 - 1) rsAfter = rs;
    }
    rs = rsAfter; // the rest of the scene draws the same random numbers however many blades there are
  }
  bgeo.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 3));
  bgeo.setAttribute('aP', new THREE.InstancedBufferAttribute(prm, 4)); bgeo.setAttribute('aG', new THREE.InstancedBufferAttribute(gin, 4));
  bgeo.instanceCount = BLADES;
  const mouseW = new THREE.Vector3(999, 0, 999);
  const grassMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      ...fogU, uTime: timeU, uWind: { value: reduce ? 0 : 1 }, uMouse: { value: mouseW }, uMouseOn: { value: 0 },
      uBase: { value: C(P.gBase) }, uMidC: { value: C(P.gMid) }, uTip: { value: C(P.gTip) }, uTrans: { value: C(P.trans) },
      uSun: { value: sunDir }, uKey: { value: gKey }, uSunCol: { value: C(P.sunCol) }, uHemi: { value: C(P.hemiSky) }
    },
    vertexShader: NOISE + `
      vec2 gPatch(vec2 xz){ return vec2(fbm(xz*.05+vec2(3.1,7.7)), fbm(xz*.22+vec2(9.,2.))); }
      attribute vec3 aOff; attribute vec4 aP; attribute vec4 aG;
      uniform float uTime,uWind,uMouseOn; uniform vec3 uMouse;
      varying float vT; varying float vVar; varying vec3 vW; varying float vD; varying vec3 vView; varying vec3 vN; varying float vAO; varying float vWave; varying vec2 vPP;
      void main(){
        float t=position.y; float h=aP.x, w=aP.y, r=aP.w;
        vec3 b=aOff;
        vec3 toCam=cameraPosition-b; toCam.y=0.; toCam=normalize(toCam);
        float ca=cos(aP.z), sa=sin(aP.z);
        vec3 side=normalize(vec3(toCam.z*ca - toCam.x*sa, 0., -toCam.x*ca - toCam.z*sa));
        float gust=fbm(b.xz*.07+vec2(uTime*.32,uTime*.11));
        float wind=(gust-.35)*1.4+sin(uTime*1.6+b.x*.5+b.z*.3+r*6.)*.14;
        vec2 bend=vec2(.92,.38)*wind*uWind*.55;
        vec2 dm=b.xz-uMouse.xz; float dd=length(dm); float push=uMouseOn*smoothstep(2.6,0.,dd);
        bend+=(dm/(dd+1e-3))*push*1.15;
        bend+=vec2(sa,ca)*.35*(r-.5);
        float c=t*t;
        float shape=(1.-pow(t,2.4))*(1.-.25*t);
        vec3 p=b+side*position.x*w*shape;
        p.y+=t*h*(1.-.3*min(1.,dot(bend,bend))*c);
        p.xz+=bend*c*h;
        vT=t; vVar=fbm(b.xz*.75+vec2(1.7,4.2))*.6+r*.45; vW=p; vAO=aG.w; vWave=gust; vPP=gPatch(b.xz);
        // soft lawn normal: mostly the (exaggerated) terrain normal, a little blade roundness
        vec3 bn=normalize(cross(side,vec3(bend.x*c,1.,bend.y*c)));
        if(dot(bn,toCam)<0.) bn=-bn;
        vN=normalize(aG.xyz*.9+normalize(bn+side*position.x*1.6)*.1);
        vec4 mv=viewMatrix*vec4(p,1.); vD=-mv.z; vView=normalize(cameraPosition-p);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: NOISE + FOG + GSHADE + `
      uniform vec3 uTrans;
      varying float vT; varying float vVar; varying vec3 vW; varying float vD; varying vec3 vView; varying vec3 vN; varying float vAO; varying float vWave; varying vec2 vPP;
      void main(){
        float farA=smoothstep(4.,18.,vD);
        vec3 alb=gAlbedoP(mix(vT,.5+.5*vT,farA),vVar,vPP);
        float lit=gLit(normalize(vN));
        float far=smoothstep(5.,22.,vD); float root=mix(mix(.28,.95,far),1.,smoothstep(0.,.85,vT));
        vec3 c=gLight(alb,lit,vAO*root);
        float back=pow(max(dot(-vView,uSun),0.),2.);
        c+=uTrans*alb*back*vT*vT*.9*(.35+.65*lit);
        c*=1.+(vWave-.45)*.22*vT;
        gl_FragColor=vec4(applyFog(c,vD,vW.y),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const grass = new THREE.Mesh(bgeo, grassMat); grass.frustumCulled = false; scene.add(grass);
  // carpet: level lawn that keeps scrolling up with the page; blades wrap around the camera
  const CARPET = small ? 26000 : 60000, CZ0 = 8.2, CL = 15;
  const cgeo = new THREE.InstancedBufferGeometry();
  cgeo.setAttribute('position', bgeo.attributes.position); cgeo.setIndex(bgeo.index);
  { const co = new Float32Array(CARPET * 3), cp = new Float32Array(CARPET * 4), cg = new Float32Array(CARPET * 4);
    for (let i = 0; i < CARPET; i++) {
      const z = R() * CL, x = (R() * 2 - 1) * 11;
      co[i * 3] = x; co[i * 3 + 1] = 0.08; co[i * 3 + 2] = z;
      cg[i * 4] = 0; cg[i * 4 + 1] = 1; cg[i * 4 + 2] = 0.12; cg[i * 4 + 3] = 0.95 + 0.1 * R();
      const tall = 0.72 + 0.6 * fb(x * 0.45 + 11, z * 0.45 + 3);
      cp[i * 4] = (0.13 + R() * 0.15) * tall * (P.gH || 1); cp[i * 4 + 1] = (0.0055 + R() * 0.0055) * 1.5; cp[i * 4 + 2] = (R() * 2 - 1) * 1.2; cp[i * 4 + 3] = R(); }
    cgeo.setAttribute('aOff', new THREE.InstancedBufferAttribute(co, 3)); cgeo.setAttribute('aP', new THREE.InstancedBufferAttribute(cp, 4)); cgeo.setAttribute('aG', new THREE.InstancedBufferAttribute(cg, 4)); }
  cgeo.instanceCount = CARPET;
  const carpetMat = grassMat.clone();
  carpetMat.uniforms = { ...grassMat.uniforms, uCamZ: { value: 13 } };
  carpetMat.vertexShader = grassMat.vertexShader.replace('uniform float uTime,uWind,uMouseOn;', 'uniform float uTime,uWind,uMouseOn,uCamZ;')
    .replace('vec3 b=aOff;', 'vec3 b=aOff; float zs=uCamZ-14.; b.z=zs+mod(aOff.z-zs,' + CL.toFixed(1) + '); if(b.z<' + CZ0.toFixed(1) + '){ gl_Position=vec4(2.,2.,2.,1.); return; }');
  const carpet = new THREE.Mesh(cgeo, carpetMat); carpet.frustumCulled = false; scene.add(carpet);
  // ===== GRASS SECTION END =====

  // ===== LIGHT SECTION START (sky agent owns this) =====
  // ---------- light + env ----------
  const hemi = new THREE.HemisphereLight(C(P.hemiSky), C(P.hemiGround), 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(C(P.sunCol), 2.6); sun.position.copy(sunDir).multiplyScalar(30); scene.add(sun);
  { // env map from a soft gradient of this sky
    const envScene = new THREE.Scene();
    const envMat = new THREE.ShaderMaterial({ side: THREE.BackSide,
      uniforms: { uTop: { value: C(P.top) }, uHor: { value: C(P.hor) }, uG: { value: C(P.gMid) }, uSun: { value: sunDir }, uSunCol: { value: C(P.sunCol) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec3 vD; uniform vec3 uTop,uHor,uG,uSun,uSunCol; void main(){ float e=vD.y; vec3 c=e>0.?mix(uHor,uTop,smoothstep(0.,.6,e)):mix(uHor,mix(uHor,uG,.5),smoothstep(0.,-.4,e));
        c+=uSunCol*pow(max(dot(vD,uSun),0.),40.)*6.; c+=vec3(1.)*smoothstep(.55,.6,e)*smoothstep(.75,.7,e)*.6; gl_FragColor=vec4(c,1.); }` });
    envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), envMat));
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(envScene, 0.02).texture; pm.dispose();
    scene.environmentIntensity = 0.9;
  }

  // ===== LIGHT SECTION END =====

  // ===== OBJECTS SECTION START (grass agent owns this) =====
  // objects removed: the project cards sit on the grass instead
  const objs = [];

  // ===== OBJECTS SECTION END =====

  // ---------- motes / fireflies ----------
  const MN = P.moteN, mp = new Float32Array(MN * 3), mr = new Float32Array(MN);
  for (let i = 0; i < MN; i++) { const z = 9 - R() * 22, x = (R() * 2 - 1) * (4 + (13 - z) * 0.55); mp[i * 3] = x; mp[i * 3 + 1] = H(x, z) + 0.2 + R() * 2.2; mp[i * 3 + 2] = z; mr[i] = R(); }
  const mgeo = new THREE.BufferGeometry(); mgeo.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mgeo.setAttribute('aR', new THREE.BufferAttribute(mr, 1));
  const motes = new THREE.Points(mgeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: timeU, uCol: { value: C(P.motes) }, uGlow: { value: P.moteGlow }, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float aR; uniform float uTime,uPR; varying float vA; void main(){ vec3 p=position; p.x+=sin(uTime*.3+aR*20.)*.6; p.y+=sin(uTime*.5+aR*9.)*.35; p.z+=cos(uTime*.25+aR*13.)*.5;
      vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=(6.+aR*7.)*uPR*(10./-mv.z); vA=.35+.65*(.5+.5*sin(uTime*(1.2+aR*2.)+aR*30.)); }`,
    fragmentShader: `uniform vec3 uCol; uniform float uGlow; varying float vA; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,0.,d); a*=a; gl_FragColor=vec4(uCol*uGlow,a*vA*.8); }` }));
  motes.frustumCulled = false; scene.add(motes);

  // ---------- camera path (pitch adapts so the crest sits just under the hero text) ----------
  const camA = { pos: new THREE.Vector3(0, CAM_Y, CAM_Z), look: new THREE.Vector3() };
  let S1 = 800, ppu = 120;
  let vw = 0, vh = 0;
  const ndcTmp = new THREE.Vector2(), ray = new THREE.Raycaster();
  function subBottom() { const el = document.querySelector('#top .sub') || document.getElementById('top'); return el.getBoundingClientRect().bottom + scrollY; }
  let layoutY = 0; // lens shift in pixels: moves the whole view up or down without tilting the camera
  function setOff(extra) { if (natDraw) camera.setViewOffset(vw, vh, 0, layoutY, vw, Math.round(vh * 1.95)); else if (pcls) camera.setViewOffset(vw, vh / SPAN, 0, layoutY + extra, vw, vh); else camera.setViewOffset(vw, vh, 0, layoutY + extra, vw, vh); }
  function layoutScene() {
    const F = FRAME[clsOf(vw / vh)], portrait = clsOf(vw / vh) === 'p';
    camera.fov = F.fov; camera.updateProjectionMatrix();
    skyMat.uniforms.uAspect.value = F.aref; skyMat.uniforms.uEnvK.value = camera.aspect / F.aref;
    const tf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const wantPx = vh * (portrait ? 0.07 : 0.12);
    const sb = pcls ? F.cf0 * vh - wantPx : subBottom() + (portrait ? 14 : 20);
    // where the crest sits: the big hill rises just past the bottom of the subheading (index.html: meadowCf); old rule as a fallback
    const cf = pcls ? F.cf0 : window.meadowCf ? window.meadowCf(vw, vh, nat ? vh : canvas.clientHeight || vh) : Math.min(CF_HI, Math.max(CF_LO, (sb + wantPx) / vh));
    const dC = CAM_Z - CREST_Z, ct = crestTop();
    const pitch = Math.atan((ct - CAM_Y) / dC) - Math.atan((1 - 2 * F.cf0) * tf);
    // live: shift the view so the crest lands at cf; still: draw the whole band the crest can move through (SPAN screen heights)
    layoutY = pcls ? (F.cf0 - CF_HI) * vh / SPAN : -(cf - F.cf0) * vh;
    camA.look.set(0, CAM_Y + Math.tan(pitch) * 33, CAM_Z - 33);
    // pixels the lawn moves per unit the camera travels back, measured at the fully shifted view
    S1 = vh * 0.95;
    camera.position.copy(camA.pos); camera.lookAt(camA.look); setOff(S1); camera.updateMatrixWorld();
    const pt = new THREE.Vector3(); { ndcTmp.set(0, -0.2); ray.setFromCamera(ndcTmp, camera); const o = ray.ray.origin, d = ray.ray.direction; const t = (o.y - 0.08) / -d.y; pt.copy(o).addScaledVector(d, Math.max(0.5, t)); }
    const a = pt.clone().project(camera).y; camera.position.z += 1; camera.updateMatrixWorld(); const b2 = pt.clone().project(camera).y;
    ppu = Math.max(20, Math.abs(a - b2) * vh / 2); camera.position.copy(camA.pos); setOff(0); camera.updateMatrixWorld();
    // wordmark (off): top just under the text, bottom 30% hidden behind the crest
    const dW = CAM_Z - WORD_Z;
    const topY = CAM_Y + dW * Math.tan(pitch + Math.atan((1 - 2 * sb / vh) * tf));
    const sight = CAM_Y + (ct - CAM_Y) * dW / dC;
    let hgt = Math.max(0.5, (topY - sight) / 0.7);
    const maxW = 2 * dW * tf * camera.aspect * (portrait ? 0.9 : 0.86);
    if (hgt * wordAspect > maxW) hgt = maxW / wordAspect;
    word.scale.set(hgt * wordAspect, hgt, 1);
    wordBaseY = sight - 0.3 * hgt + hgt / 2;
    word.position.set(0, wordBaseY, WORD_Z);
    if (!pcls) window.__meadowFrame = { cls: clsOf(vw / vh), cf, shift: -layoutY, vw, vh };
  }
  function resize() {
    if (nat && vw && innerWidth === vw && Math.abs(innerHeight - vh) < 220) return; // the address bar sliding in/out is not a resize
    vw = innerWidth; vh = innerHeight; skyR.setSize(vw, vh, false);
    if (nat) { const th = Math.round(vh * 1.95); renderer.setSize(vw, th, false); const st = canvas.style; st.width = vw + 'px'; st.height = th + 'px'; st.top = -Math.round(vh * 0.95) + 'px'; st.marginBottom = -th + 'px'; } else renderer.setSize(vw, vh, false);
    camera.aspect = pcls ? vw / (vh / SPAN) : vw / vh; layoutScene();
  }
  resize(); addEventListener('resize', () => { resize(); kick(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layoutScene(); kick(); });

  // ---------- input ----------
  let mx = 0, my = 0, tmx = 0, tmy = 0, px = -1, py = -1, mouseOn = 0, tMouseOn = 0;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; px = e.clientX; py = e.clientY; tmx = px / vw * 2 - 1; tmy = py / vh * 2 - 1; tMouseOn = 1; kick(); }, { passive: true });
  document.addEventListener('pointerleave', () => { tMouseOn = 0; });
  const ndc = new THREE.Vector2();
  function mouseToGround() {
    if (px < 0) return;
    ndc.set(px / vw * 2 - 1, -(py / vh * 2 - 1)); ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction; let t = 0.5, prev = o.y - H(o.x, o.z);
    for (let i = 0; i < 90; i++) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t, diff = y - H(x, z); if (diff < 0) { mouseW.set(x, y, z); return; } prev = diff; t += 0.25 + t * 0.03; }
    mouseW.set(999, 0, 999);
  }

  // ---------- scroll + intro ----------
  const sheet = document.getElementById('experience');
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let introT = 1, sScroll = 0; const introStart = performance.now() + 250;
  const tmpPos = new THREE.Vector3(), tmpLook = new THREE.Vector3(), proj = new THREE.Vector3();
  let running = false, last = performance.now();
  function kick() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  addEventListener('scroll', kick, { passive: true });

  let lastScroll = 0, shown = false;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduce && !posterMode) timeU.value += dt; // a still is drawn at time 0, the moment the live scene starts from
    if (introT < 1) introT = Math.max(0, Math.min(1, (now - introStart) / 2600));
    const ie = ease(introT);
    const sy = Math.max(0, scrollY), shift = Math.min(sy, S1), travel = Math.max(0, sy - S1) / ppu;
    mx += (tmx - mx) * Math.min(1, dt * 3); my += (tmy - my) * Math.min(1, dt * 3);
    mouseOn += (tMouseOn - mouseOn) * Math.min(1, dt * 4);
    tmpPos.copy(camA.pos); tmpLook.copy(camA.look); tmpPos.z += travel; tmpLook.z += travel;
    tmpPos.y += (1 - ie) * 1.6; tmpPos.z += (1 - ie) * 3.5; tmpLook.y += (1 - ie) * 2.2;
    if (!coarse && !reduce) { tmpPos.x += mx * 0.55; tmpPos.y -= my * 0.18; }
    camera.position.copy(tmpPos); camera.lookAt(tmpLook); camera.updateMatrixWorld();
    // the sky stays put (unshifted rays); the land is drawn with a lens shift equal to the scroll
    setOff(0);
    skyMat.uniforms.uInvProj.value.copy(camera.projectionMatrixInverse); skyMat.uniforms.uCamWorld.value.copy(camera.matrixWorld);
    skyR.render(skyScene, camera);
    setOff(shift);
    carpetMat.uniforms.uCamZ.value = camera.position.z;
    proj.set(0, 0.3, CZ0).project(camera); grass.visible = STYLE === 'grass' && proj.y < 1.15; carpet.visible = STYLE === 'grass' && proj.y > -1.05;
    if (surfMat) { surfMat.uniforms.uMouse.value.copy(mouseW); surfMat.uniforms.uMouseOn.value = mouseOn; }
    word.material.uniforms.uA.value = THREE.MathUtils.smoothstep(introT, 0.25, 0.9);
    word.position.y = wordBaseY - (1 - ie) * word.scale.y * 0.8;
    mouseToGround(); grassMat.uniforms.uMouseOn.value = mouseOn;
    // objects: idle bob, lift + spin when the cursor is near
    for (const o of objs) {
      proj.copy(o.base).project(camera);
      const sx = (proj.x * 0.5 + 0.5) * vw, sy = (-proj.y * 0.5 + 0.5) * vh;
      const near = px < 0 ? 0 : Math.max(0, 1 - Math.hypot(sx - px, sy - py) / 170);
      o.hover += (near - o.hover) * Math.min(1, dt * 5);
      const t = timeU.value + o.ph;
      o.grp.position.set(o.base.x, o.base.y + Math.sin(t * 1.1) * 0.05 + o.hover * 0.45 + (1 - ie) * -0.6, o.base.z);
      o.spin += dt * (0.12 + o.hover * 2.4) * (reduce ? 0 : 1);
      o.mesh.rotation.y = (o.kind === 'coin' ? -0.4 : 0.4) + (o.kind === 'coin' ? Math.sin(o.spin) * 0.6 : o.spin);
      o.sh.material.opacity = (g === '3' ? 0.6 : 0.42) * (1 - o.hover * 0.5);
      o.sh.scale.setScalar(1 + o.hover * 0.35);
    }
    if (nat) { natDraw = true; setOff(0); }
    renderer.render(scene, camera);
    natDraw = false;
    if (!shown) { shown = true; requestAnimationFrame(() => body.classList.add('meadow-live')); }
    lastScroll = scrollY; body.classList.toggle('meadow-scrolled', scrollY > vh * 0.25); body.classList.toggle('meadow-solid', scrollY > vh * 0.42);
    if (!reduce || introT < 1) requestAnimationFrame(frame); else running = false;
  }
  if (renderer.compileAsync) renderer.compileAsync(scene, camera).then(kick, kick); else kick();


  // ---------- cards: gentle 3D tilt toward the cursor ----------
  if (!coarse && !reduce) {
    document.querySelectorAll('.wk .cv').forEach((cv) => {
      let raf = 0;
      cv.addEventListener('pointermove', (e) => {
        const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
          cv.style.transform = `perspective(1100px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-6px)`;
          cv.style.setProperty('--gx', (x + 0.5) * 100 + '%'); cv.style.setProperty('--gy', (y + 0.5) * 100 + '%');
        });
      });
      cv.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); cv.style.transform = ''; });
    });
  }
  body.classList.add('meadow-ready');
}
// build the scene after the page has painted and its own scripts have run, so nothing waits on it
function meadowGo() { (window.requestIdleCallback || function (f) { return setTimeout(f, 1); })(meadowInit, { timeout: 300 }); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', meadowGo); else meadowGo();
