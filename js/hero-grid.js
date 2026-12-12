/* Hero grid light. ?g=1 dot lens, ?g=2 hairline mesh, ?g=3 lifted tiles. */
(function(){
  var main=document.getElementById('main'); if(!main) return;
  var mode=+(new URLSearchParams(location.search).get('g')||window.HERO_GRID_MODE||1);
  var cv=document.createElement('canvas'); cv.className='hgrid'; cv.setAttribute('aria-hidden','true');
  main.insertBefore(cv,main.firstChild);
  var ctx=cv.getContext('2d'), dpr=Math.min(window.devicePixelRatio||1,2);
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var W=0,H=0,cell=30,cols=0,rows=0;
  var STOPS=[[47,91,255],[255,54,139],[255,156,47]];
  function spec(t){ t=((t%1)+1)%1*3; var i=Math.floor(t),f=t-i,a=STOPS[i%3],b=STOPS[(i+1)%3];
    return [a[0]+(b[0]-a[0])*f|0,a[1]+(b[1]-a[1])*f|0,a[2]+(b[2]-a[2])*f|0]; }
  function rgba(c,a){ return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a.toFixed(3)+')'; }
  function size(){
    var mr=main.getBoundingClientRect(), card=main.querySelector('.wk .cv');
    var bottom=card?(card.getBoundingClientRect().top+card.getBoundingClientRect().height*.5-mr.top):innerHeight;
    W=Math.round(main.clientWidth); H=Math.max(300,Math.round(bottom));
    cell=mode===3?(W<700?34:46):(W<700?24:30);
    cv.style.height=H+'px'; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    cols=Math.ceil(W/cell)+2; rows=Math.ceil(H/cell)+2;
  }
  var mx=0,my=0,lx=0,ly=0,s=0,ts=0,moved=false,t0=performance.now();
  addEventListener('pointermove',function(e){
    if(e.pointerType==='touch') return;
    var r=cv.getBoundingClientRect(); mx=e.clientX-r.left; my=e.clientY-r.top; moved=true;
    ts=(my>-80&&my<H+40)?1:0; });
  document.addEventListener('pointerleave',function(){ts=0});
  var R=250; function setR(){R=mode===3?200:250}
  function lit(i,j,off,ox,oy){ // returns [px,py,d,p,angle]
    var px=i*cell+off, py=j*cell+off, dx=px-lx, dy=py-ly, d=Math.sqrt(dx*dx+dy*dy);
    var p=d<R?Math.pow(1-d/R,2):0; return [px,py,d,p*s,Math.atan2(dy,dx),dx,dy]; }
  function light(t){ // soft colour wash under the cursor
    if(s<.01) return;
    var g=ctx.createRadialGradient(lx,ly,0,lx,ly,360), c1=spec(t*.05+.0), c2=spec(t*.05+.33);
    g.addColorStop(0,rgba(c1,.16*s)); g.addColorStop(.45,rgba(c2,.07*s)); g.addColorStop(1,rgba(c2,0));
    ctx.fillStyle=g; ctx.fillRect(lx-360,ly-360,720,720); }
  function dots(t){
    var base=[],hot=[];
    for(var j=0;j<rows;j++)for(var i=0;i<cols;i++){ var q=lit(i,j,cell/2); if(q[3]<.012) base.push(q); else hot.push(q); }
    ctx.fillStyle='rgba(11,13,18,.16)'; ctx.beginPath();
    for(var k=0;k<base.length;k++){ ctx.moveTo(base[k][0]+1.1,base[k][1]); ctx.arc(base[k][0],base[k][1],1.1,0,6.2832); } ctx.fill();
    for(k=0;k<hot.length;k++){ var q=hot[k],p=q[3],d=q[2]||1,push=p*16,
      x=q[0]+q[5]/d*push, y=q[1]+q[6]/d*push, c=spec(q[4]/6.2832+t*.05+d/900);
      ctx.fillStyle=rgba(c,.2+p*.75); ctx.beginPath(); ctx.arc(x,y,1.1+p*3.4,0,6.2832); ctx.fill(); }
  }
  function mesh(t){
    var P=[],j,i,q;
    for(j=0;j<rows;j++){ P[j]=[]; for(i=0;i<cols;i++){ q=lit(i,j,0); var d=q[2]||1,push=q[3]*20;
      P[j][i]={x:q[0]+q[5]/d*push,y:q[1]+q[6]/d*push,p:q[3],a:q[4],d:d}; } }
    ctx.lineWidth=1; ctx.strokeStyle='rgba(11,13,18,.09)'; ctx.beginPath();
    for(j=0;j<rows;j++){ ctx.moveTo(P[j][0].x,P[j][0].y); for(i=1;i<cols;i++) ctx.lineTo(P[j][i].x,P[j][i].y); }
    for(i=0;i<cols;i++){ ctx.moveTo(P[0][i].x,P[0][i].y); for(j=1;j<rows;j++) ctx.lineTo(P[j][i].x,P[j][i].y); }
    ctx.stroke();
    function seg(a,b){ var p=(a.p+b.p)/2; if(p<.02) return; var c=spec(a.a/6.2832+t*.05+a.d/900);
      ctx.strokeStyle=rgba(c,Math.min(1,.15+p*1.1)); ctx.lineWidth=1+p*1.4; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); }
    for(j=0;j<rows;j++)for(i=0;i<cols;i++){ if(i<cols-1) seg(P[j][i],P[j][i+1]); if(j<rows-1) seg(P[j][i],P[j+1][i]);
      var n=P[j][i]; if(n.p>.25){ ctx.fillStyle=rgba(spec(n.a/6.2832+t*.05+n.d/900),n.p); ctx.beginPath(); ctx.arc(n.x,n.y,1.5+n.p*2.2,0,6.2832); ctx.fill(); } }
  }
  function rr(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  function tiles(t){
    var side=cell-9, base=[],hot=[],i,j,q;
    for(j=0;j<rows;j++)for(i=0;i<cols;i++){ q=lit(i,j,cell/2); (q[3]<.015?base:hot).push(q); }
    ctx.lineWidth=1; ctx.strokeStyle='rgba(11,13,18,.07)'; ctx.beginPath();
    base.forEach(function(q){ var x=q[0]-side/2+.5,y=q[1]-side/2+.5,w=side-1,r=9; ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+w,r); ctx.arcTo(x+w,y+w,x,y+w,r); ctx.arcTo(x,y+w,x,y,r); ctx.arcTo(x,y,x+w,y,r); });
    ctx.stroke();
    hot.sort(function(a,b){return a[3]-b[3]});
    hot.forEach(function(q){ var p=q[3],sc=1+p*.42,sz=side*sc,x=q[0]-sz/2-p*7,y=q[1]-sz/2-p*11,c1=spec(q[4]/6.2832+t*.05+q[2]/900),c2=spec(q[4]/6.2832+t*.05+q[2]/900+.16);
      rr(x+p*13,y+p*17,sz,sz,9*sc); ctx.fillStyle='rgba(11,13,18,'+(p*.16).toFixed(3)+')'; ctx.fill();      // cast shadow
      var g=ctx.createLinearGradient(x,y,x+sz,y+sz); g.addColorStop(0,rgba(c1,.1+p*.55)); g.addColorStop(1,rgba(c2,.1+p*.55));
      rr(x,y,sz,sz,9*sc); ctx.fillStyle=g; ctx.fill(); ctx.strokeStyle='rgba(255,255,255,'+(.15+p*.6).toFixed(3)+')'; ctx.stroke(); });
  }
  function frame(now){
    var t=(now-t0)/1000;
    var tx=moved?mx:W*(.58+.28*Math.sin(t*.45)), ty=moved?my:H*(.34+.22*Math.cos(t*.36));
    if(!moved) ts=.85;
    lx+=(tx-lx)*.16; ly+=(ty-ly)*.16; s+=(ts-s)*.08;
    ctx.clearRect(0,0,W,H);
    light(t);
    (mode===2?mesh:mode===3?tiles:dots)(t);
    if(!reduce) requestAnimationFrame(frame);
  }
  setR(); size(); lx=W*.6; ly=H*.3;
  addEventListener('resize',size); addEventListener('load',size);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(size);
  if(reduce){ s=.8; frame(performance.now()); } else requestAnimationFrame(frame);
})();
