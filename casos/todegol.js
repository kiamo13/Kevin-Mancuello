// Todegol — el contenedor del logo crece con el scroll y convierte el boceto en Melvi. Sin JS o con movimiento reducido queda quieto.
(()=>{
  const paso=document.querySelector('.tg-paso');
  if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const robot=paso.querySelector('.tg-robot'),ecos=paso.querySelectorAll('.tg-eco'),logo=paso.querySelector('.tg-logo');
  const video=document.createElement('video');
  video.className='tg-video';video.muted=video.loop=video.playsInline=true;video.preload='none';
  video.src=(document.documentElement.lang==='en'?'../../':'../')+'assets/video/melvi_loop.mp4';video.setAttribute('aria-hidden','true');video.tabIndex=-1;
  video.addEventListener('playing',()=>robot.classList.add('is-rodando'));
  robot.append(video);
  paso.classList.add('is-live');

  const lim=v=>Math.min(1,Math.max(0,v));
  const forma=(p,c,w,h)=>{
    if(p>=1)return'none';
    const e=p*p*(3-2*p),q=1-e;
    return`inset(${(c.t*q).toFixed(1)}px ${((w-c.r)*q).toFixed(1)}px ${((h-c.b)*q).toFixed(1)}px ${(c.l*q).toFixed(1)}px round ${(22+90*Math.sin(Math.PI*e)*(1-e)).toFixed(1)}px)`;
  };
  let pedido=0;
  const pintar=()=>{
    pedido=0;
    const r=paso.getBoundingClientRect(),w=robot.offsetWidth,h=robot.offsetHeight;
    if(r.top>innerHeight||r.bottom<0){if(!video.paused)video.pause();return}
    const p=lim((-r.top/(r.height-h)-.1)/.6);
    const c={l:logo.offsetLeft,t:logo.offsetTop,r:logo.offsetLeft+logo.offsetWidth,b:logo.offsetTop+logo.offsetHeight};
    robot.style.clipPath=forma(p,c,w,h);
    ecos.forEach((eco,i)=>{eco.style.clipPath=forma(lim(p*(1.36-.18*i)),c,w,h)});
    logo.style.opacity=lim(1-p*5);
    if(p>.3){if(video.paused)video.play().catch(()=>{})}else if(!video.paused)video.pause();
  };
  const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir);addEventListener('load',pedir);pintar();
})();
