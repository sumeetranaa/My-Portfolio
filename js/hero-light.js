/* Cursor = light source. ?g=1 studio light, ?g=2 specular (adds a highlight bloom), ?g=3 warm light with cool shadows. */
(function(){
  var main=document.getElementById('main'); if(!main) return;
  var mode=+(new URLSearchParams(location.search).get('g')||window.HERO_LIGHT_MODE||1);
  document.documentElement.classList.add('hl-on');
  var dim=document.createElement('div'); dim.className='hlight m'+mode; dim.setAttribute('aria-hidden','true'); main.insertBefore(dim,main.firstChild);
  var bloom=document.createElement('div'); bloom.className='hlightb'+(mode===3?' warm on':mode===2?' on':''); bloom.setAttribute('aria-hidden','true'); main.insertBefore(bloom,main.firstChild);
  var root=document.documentElement;
  if(mode===3){ root.style.setProperty('--sc','rgba(40,70,180,.20)'); root.style.setProperty('--rim','rgba(255,120,70,.9)'); root.style.setProperty('--sheen','rgba(255,170,110,.55)'); }
  if(mode===2){ root.style.setProperty('--sheen','rgba(255,255,255,.7)'); root.style.setProperty('--rim','rgba(47,91,255,.7)'); }
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var els=[].slice.call(document.querySelectorAll('#top h1,#top .sub,#top .lift-eyebrow,#work .mono')), cards=[].slice.call(document.querySelectorAll('.wk .cv'));
  var lx=0,ly=0,tx=0,ty=0,active=false,moved=false,t0=performance.now(),H=600;
  function height(){ var mr=main.getBoundingClientRect(), card=main.querySelector('.wk .cv'); H=Math.max(300,Math.round((card?card.getBoundingClientRect().top-mr.top+80:innerHeight)));
    dim.style.height=H+'px'; bloom.style.height=H+'px'; }
  addEventListener('pointermove',function(e){ if(e.pointerType==='touch') return; tx=e.clientX; ty=e.clientY; active=true; moved=true; },{passive:true});
  document.addEventListener('pointerleave',function(){active=false});
  function setShadow(el,cx,cy,strength){ var dx=cx-lx,dy=cy-ly,d=Math.hypot(dx,dy)||1, off=7+Math.min(9,d/90), prox=Math.max(0,1-d/900);
    el.style.setProperty('--sx',(-dx/d*off).toFixed(1)+'px'); el.style.setProperty('--sy',(-dy/d*off).toFixed(1)+'px'); el.style.setProperty('--sb',(10+Math.min(16,d/60)).toFixed(0)+'px');
    if(mode===3) el.style.setProperty('--sc','rgba(40,70,200,'+(.10+prox*.14).toFixed(3)+')'); else el.style.setProperty('--sc','rgba(11,13,18,'+(.08+prox*.12+(strength||0)).toFixed(3)+')'); }
  function frame(now){
    var t=(now-t0)/1000;
    if(!moved||(!active&&false)){ tx=innerWidth*(.6+.22*Math.sin(t*.4)); ty=innerHeight*(.35+.2*Math.cos(t*.33)); }
    lx+=(tx-lx)*.15; ly+=(ty-ly)*.15;
    var mr=main.getBoundingClientRect(); var x=lx-mr.left, y=ly-mr.top;
    dim.style.setProperty('--x',x.toFixed(1)+'px'); dim.style.setProperty('--y',y.toFixed(1)+'px'); bloom.style.setProperty('--x',x.toFixed(1)+'px'); bloom.style.setProperty('--y',y.toFixed(1)+'px');
    els.forEach(function(el){ var r=el.getBoundingClientRect(); if(r.bottom<-50||r.top>innerHeight+50) return; setShadow(el,r.left+r.width/2,r.top+r.height/2); });
    cards.forEach(function(c){ var r=c.getBoundingClientRect(); if(r.bottom<-50||r.top>innerHeight+50) return;
      c.style.setProperty('--mx',(lx-r.left).toFixed(1)+'px'); c.style.setProperty('--my',(ly-r.top).toFixed(1)+'px'); setShadow(c,r.left+r.width/2,r.top+r.height/2,.06); });
    if(!reduce) requestAnimationFrame(frame);
  }
  height(); addEventListener('resize',height); addEventListener('load',height); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(height);
  lx=tx=innerWidth*.6; ly=ty=innerHeight*.35;
  if(reduce) frame(performance.now()); else requestAnimationFrame(frame);
})();
