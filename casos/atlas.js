// Atlas: el scroll mueve la linterna y la luz enciende los dibujos de la salutación. Sin JS o con movimiento reducido, están todos encendidos.
// Portada: un botón propio en lugar de los controles del navegador, que tapaban el logo; al tocarlo aparecen
(()=>{
  const video=document.querySelector('.cs-feature video');if(!video)return;
  const marco=document.createElement('div'),ver=document.createElement('button');
  marco.className='at-video';video.before(marco);marco.append(video,ver);
  ver.type='button';ver.className='at-ver';ver.textContent=document.documentElement.lang==='en'?'Watch with sound':'Ver con sonido';
  video.controls=false;
  const empezar=()=>{if(!ver.isConnected)return;ver.remove();video.controls=true;video.focus({preventScroll:true});video.play().catch(()=>{})};
  ver.addEventListener('click',empezar);video.addEventListener('click',empezar);
})();
(()=>{
  const paso=document.querySelector('.at-paso');
  if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const escena=paso.querySelector('.at-escena'),haz=paso.querySelector('.at-haz'),estrellas=paso.querySelector('.at-estrellas');
  const dibujos=[...paso.querySelectorAll('.at-dibujo:not(.at-estrellas)')];
  paso.classList.add('is-live');

  const lim=v=>Math.min(1,Math.max(0,v));
  let angulos=[],desde=-80,hasta=80,pedido=0;
  const medir=()=>{
    const px=haz.offsetLeft,py=haz.offsetTop;
    angulos=dibujos.map(d=>Math.atan2(d.offsetLeft-px,py-d.offsetTop)*180/Math.PI);
    desde=Math.min(...angulos)-24;hasta=Math.max(...angulos)+4;
  };
  const pintar=()=>{
    pedido=0;
    const r=paso.getBoundingClientRect();
    if(r.top>innerHeight||r.bottom<0)return;
    const p=lim(-r.top/(r.height-escena.offsetHeight));
    // barre de un lado al otro y vuelve al centro, donde aparecen las estrellas
    const ida=lim((p-.04)/.7),vuelta=lim((p-.78)/.14),s=t=>t*t*(3-2*t);
    const luz=desde+(hasta-desde)*ida,final=(desde+hasta)/2+6;
    haz.style.transform=`rotate(${(luz+(final-luz)*s(vuelta)).toFixed(2)}deg)`;
    dibujos.forEach((d,i)=>d.classList.toggle('is-on',luz>angulos[i]-7));
    estrellas.classList.toggle('is-on',vuelta>.7);
  };
  const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
  const ajustar=()=>{medir();pedir()};
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',ajustar);addEventListener('load',ajustar);
  medir();pintar();
})();
