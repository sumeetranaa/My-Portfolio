(function(){var d=document.documentElement,m=/[?&]ai=([0-5])/.exec(location.search);if(!m)return;
var N=['Orange (now)','Aurora','Sky','Meadow','Sheen','Electric'],bar=document.createElement('div');bar.className='aipick';bar.innerHTML='<b>AI colour</b>';
function set(v){if(v)d.dataset.ai=v;else delete d.dataset.ai;[].forEach.call(bar.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(b.dataset.v===String(v)))});
try{history.replaceState(null,'',location.pathname+'?ai='+v+location.hash)}catch(e){}
[].forEach.call(document.querySelectorAll('.hl-ai,.cp-L .g,.hl-pen .hpl'),function(e){e.getAnimations&&e.getAnimations().forEach(function(a){if(a.effect&&a.effect.getComputedTiming().iterations===Infinity)a.currentTime=0})})}
[1,2,3,4,5,0].forEach(function(v){var b=document.createElement('button');b.type='button';b.dataset.v=v;b.textContent=v?(v+' '+N[v]):N[0];b.onclick=function(){set(v)};bar.appendChild(b)});
document.addEventListener('DOMContentLoaded',function(){document.body.appendChild(bar);[].forEach.call(bar.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(b.dataset.v===m[1]))})});})();
