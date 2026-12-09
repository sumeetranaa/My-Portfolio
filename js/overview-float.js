(function(){
  var btn=document.querySelector('.float-cta'),cta=document.querySelector('a.cta');
  if(!btn||!cta)return;
  var pastTop=false,ctaVisible=false;
  function render(){
    var on=pastTop&&!ctaVisible;
    btn.classList.toggle('is-on',on);
    if(on){btn.removeAttribute('aria-hidden');btn.removeAttribute('tabindex');}
    else{btn.setAttribute('aria-hidden','true');btn.setAttribute('tabindex','-1');}
  }
  function onScroll(){pastTop=(window.pageYOffset||document.documentElement.scrollTop)>140;render();}
  window.addEventListener('scroll',onScroll,{passive:true});
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){ctaVisible=e[0].isIntersecting;render();},{threshold:0}).observe(cta);
  }
  onScroll();
})();
