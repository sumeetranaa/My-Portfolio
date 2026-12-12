/* Option A: depth field */
(function(){
  var top=document.getElementById('top'); if(!top) return;
  var st=top.querySelector('.hxa'); if(!st) return;
  var scene=st.querySelector('.hxa-scene');
  var items=[].slice.call(scene.querySelectorAll('[data-z]')).map(function(el){
    return {el:el,z:+el.dataset.z,pop:0,tp:0,cx:0,cy:0,w:0};
  });
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var tx=0,ty=0,x=0,y=0,mx=-1e4,my=-1e4,has=false,t0=performance.now();
  function measure(){ // rest centres (scene untransformed) so hit-testing stays stable
    var sr=st.getBoundingClientRect(); scene.style.transform='none';
    items.forEach(function(it){ it.el.style.transform='none'; var r=it.el.getBoundingClientRect();
      it.cx=r.left+r.width/2; it.cy=r.top+r.height/2; it.w=Math.max(r.width,r.height); });
  }
  function onMove(e){ var r=st.getBoundingClientRect();
    tx=Math.max(-1.2,Math.min(1.2,((e.clientX-r.left)/r.width-.5)*2));
    ty=Math.max(-1.2,Math.min(1.2,((e.clientY-r.top)/r.height-.5)*2)); mx=e.clientX; my=e.clientY; has=true; }
  top.addEventListener('pointermove',onMove);
  top.addEventListener('pointerleave',function(){has=false;mx=my=-1e4;});
  function frame(now){
    var t=(now-t0)/1000;
    if(!has){ tx=Math.sin(t*.6)*.45; ty=Math.cos(t*.5)*.3; }
    x+=(tx-x)*.07; y+=(ty-y)*.07;
    scene.style.transform='rotateX('+(-y*8).toFixed(2)+'deg) rotateY('+(x*11).toFixed(2)+'deg)';
    items.forEach(function(it){
      var d=Math.hypot(mx-it.cx,my-it.cy), r=it.w*.75+90;
      it.tp=has?Math.pow(Math.max(0,1-d/r),1.6):0;
      it.pop+=(it.tp-it.pop)*.12;
      var z=it.z+it.pop*110, k=1+it.pop*.07;
      it.el.style.setProperty('--p',it.pop.toFixed(3));
      it.el.style.transform='translate3d('+(-x*it.z*.16).toFixed(1)+'px,'+(-y*it.z*.16).toFixed(1)+'px,'+z.toFixed(1)+'px) scale('+k.toFixed(3)+')';
    });
    if(!reduce) requestAnimationFrame(frame);
  }
  measure(); addEventListener('resize',measure);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(measure);
  window.addEventListener('load',measure);
  if(reduce){ frame(performance.now()); } else requestAnimationFrame(frame);
})();
