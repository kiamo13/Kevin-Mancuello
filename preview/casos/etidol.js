// Etidol — spot en portada y paso del boceto a la plastilina. Sin JS o con movimiento reducido queda la versión quieta.
(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;

  // Portada: un tramo mudo en loop; el botón abre el spot completo con sonido
  const caja=document.querySelector('.cs-feature'),spot=caja&&caja.querySelector('video');
  if(spot){
    const loop=document.createElement('video');
    loop.muted=loop.loop=loop.playsInline=true;loop.poster=spot.poster;loop.src=(document.documentElement.lang==='en'?'../../':'../')+'assets/video/etidol_loop.mp4';
    loop.setAttribute('aria-hidden','true');loop.tabIndex=-1;
    const ver=document.createElement('button');ver.type='button';ver.className='et-ver';ver.textContent=document.documentElement.lang==='en'?'▶ Watch the spot with sound · 30 s':'▶ Ver el spot con sonido · 30 s';
    spot.replaceWith(loop);caja.append(ver);
    const io=new IntersectionObserver(([e])=>{e.isIntersecting?loop.play().catch(()=>{}):loop.pause()},{threshold:.1});
    io.observe(loop);
    ver.addEventListener('click',()=>{io.disconnect();loop.pause();loop.replaceWith(spot);ver.remove();spot.focus({preventScroll:true});spot.scrollIntoView({block:'center'});spot.play().catch(()=>{});});
  }

  // La ola naranja sube con el scroll, como las transiciones del spot
  const paso=document.querySelector('.et-paso');if(!paso)return;
  const barro=paso.querySelector('.et-barro');
  paso.classList.add('is-live');
  let pedido=0;
  const pintar=()=>{
    pedido=0;
    const r=paso.getBoundingClientRect(),w=barro.offsetWidth,h=barro.offsetHeight;
    if(r.top>innerHeight||r.bottom<0)return;
    const avance=-r.top/(r.height-h);
    const p=Math.min(1,Math.max(0,(avance-.12)/.66));
    const alto=h*.1*Math.sin(Math.PI*p),base=h*(1-p);
    let d=`M0 ${h}`;
    for(let i=0;i<=32;i++){const x=i/32;d+=`L${(x*w).toFixed(1)} ${(base+alto*(Math.sin(x*5.2+p*5)+.45*Math.sin(x*10.4-p*4))).toFixed(1)}`;}
    barro.style.clipPath=p>=1?'none':`path("${d}L${w} ${h}Z")`;
  };
  const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir);pintar();
  barro.style.clipPath||(barro.style.clipPath='inset(100% 0 0 0)');
})();
