/* Dust to form. Dots sampled from the real project images drift in from below, settle into the picture, and the real image fades in.
   Scrolling past, the picture breaks back into dust that blows away. Cursor scatters loose dots. */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var thumbs=[].slice.call(document.querySelectorAll('.wk .project-thumbnail')); if(!thumbs.length) return;
  var small=innerWidth<700, K=small?1300:2600, dpr=Math.min(devicePixelRatio||1,2);
  var cv=document.createElement('canvas'); cv.className='dust'; cv.setAttribute('aria-hidden','true'); document.body.appendChild(cv);
  var ctx=cv.getContext('2d'), VW=0,VH=0;
  function size(){ VW=innerWidth; VH=innerHeight; cv.width=VW*dpr; cv.height=VH*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
  size(); addEventListener('resize',size);
  var anchors=[], parts=[], mx=-9999,my=-9999;
  addEventListener('pointermove',function(e){ if(e.pointerType!=='touch'){ mx=e.clientX; my=e.clientY; } },{passive:true});
  document.addEventListener('pointerleave',function(){mx=my=-9999});
  function rnd(seed){ return function(){ seed^=seed<<13; seed^=seed>>>17; seed^=seed<<5; return (seed>>>0)/4294967296; }; }
  function sample(img,idx){
    var w=150,h=Math.round(150*img.naturalHeight/img.naturalWidth), c=document.createElement('canvas'); c.width=w; c.height=h;
    var x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(img,0,0,w,h);
    var d; try{ d=x.getImageData(0,0,w,h).data; }catch(e){ return null; }
    var BG=[243,245,249], R=rnd(0x1234567+idx*977), pts=[], tries=0;
    while(pts.length<K&&tries<K*60){ tries++;
      var px=(R()*w)|0,py=(R()*h)|0,i=(py*w+px)*4, r=Math.min(d[i],BG[0]),g=Math.min(d[i+1],BG[1]),b=Math.min(d[i+2],BG[2]), a=d[i+3]/255;
      var L=(r*.3+g*.59+b*.11), ink=Math.max(0,(BG[1]-L)/BG[1]), chroma=(Math.max(r,g,b)-Math.min(r,g,b))/255, wgt=Math.min(1,(ink*1.7+chroma*.9))*a;
      if(R()<wgt*wgt*.9+.015){ pts.push({u:(px+R())/w,v:(py+R())/h,c:'rgb('+((r*.93)|0)+','+((g*.93)|0)+','+((b*.93)|0)+')'}); } }
    return pts; }
  var pending=thumbs.length;
  thumbs.forEach(function(t,ai){
    var img=t.querySelector('img'); if(!img){ pending--; return; }
    function go(){
      var cp=new Image(); cp.crossOrigin='anonymous';
      cp.onload=function(){ fin(sample(cp,ai)); }; cp.onerror=function(){ fin(null); };
      cp.src=img.currentSrc||img.src; }
    function fin(pts){ if(pts){ var R=rnd(7+ai*131); anchors.push({el:t,img:img,f:0,fs:0});
        pts.forEach(function(p){ var ang=R()*6.2832, rad=Math.sqrt(R())*340; p.a=anchors.length-1; p.r=R(); p.dx=Math.cos(ang)*rad*1.4; p.dy=Math.sin(ang)*rad*.8; p.s=(small?1.8:1.5)+R()*1.6; p.ph=R()*6.2832; parts.push(p); }); }
      if(--pending===0) start(); }
    go();
  });
  function sm(x){ x=x<0?0:x>1?1:x; return x*x*(3-2*x); }
  function start(){
    if(!anchors.length) return;
    var t0=performance.now();
    (function frame(now){
      var t=(now-t0)/1000; ctx.clearRect(0,0,VW,VH); var any=false;
      var info=anchors.map(function(a){ var r=a.el.getBoundingClientRect(), cy=r.top+r.height/2, d=Math.abs(cy-VH*.52)/(VH*.5);
        var ft=sm((1-d*1.25)/.6); a.fs+=(ft-a.fs)*.07; if(Math.abs(ft-a.fs)<.002) a.fs=ft; var f=a.fs; a.f=f; a.img.style.opacity=(sm((f-.8)/.2)).toFixed(3);
        var inView=r.bottom>-500&&r.top<VH+500&&r.right>-300&&r.left<VW+300;
        return {r:r,f:f,dir:cy<VH*.52?-1:1,on:inView&&f<.995}; });
      for(var k=0;k<parts.length;k++){ var p=parts[k], A=info[p.a]; if(!A.on) continue;
        var g=sm(A.f*1.55-p.r*.55), tx=A.r.left+p.u*A.r.width, ty=A.r.top+p.v*A.r.height, inv=1-g;
        var ox=p.dx*inv+Math.sin(t*.7+p.ph)*10*inv, oy=(p.dy+A.dir*(150+p.r*260))*inv+Math.cos(t*.6+p.ph)*8*inv;
        var x=tx+ox, y=ty+oy, sw=Math.sin(g*3.1416)*.16; x+=-oy*sw; y+=ox*sw;
        var dxm=x-mx,dym=y-my,dm=dxm*dxm+dym*dym; if(dm<14400){ var dd=Math.sqrt(dm)||1,pf=(1-dd/120)*(1-g*.75)*34; x+=dxm/dd*pf; y+=dym/dd*pf; }
        var al=(.3+.7*g)*(1-sm((A.f-.9)/.1)); if(al<.02) continue;
        ctx.globalAlpha=al; ctx.fillStyle=p.c; ctx.fillRect(x,y,p.s,p.s); any=true; }
      ctx.globalAlpha=1;
      requestAnimationFrame(frame);
    })(performance.now());
  }
})();
