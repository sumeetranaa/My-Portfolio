/* Hero word field (ported from the previous site): words sit behind the hero and are pushed away by the cursor. */
(function(){
  var main=document.getElementById('main'); if(!main) return;
  var box=document.createElement('div'); box.className='hwf'; box.setAttribute('aria-hidden','true'); main.insertBefore(box,main.firstChild);
  var WORDS=['UX','DESIGN','RESEARCH','WIREFRAMES','PROTOTYPE','PRODUCT','INTERACTION','SYSTEMS','DISCOVERY','EMPATHY','ACCESSIBILITY','USABILITY'];
  var RADIUS=190,PUSH=74,EASE=.14;
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches, coarse=matchMedia('(hover:none),(pointer:coarse)').matches;
  var items=[],mx=-99999,my=-99999,active=false,raf=null;
  function height(){ var mr=main.getBoundingClientRect(), card=main.querySelector('.wk .cv');
    box.style.height=Math.max(300,Math.round(card?card.getBoundingClientRect().top-mr.top+60:innerHeight))+'px'; }
  function rand(seed){ return function(){ seed^=seed<<13; seed^=seed>>>17; seed^=seed<<5; return (seed>>>0)/4294967296; }; }
  function build(){
    box.innerHTML=''; items=[]; height();
    var W=box.clientWidth,H=box.clientHeight; if(!W||!H) return;
    var small=W<640,ROW=small?46:40,GAP=small?42:30,BAND=160,rows=Math.ceil(H/ROW)+2,rnd=rand(0x9e3779b9);
    var widths=WORDS.map(function(w){ var m=document.createElement('span'); m.className='w'; m.style.visibility='hidden'; m.textContent=w; box.appendChild(m); var d=m.getBoundingClientRect().width; box.removeChild(m); return d; });
    var frag=document.createDocumentFragment(),prev=[];
    for(var r=0;r<rows;r++){ var x=-((r%3)*44+(r%2)*20),y=r*ROW,cur=[],l1=-1,l2=-1;
      while(x<W){ var bad={}; if(l1>=0)bad[l1]=1; if(l2>=0)bad[l2]=1; prev.forEach(function(p){ if(Math.abs(p.x-x)<BAND) bad[p.idx]=1; });
        var pool=[]; for(var i=0;i<WORDS.length;i++) if(!bad[i]) pool.push(i); if(!pool.length) for(i=0;i<WORDS.length;i++) pool.push(i);
        var idx=pool[(rnd()*pool.length)|0],el=document.createElement('span'); el.className='w'; el.textContent=WORDS[idx]; el.style.left=x+'px'; el.style.top=y+'px';
        frag.appendChild(el); items.push({el:el,bx:x,by:y,x:0,y:0,px:0,py:0}); cur.push({idx:idx,x:x}); l2=l1; l1=idx; x+=widths[idx]+GAP; }
      prev=cur; }
    box.appendChild(frag);
  }
  function tick(){
    var r2=RADIUS*RADIUS;
    for(var k=0;k<items.length;k++){ var it=items[k],tx=0,ty=0;
      if(active){ var dx=it.bx-mx,dy=it.by-my,d2=dx*dx+dy*dy; if(d2<r2){ var d=Math.sqrt(d2)||1e-4,f=(RADIUS-d)/RADIUS,fall=f*f; tx=dx/d*fall*PUSH; ty=dy/d*fall*PUSH; } }
      it.x+=(tx-it.x)*EASE; it.y+=(ty-it.y)*EASE; if(Math.abs(it.x)<.06&&tx===0) it.x=0; if(Math.abs(it.y)<.06&&ty===0) it.y=0;
      if(it.x!==it.px||it.y!==it.py){ it.el.style.transform='translate3d('+it.x.toFixed(2)+'px,'+it.y.toFixed(2)+'px,0)'; it.px=it.x; it.py=it.y; } }
    raf=requestAnimationFrame(tick);
  }
  build(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(build); addEventListener('load',build);
  var rz; if('ResizeObserver' in window) new ResizeObserver(function(){clearTimeout(rz);rz=setTimeout(build,180)}).observe(main);
  if(!reduce&&!coarse){
    addEventListener('pointermove',function(e){ var r=box.getBoundingClientRect(); mx=e.clientX-r.left; my=e.clientY-r.top; active=(my>-40&&my<r.height+40); },{passive:true});
    document.addEventListener('pointerleave',function(){active=false});
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ if(raf===null) tick(); } else if(raf!==null){ cancelAnimationFrame(raf); raf=null; } }); }).observe(box); else tick();
  }
})();
