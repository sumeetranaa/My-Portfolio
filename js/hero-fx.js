/* Option C: exploded stack */
(function(){
  var top=document.getElementById('top'); if(!top) return;
  var st=top.querySelector('.hxc'); if(!st) return;
  var stack=st.querySelector('.hxc-stack');
  var L=[].slice.call(stack.querySelectorAll('[data-z]')).map(function(el){
    return {el:el,z:+el.dataset.z,x:+(el.dataset.x||0),y:+(el.dataset.y||0),r:+(el.dataset.r||0)}; });
  var S=innerWidth<=900?.5:.78;addEventListener('resize',function(){S=innerWidth<=900?.5:.78});
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var tx=0,ty=0,x=0,y=0,e=.35,te=.35,has=false,t0=performance.now(),sheen=stack.querySelector('.hxc-sheen');
  top.addEventListener('pointermove',function(ev){
    var r=st.getBoundingClientRect();
    var nx=((ev.clientX-r.left)/r.width-.5)*2, ny=((ev.clientY-r.top)/r.height-.5)*2;
    tx=Math.max(-1.3,Math.min(1.3,nx)); ty=Math.max(-1.3,Math.min(1.3,ny)); has=true;
    var d=Math.hypot(nx,ny); te=Math.max(.2,Math.min(1,1.25-d*.9)); // closer to the stack = more exploded
    if(sheen){ sheen.style.setProperty('--sx',((nx+1)*50)+'%'); sheen.style.setProperty('--sy',((ny+1)*50)+'%'); }
  });
  top.addEventListener('pointerleave',function(){has=false;tx=ty=0;te=.35;});
  function frame(now){
    var t=(now-t0)/1000;
    if(!has){ tx=Math.sin(t*.55)*.5; ty=Math.cos(t*.45)*.3; te=.4+Math.sin(t*.9)*.08; }
    x+=(tx-x)*.07; y+=(ty-y)*.07; e+=(te-e)*.07;
    stack.style.transform='rotateX('+(-y*14+8).toFixed(2)+'deg) rotateY('+(x*20-10).toFixed(2)+'deg) scale('+S+')';
    L.forEach(function(l){
      var z=l.z*e*1.5, k=l.z/260;
      l.el.style.setProperty('--g',(e*(0.4+k)).toFixed(3));
      l.el.style.transform='translate3d('+(l.x+x*l.z*.1).toFixed(1)+'px,'+(l.y+y*l.z*.1).toFixed(1)+'px,'+z.toFixed(1)+'px) rotateZ('+l.r+'deg)';
    });
    if(!reduce) requestAnimationFrame(frame);
  }
  if(reduce) frame(performance.now()); else requestAnimationFrame(frame);
})();
