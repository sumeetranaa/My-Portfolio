/* Hero metal. ?g=1 engraved dots, ?g=2 haptic ripples, ?g=3 vibrating grooves, ?g=4 pressed metal tiles. All greyscale; the cursor is the light. */
(function(){
  var main=document.getElementById('main'); if(!main) return;
  var mode=+(new URLSearchParams(location.search).get('g')||window.HERO_METAL_MODE||1);
  var cv=document.createElement('canvas'); cv.className='hmetal'; cv.setAttribute('aria-hidden','true'); main.insertBefore(cv,main.firstChild);
  var ctx=cv.getContext('2d'), dpr=Math.min(devicePixelRatio||1,2), reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var W=0,H=0,cell=26,cols=0,rows=0,TAU=6.2832;
  function size(){
    var mr=main.getBoundingClientRect(), card=main.querySelector('.wk .cv');
    var bottom=card?(card.getBoundingClientRect().top-mr.top+70):innerHeight;
    W=Math.round(main.clientWidth); H=Math.max(300,Math.round(bottom));
    cell=mode===4?(W<700?30:38):mode===3?12:(W<700?20:26);
    cv.style.height=H+'px'; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    cols=Math.ceil(W/cell)+2; rows=Math.ceil(H/cell)+2; }
  var mx=0,my=0,lx=0,ly=0,s=0,ts=0,moved=false,pmx=0,pmy=0,lastSpawn=0,waves=[],t0=performance.now();
  function spawn(x,y,amp,now){ waves.push({x:x,y:y,t:now,a:amp}); if(waves.length>14) waves.shift(); }
  addEventListener('pointermove',function(e){
    if(e.pointerType==='touch') return;
    var r=cv.getBoundingClientRect(); mx=e.clientX-r.left; my=e.clientY-r.top; ts=(my>-60&&my<H+30)?1:0;
    var now=performance.now(), v=Math.hypot(mx-pmx,my-pmy); pmx=mx; pmy=my;
    if(moved && ts && now-lastSpawn>70 && v>6){ lastSpawn=now; spawn(mx,my,Math.min(1,v/40),now); }
    moved=true; });
  addEventListener('pointerdown',function(e){ if(!ts) return; var r=cv.getBoundingClientRect(); spawn(e.clientX-r.left,e.clientY-r.top,1.3,performance.now()); });
  document.addEventListener('pointerleave',function(){ts=0});
  var C=480, SIG=60;
  function wave(x,y,now){ var v=0; for(var k=0;k<waves.length;k++){ var w=waves[k], a=(now-w.t)/1000; if(a>2.4) continue;
      var d=Math.hypot(x-w.x,y-w.y), r=C*a, q=(d-r)/SIG; if(q>3||q<-3) continue;
      v+=w.a*Math.exp(-a*1.5)*Math.exp(-q*q)*Math.cos(q*2.1); } return v; }
  function plate(){ // faint brushed-metal sheen so the surface reads as one piece
    var g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,'rgba(236,239,245,.55)'); g.addColorStop(.5,'rgba(250,251,253,.2)'); g.addColorStop(1,'rgba(232,236,243,.5)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  function spot(){ if(s<.01) return; var g=ctx.createRadialGradient(lx,ly,0,lx,ly,380);
    g.addColorStop(0,'rgba(255,255,255,'+(.9*s).toFixed(3)+')'); g.addColorStop(1,'rgba(255,255,255,0)'); ctx.fillStyle=g; ctx.fillRect(lx-380,ly-380,760,760); }
  function engraved(now){ // 1: dots cut into the plate; the cursor light makes the far wall catch light
    var R=230,i,j;
    ctx.fillStyle='rgba(255,255,255,.9)'; ctx.beginPath(); // bottom-right rim catch-light for every dot
    for(j=0;j<rows;j++)for(i=0;i<cols;i++){ var x=i*cell+cell/2,y=j*cell+cell/2; ctx.moveTo(x+1.3+1.2,y+1.2); ctx.arc(x+1.2,y+1.2,1.3,0,TAU); } ctx.fill();
    ctx.fillStyle='rgba(11,13,18,.26)'; ctx.beginPath();
    for(j=0;j<rows;j++)for(i=0;i<cols;i++){ x=i*cell+cell/2;y=j*cell+cell/2; if(Math.hypot(x-lx,y-ly)<R) continue; ctx.moveTo(x+1.3,y); ctx.arc(x,y,1.3,0,TAU); } ctx.fill();
    for(j=0;j<rows;j++)for(i=0;i<cols;i++){ x=i*cell+cell/2;y=j*cell+cell/2; var dx=lx-x,dy=ly-y,d=Math.hypot(dx,dy); if(d>=R) continue;
      var p=Math.pow(1-d/R,1.8)*s, r=1.3+p*3.6, ux=dx/(d||1), uy=dy/(d||1);
      ctx.fillStyle='rgba(255,255,255,'+(.9*p).toFixed(3)+')'; ctx.beginPath(); ctx.arc(x+1.4,y+1.4+p,r,0,TAU); ctx.fill();   // lower lip
      var g=ctx.createRadialGradient(x+ux*r*.45,y+uy*r*.45,0,x,y,r); g.addColorStop(0,'rgba(11,13,18,'+(.14+p*.2).toFixed(3)+')'); g.addColorStop(1,'rgba(11,13,18,'+(.3+p*.4).toFixed(3)+')');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); } }
  function haptic(now){ // 2: dots that vibrate in waves from where the cursor moves, like controller haptics
    var i,j;
    for(j=0;j<rows;j++)for(i=0;i<cols;i++){ var x=i*cell+cell/2,y=j*cell+cell/2, v=wave(x,y,now), d=Math.hypot(x-lx,y-ly), near=d<170?Math.pow(1-d/170,2)*s*.55:0, m=v+near, a=Math.abs(m);
      var r=Math.max(.7,1.25+m*2.5);
      ctx.fillStyle='rgba(255,255,255,'+(.75+a*.2).toFixed(3)+')'; ctx.beginPath(); ctx.arc(x+1.1,y+1.1,r,0,TAU); ctx.fill();
      ctx.fillStyle='rgba(11,13,18,'+Math.min(.62,.2+a*.4).toFixed(3)+')'; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); } }
  function grooves(now){ // 3: etched lines that ring like strings
    var step=10,j,i; ctx.lineWidth=1;
    for(var pass=0;pass<2;pass++){ ctx.beginPath(); ctx.strokeStyle=pass?'rgba(255,255,255,.95)':'rgba(11,13,18,.17)';
      for(j=0;j<rows;j++){ var by=j*cell; for(i=0;i<=W/step+1;i++){ var x=i*step, d=Math.hypot(x-lx,by-ly), pull=d<200?Math.pow(1-d/200,2)*s*10*((by-ly)/(d||1)):0, y=by+wave(x,by,now)*13+pull+(pass?1.2:0);
          if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); } } ctx.stroke(); } }
  function tiles(now){ // 4: pressed metal tiles lit by the cursor
    var side=cell-7,R=260,i,j;
    for(j=0;j<rows;j++)for(i=0;i<cols;i++){ var cx=i*cell+cell/2,cy=j*cell+cell/2, dx=lx-cx,dy=ly-cy,d=Math.hypot(dx,dy)||1, p=Math.exp(-d/R*2.4)*s, v=wave(cx,cy,now);
      var sz=side*(1-p*.09+v*.06), x=cx-sz/2, y=cy-sz/2, ux=dx/d, uy=dy/d, k=(.4+p*.6);
      var g=ctx.createLinearGradient(cx+ux*sz/2,cy+uy*sz/2,cx-ux*sz/2,cy-uy*sz/2);
      g.addColorStop(0,'rgba(255,255,255,'+(.7+.25*p).toFixed(2)+')'); g.addColorStop(1,'rgba(150,158,176,'+(.03+.3*p).toFixed(3)+')');
      rr(x,y,sz,sz,8); ctx.fillStyle=g; ctx.fill();
      ctx.lineWidth=1; ctx.strokeStyle='rgba(11,13,18,'+(.035+p*.1).toFixed(3)+')'; ctx.stroke(); } }
  function rr(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  var lastIdle=0;
  function frame(now){
    var t=(now-t0)/1000, tx=moved?mx:W*(.6+.25*Math.sin(t*.4)), ty=moved?my:H*(.38+.2*Math.cos(t*.33));
    if(!moved){ ts=.8; if(now-lastIdle>2600){ lastIdle=now; spawn(tx,ty,.8,now); } }
    lx+=(tx-lx)*.14; ly+=(ty-ly)*.14; s+=(ts-s)*.08;
    ctx.clearRect(0,0,W,H); plate(); spot();
    (mode===2?haptic:mode===3?grooves:mode===4?tiles:engraved)(now);
    if(!reduce) requestAnimationFrame(frame);
  }
  size(); lx=W*.6; ly=H*.35; addEventListener('resize',size); addEventListener('load',size);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(size);
  if(reduce){ s=.8; frame(performance.now()); } else requestAnimationFrame(frame);
})();
