/* Option B: lift grid */
(function(){
  var top=document.getElementById('top'); if(!top) return;
  var st=top.querySelector('.hxb'); if(!st) return;
  var plane=st.querySelector('.hxb-plane');
  var COLS=15,ROWS=10,N=COLS*ROWS, tiles=[];
  var imgs={};
  for(var i=0;i<N;i++){
    var d=document.createElement('div'); d.className='hxb-t';
    if(imgs[i]){ d.className+=' img'; d.innerHTML='<img alt="" src="'+imgs[i]+'">'; }
    plane.appendChild(d); tiles.push({el:d,cx:0,cy:0,p:0,tp:0,last:-1});
  }
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var mx=-1e4,my=-1e4,has=false,t0=performance.now(),tx=0,ty=0,x=0,y=0;
  function measure(){ var keep=plane.style.transform; tiles.forEach(function(t){t.el.style.transform='none'});
    tiles.forEach(function(t){var r=t.el.getBoundingClientRect(); t.cx=r.left+r.width/2; t.cy=r.top+r.height/2;}); }
  top.addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;has=true;
    var r=st.getBoundingClientRect(); tx=((e.clientX-r.left)/r.width-.5)*2; ty=((e.clientY-r.top)/r.height-.5)*2;});
  top.addEventListener('pointerleave',function(){has=false;mx=my=-1e4;tx=ty=0;});
  function frame(now){
    var t=(now-t0)/1000;
    var ax=has?mx:(st.getBoundingClientRect().left+st.offsetWidth*(.55+Math.sin(t*.7)*.25));
    var ay=has?my:(st.getBoundingClientRect().top+st.offsetHeight*(.5+Math.cos(t*.55)*.25));
    x+=(tx-x)*.06; y+=(ty-y)*.06;
    plane.style.transform='translate(-50%,-50%) rotateX('+(56-y*5).toFixed(2)+'deg) rotateZ('+(-30+x*6).toFixed(2)+'deg)';
    var R=190;
    for(var i=0;i<N;i++){ var T=tiles[i];
      var d=Math.hypot(ax-T.cx,ay-T.cy); T.tp=Math.pow(Math.max(0,1-d/R),1.5)*(has?1:.75);
      T.p+=(T.tp-T.p)*.14;
      var p=Math.round(T.p*500)/500; if(p!==T.last){ T.last=p;
        T.el.style.setProperty('--p',p); T.el.style.transform='translateZ('+(p*84).toFixed(1)+'px)'; } }
    if(!reduce) requestAnimationFrame(frame);
  }
  measure(); addEventListener('resize',measure);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(measure);
  addEventListener('load',measure);
  if(reduce) frame(performance.now()); else requestAnimationFrame(frame);
})();
