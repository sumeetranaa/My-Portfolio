/* Hero background. ?g=1 word field (your old site, ported), ?g=2 word flashlight, ?g=3 soft aurora, ?g=4 spotlight grid. */
(function(){
  var main=document.getElementById('main'); if(!main) return;
  var mode=+(new URLSearchParams(location.search).get('g')||window.HERO_BG_MODE||1);
  var box=document.createElement('div'); box.className='hbg'+(mode===3?' hbg-aur':mode===4?' hbg-grid':''); box.setAttribute('aria-hidden','true');
  main.insertBefore(box,main.firstChild);
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches, coarse=matchMedia('(hover:none),(pointer:coarse)').matches;
  var mx=-99999,my=-99999,active=false,t0=performance.now();
  function height(){ var mr=main.getBoundingClientRect(), card=main.querySelector('.wk .cv');
    var h=card?(card.getBoundingClientRect().top-mr.top+60):innerHeight; box.style.height=Math.max(300,Math.round(h))+'px'; }
  addEventListener('pointermove',function(e){ if(e.pointerType==='touch') return; var r=box.getBoundingClientRect(); mx=e.clientX-r.left; my=e.clientY-r.top; active=(my>-40&&my<r.height+40); },{passive:true});
  document.addEventListener('pointerleave',function(){active=false});

  /* ---------- 1 & 2: word field ---------- */
  var items=[];
  function wordField(){
    var WORDS=['UX','DESIGN','RESEARCH','WIREFRAMES','PROTOTYPE','PRODUCT','INTERACTION','SYSTEMS','DISCOVERY','EMPATHY','ACCESSIBILITY','USABILITY'];
    var RADIUS=190,PUSH=74,EASE=.14, flash=mode===2;
    function rand(seed){ return function(){ seed^=seed<<13; seed^=seed>>>17; seed^=seed<<5; return (seed>>>0)/4294967296; }; }
    function build(){
      box.innerHTML=''; items=[]; height();
      var W=box.clientWidth,H=box.clientHeight; if(!W||!H) return;
      var small=W<640,ROW=small?46:40,GAP=small?42:30,BAND=160,rows=Math.ceil(H/ROW)+2,rnd=rand(0x9e3779b9);
      var widths=WORDS.map(function(w){ var m=document.createElement('span'); m.className='w'; m.style.visibility='hidden'; m.textContent=w; box.appendChild(m); var d=m.getBoundingClientRect().width; box.removeChild(m); return d; });
      var frag=document.createDocumentFragment(), prev=[];
      for(var r=0;r<rows;r++){ var x=-((r%3)*44+(r%2)*20), y=r*ROW, cur=[], l1=-1,l2=-1;
        while(x<W){ var bad={}; if(l1>=0)bad[l1]=1; if(l2>=0)bad[l2]=1; prev.forEach(function(p){ if(Math.abs(p.x-x)<BAND) bad[p.idx]=1; });
          var pool=[]; for(var i=0;i<WORDS.length;i++) if(!bad[i]) pool.push(i); if(!pool.length) for(i=0;i<WORDS.length;i++) pool.push(i);
          var idx=pool[(rnd()*pool.length)|0], el=document.createElement('span'); el.className='w'; el.textContent=WORDS[idx]; el.style.left=x+'px'; el.style.top=y+'px';
          if(flash) el.style.setProperty('--o','.04'); frag.appendChild(el); items.push({el:el,bx:x,by:y,x:0,y:0,px:0,py:0,o:.04,po:-1});
          cur.push({idx:idx,x:x}); l2=l1; l1=idx; x+=widths[idx]+GAP; }
        prev=cur; }
      box.appendChild(frag);
    }
    function tick(now){
      var t=(now-t0)/1000, tx0=mx,ty0=my,on=active;
      if(!on&&flash){ tx0=box.clientWidth*(.55+.3*Math.sin(t*.35)); ty0=box.clientHeight*(.4+.25*Math.cos(t*.29)); on=true; } // idle sweep so the flashlight is never dead
      var r2=RADIUS*RADIUS, FR=flash?230:0, f2=FR*FR;
      for(var k=0;k<items.length;k++){ var it=items[k],tx=0,ty=0, dx=it.bx-(active?mx:-99999), dy=it.by-(active?my:-99999), d2=dx*dx+dy*dy;
        if(active&&d2<r2){ var d=Math.sqrt(d2)||1e-4,f=(RADIUS-d)/RADIUS,fall=f*f; tx=dx/d*fall*PUSH; ty=dy/d*fall*PUSH; }
        it.x+=(tx-it.x)*EASE; it.y+=(ty-it.y)*EASE; if(Math.abs(it.x)<.06&&tx===0) it.x=0; if(Math.abs(it.y)<.06&&ty===0) it.y=0;
        if(it.x!==it.px||it.y!==it.py){ it.el.style.transform='translate3d('+it.x.toFixed(2)+'px,'+it.y.toFixed(2)+'px,0)'; it.px=it.x; it.py=it.y; }
        if(flash){ var fx=it.bx-tx0,fy=it.by-ty0,fd=fx*fx+fy*fy, target=on&&fd<f2?.04+Math.pow(1-Math.sqrt(fd)/FR,1.5)*.5:.04; it.o+=(target-it.o)*.12;
          if(Math.abs(it.o-it.po)>.004){ it.el.style.setProperty('--o',it.o.toFixed(3)); it.po=it.o; } } }
      if(!reduce&&!coarse||flash&&!reduce) requestAnimationFrame(tick);
    }
    build(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(build);
    var rz; new ResizeObserver(function(){clearTimeout(rz);rz=setTimeout(build,180)}).observe(main);
    if(!reduce) requestAnimationFrame(tick);
  }

  /* ---------- 3: soft aurora (three blurred lights that trail the cursor, in your AI gradient) ---------- */
  function aurora(){
    height(); var cols=['#2F5BFF','#ff368b','#ff9c2f'], op=[.12,.10,.09], lag=[.05,.035,.022], off=[[-120,40],[40,-60],[150,50]], L=[];
    cols.forEach(function(c,i){ var e=document.createElement('i'); e.style.background=c; e.style.opacity=op[i]; box.appendChild(e); L.push({e:e,x:0,y:0}); });
    function tick(now){ var t=(now-t0)/1000,W=box.clientWidth,H=box.clientHeight;
      L.forEach(function(l,i){ var tx=active?mx+off[i][0]:W*(.62+.18*Math.sin(t*.25+i*1.7))+off[i][0]*.3, ty=active?my+off[i][1]:H*(.4+.2*Math.cos(t*.21+i*1.3))+off[i][1]*.3;
        if(!l.x) { l.x=tx; l.y=ty; } l.x+=(tx-l.x)*lag[i]; l.y+=(ty-l.y)*lag[i]; l.e.style.transform='translate3d('+l.x.toFixed(1)+'px,'+l.y.toFixed(1)+'px,0)'; });
      if(!reduce) requestAnimationFrame(tick); }
    tick(performance.now()); addEventListener('resize',height);
  }

  /* ---------- 4: spotlight grid (hairlines exist only where the cursor lights them) ---------- */
  function grid(){
    height(); var x=0,y=0;
    function tick(now){ var t=(now-t0)/1000,W=box.clientWidth,H=box.clientHeight,tx=active?mx:W*(.62+.2*Math.sin(t*.3)),ty=active?my:H*(.4+.22*Math.cos(t*.25));
      if(!x){x=tx;y=ty;} x+=(tx-x)*.1; y+=(ty-y)*.1; box.style.setProperty('--x',x.toFixed(1)+'px'); box.style.setProperty('--y',y.toFixed(1)+'px');
      if(!reduce) requestAnimationFrame(tick); }
    tick(performance.now()); addEventListener('resize',height);
  }
  (mode===3?aurora:mode===4?grid:wordField)();
  addEventListener('load',height);
})();
