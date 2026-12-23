// Player: el símbolo se carga con el scroll (auricular, letra P, marca). Sin JS o con movimiento reducido, la marca está completa.
(()=>{
  const paso=document.querySelector('.pl-paso');
  if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const escena=paso.querySelector('.pl-escena'),simbolo=paso.querySelector('.pl-simbolo'),nombre=paso.querySelector('.pl-nombre');
  const arco=paso.querySelector('.pl-arco'),corte=paso.querySelector('.pl-corte'),bola=paso.querySelector('.pl-bola');
  const frases=[...paso.querySelectorAll('.pl-frases p')],carga=paso.querySelector('.pl-carga');
  paso.classList.add('is-live');

  const lim=v=>Math.min(1,Math.max(0,v)),s=t=>t*t*(3-2*t);
  const R=42,CX=53,CY=53,BX=35,BY=98;   // geometría del símbolo (viewBox 106 × 130)
  let pedido=0;
  const pintar=()=>{
    pedido=0;
    const r=paso.getBoundingClientRect();
    if(r.top>innerHeight||r.bottom<0)return;
    const p=lim(-r.top/(r.height-escena.offsetHeight));
    const giro=s(lim((p-.04)/.44)),baja=s(lim((p-.5)/.16)),marca=s(lim((p-.72)/.18));
    // la bola va en la punta de la carga y da la vuelta completa; después baja a su lugar y completa la P
    const a=(112+360*giro)*Math.PI/180,x=CX+R*Math.cos(a),y=CY+R*Math.sin(a);
    const bx=x+(BX-x)*baja,by=y+(BY-y)*baja,br=11+20*baja;
    arco.style.strokeDasharray=`${(100*giro).toFixed(2)} 200`;
    bola.setAttribute('cx',bx.toFixed(2));bola.setAttribute('cy',by.toFixed(2));bola.setAttribute('r',br.toFixed(2));
    corte.setAttribute('cx',bx.toFixed(2));corte.setAttribute('cy',by.toFixed(2));corte.setAttribute('r',baja?(br+12.5*baja).toFixed(2):0);
    carga.style.opacity=1-marca;arco.parentNode.querySelector('.pl-pista').style.opacity=.24*(1-baja);
    carga.textContent=Math.round(2+98*giro)+'%';
    const vertical=innerWidth<=860&&innerHeight>innerWidth,w=nombre.offsetWidth;
    simbolo.style.transform=vertical?`translateY(${(-9*marca).toFixed(2)}svh) scale(${(1-.4*marca).toFixed(3)})`
      :`translateX(${(-w*.56*marca).toFixed(1)}px) scale(${(1-.56*marca).toFixed(3)})`;
    nombre.style.clipPath=`inset(0 ${(100-100*s(lim((p-.88)/.09))).toFixed(1)}% 0 0)`;
    const f=p<.5?0:p<.76?1:2;
    frases.forEach((el,i)=>el.classList.toggle('is-on',i===f));
  };
  const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir);addEventListener('load',pedir);pintar();
})();
